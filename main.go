package main

import (
	"bufio"
	"context"
	"fmt"
	"io"
	"os"
	"os/exec"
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

func Listener() {
	node, err := libp2p.New(
		libp2p.ListenAddrStrings("/ip4/127.0.0.1/tcp/6001"),
	)
	if err != nil {
		fmt.Println("Failed to create node:", err)
		os.Exit(1)
	}

	fmt.Printf("Listening. Connect with:\n/ip4/127.0.0.1/tcp/6001/p2p/%s\n", node.ID())

	node.SetStreamHandler("/audio/1.0.0", func(s network.Stream) {

		// handleStream(s)
		//
		go func() {
			defer s.Close()
			fmt.Println("Peer connected, starting playback...", s)

			cmd := exec.Command("mpv", "--no-video", "--really-quiet", "--no-input-terminal", "-")
			cmd.Stdin = s
			cmd.Stdout = os.Stdout
			cmd.Stderr = os.Stderr

			if err := cmd.Start(); err != nil {
				fmt.Println("Failed to start mpv:", err)
				return
			}

			cmd.Wait()
			fmt.Println("Playback finished.")

		}()
	})
	node.SetStreamHandler("/control/1.0.0", func(s network.Stream) {
		fmt.Println("control")
		handleStream(s)
	})
}

func Sender(address, audioFile string) {

	pipePath := "/tmp/audio_pipe"

	// create named pipe
	syscall.Mkfifo(pipePath, 0600)
	fmt.Println("created a named pipe")
	defer os.Remove(pipePath)

	mpvInstance := mpv.New()
	mpvInstance.Initialize()
	mpvInstance.SetOptionString("no-video", "")
	defer mpvInstance.TerminateDestroy()
	fmt.Println("mpv instantiated")

	// tell mpv to read from the named pipe
	mpvInstance.Command([]string{"loadfile", pipePath})

	pipe, err := os.OpenFile(pipePath, os.O_WRONLY, os.ModeNamedPipe)
	if err != nil {
		fmt.Println("Failed to open pipe:", err)
		return
	}
	defer pipe.Close()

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

	stream, err := node.NewStream(context.Background(), peerInfo.ID, "/audio/1.0.0")
	if err != nil {
		fmt.Println("Failed to open stream:", err)
		os.Exit(1)
	}
	defer stream.Close()

	fmt.Println("Streaming", audioFile, "to peer and playing locally...")
	// handleStream(stream)

	go func() {
		// TeeReader: reads from file, writes to stream, passes through to mpv
		tee := io.TeeReader(f, stream)
		io.Copy(pipe, tee)
		fmt.Println("Playback finished.")

	}()

	controlStream, err := node.NewStream(context.Background(), peerInfo.ID, "/control/1.0.0")
	if err != nil {
		fmt.Println("failed to open stream:", err)
		os.Exit(1)
	}
	defer controlStream.Close()
	handleStream(controlStream)
	select {}
}

func handleStream(s network.Stream) {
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
			fmt.Print("Peer: ", msg)
		}
	}()
	fmt.Println("ready to take input")
	// main: read from terminal, write to peer
	writer := bufio.NewWriter(s)
	scanner := bufio.NewScanner(os.Stdin)
	for scanner.Scan() {
		line := scanner.Text()
		writer.WriteString(line + "\n")
		writer.Flush()
	}
}
