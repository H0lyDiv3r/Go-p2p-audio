package main

import (
	"bufio"
	"context"
	"fmt"
	"io"
	"os"
	"strings"
	"syscall"

	"github.com/gen2brain/go-mpv"
	"github.com/libp2p/go-libp2p"
	"github.com/libp2p/go-libp2p/core/network"
	"github.com/libp2p/go-libp2p/core/peer"
	"github.com/multiformats/go-multiaddr"
)

func main() {
	args := os.Args
	if len(args) == 1 {
		Listener()
	} else if len(args) == 2 {
		fmt.Println("Usage: sender <peer-address> <audio-file>")
		os.Exit(1)
	} else {
		Sender(args[1], args[2])
	}
	select {}
}

func openPipe(pipePath string) chan *os.File {
	pipeCh := make(chan *os.File)
	go func() {
		pipe, err := os.OpenFile(pipePath, os.O_WRONLY, os.ModeNamedPipe)
		if err != nil {
			fmt.Println("Failed to open pipe:", err)
			pipeCh <- nil
			return
		}
		pipeCh <- pipe
	}()
	return pipeCh
}

func Listener() {
	pipePath := "/tmp/audio_pipe_listener"

	syscall.Mkfifo(pipePath, 0600)
	defer os.Remove(pipePath)

	mpvInstance := mpv.New()
	mpvInstance.SetOptionString("no-video", "")
	mpvInstance.Initialize()
	defer mpvInstance.TerminateDestroy()

	mpvInstance.Command([]string{"loadfile", pipePath})

	// start opening pipe in background while we set up the node
	pipeCh := openPipe(pipePath)

	node, err := libp2p.New(
		libp2p.ListenAddrStrings("/ip4/127.0.0.1/tcp/6001"),
	)
	if err != nil {
		fmt.Println("Failed to create node:", err)
		os.Exit(1)
	}
	fmt.Printf("Listening. Connect with:\n/ip4/127.0.0.1/tcp/6001/p2p/%s\n", node.ID())

	// now wait for pipe — by this point mpv has likely opened it
	pipe := <-pipeCh
	if pipe == nil {
		return
	}
	defer pipe.Close()

	node.SetStreamHandler("/audio/1.0.0", func(s network.Stream) {
		go func() {
			defer s.Close()
			io.Copy(pipe, s)
		}()
	})

	node.SetStreamHandler("/control/1.0.0", func(s network.Stream) {
		fmt.Println("Control stream opened")
		handleStream(s, mpvInstance)
	})

	select {}
}

func Sender(address, audioFile string) {
	pipePath := "/tmp/audio_pipe_sender"

	syscall.Mkfifo(pipePath, 0600)
	defer os.Remove(pipePath)

	mpvInstance := mpv.New()
	mpvInstance.SetOptionString("no-video", "")
	mpvInstance.Initialize()
	defer mpvInstance.TerminateDestroy()

	mpvInstance.Command([]string{"loadfile", pipePath})

	// start opening pipe in background while we set up the node
	pipeCh := openPipe(pipePath)

	f, err := os.Open(audioFile)
	if err != nil {
		fmt.Println("Failed to open audio file:", err)
		os.Exit(1)
	}
	defer f.Close()

	node, err := libp2p.New()
	if err != nil {
		fmt.Println("Failed to create node:", err)
		os.Exit(1)
	}

	addr, err := multiaddr.NewMultiaddr(address)
	if err != nil {
		fmt.Println("Invalid address:", err)
		os.Exit(1)
	}

	peerInfo, err := peer.AddrInfoFromP2pAddr(addr)
	if err != nil {
		fmt.Println("Failed to parse peer info:", err)
		os.Exit(1)
	}

	if err := node.Connect(context.Background(), *peerInfo); err != nil {
		fmt.Println("Failed to connect:", err)
		os.Exit(1)
	}

	audioStream, err := node.NewStream(context.Background(), peerInfo.ID, "/audio/1.0.0")
	if err != nil {
		fmt.Println("Failed to open audio stream:", err)
		os.Exit(1)
	}
	defer audioStream.Close()

	// now wait for pipe — by this point mpv has likely opened it
	pipe := <-pipeCh
	if pipe == nil {
		return
	}
	defer pipe.Close()

	fmt.Println("Streaming", audioFile, "to peer and playing locally...")

	go func() {
		tee := io.TeeReader(f, audioStream)
		io.Copy(pipe, tee)
		fmt.Println("Playback finished.")
	}()

	controlStream, err := node.NewStream(context.Background(), peerInfo.ID, "/control/1.0.0")
	if err != nil {
		fmt.Println("Failed to open control stream:", err)
		os.Exit(1)
	}
	defer controlStream.Close()

	handleStream(controlStream, mpvInstance)
}

func handleStream(s network.Stream, m *mpv.Mpv) {
	fmt.Println("Stream opened")

	// goroutine: read from peer, print to terminal
	go func() {
		reader := bufio.NewReader(s)
		for {
			msg, err := reader.ReadString('\n')
			if err != nil {
				if err != io.EOF {
					fmt.Println("Read error:", err)
				}
				fmt.Println("Peer disconnected")
				return
			}

			inst := strings.TrimSpace(msg)
			switch inst {
			case "pause":
				m.SetProperty("pause", mpv.FormatFlag, true)
			case "play":
				m.SetProperty("pause", mpv.FormatFlag, false)
			default:
				fmt.Print("Peer: ", msg)
			}
		}
	}()

	fmt.Println("Ready to take input")

	// read from terminal, write to peer
	writer := bufio.NewWriter(s)
	scanner := bufio.NewScanner(os.Stdin)
	for scanner.Scan() {
		line := scanner.Text()

		switch line {
		case "pause":
			m.SetProperty("pause", mpv.FormatFlag, true)
		case "play":
			m.SetProperty("pause", mpv.FormatFlag, false)
		default:
			fmt.Print("Peer: ")
		}
		writer.WriteString(line + "\n")
		writer.Flush()
	}
}
