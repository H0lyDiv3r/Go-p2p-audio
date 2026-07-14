package stream

import (
	"bufio"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"os"
	"p2p-mpv/player"
	"syscall"

	"github.com/libp2p/go-libp2p"
	"github.com/libp2p/go-libp2p/core/host"
	"github.com/libp2p/go-libp2p/core/network"
	"github.com/libp2p/go-libp2p/core/peer"
	"github.com/multiformats/go-multiaddr"
)

type Stream struct {
	ctx         context.Context
	node        host.Host
	guestIDs    peer.ID
	hostID      peer.ID
	cancelAudio context.CancelFunc
}

type Control struct {
	Action  string
	Payload interface{}
}

func NewStream() *Stream {
	return &Stream{}
}

func (s *Stream) StartUp(ctx context.Context) {
	s.ctx = ctx
}

func (s *Stream) Host() error {
	port := os.Getenv("LIBP2P_PORT")
	if port == "" {
		port = "6001"
	}
	addr := "/ip4/127.0.0.1/tcp/" + port

	node, err := libp2p.New(
		libp2p.ListenAddrStrings(addr),
	)
	if err != nil {
		return fmt.Errorf("failed to start a node %v", err)
	}

	fmt.Printf("Address: %s/p2p/%s\n", addr, node.ID())

	s.node = node

	s.node.SetStreamHandler("/join/1.0.0", func(k network.Stream) {
		peerId := k.Conn().RemotePeer()
		// s.guestIDs = append(s.guestIDs, peerId)
		s.guestIDs = peerId
		k.Close()
		fmt.Println("Guest connected:", peerId)
		fmt.Println("Total guests:", len(s.guestIDs))
	})

	//control and audio streams will go here
	s.node.SetStreamHandler("/chat/1.0.0", func(stream network.Stream) {
		defer stream.Close()
		reader := bufio.NewReader(stream)
		msg, _ := reader.ReadString('\n')
		fmt.Println("Guest says:", msg)
	})

	s.node.SetStreamHandler("/control/1.0.0", func(s network.Stream) {
		defer s.Close()
		var action Control
		err := json.NewDecoder(s).Decode(&action)
		if err != nil {
			fmt.Errorf("failed to decode control signal: %v", err)
		}
		fmt.Println(action)
	})

	return nil
}

func (s *Stream) Join(a string) error {

	node, err := libp2p.New()
	if err != nil {
		return fmt.Errorf("failed to start a node %v", err)
	}

	s.node = node

	addr, err := multiaddr.NewMultiaddr(a)
	if err != nil {
		return fmt.Errorf("failed to get address %v", err)
	}

	peerInfo, err := peer.AddrInfoFromP2pAddr(addr)
	if err != nil {
		return fmt.Errorf("failed to get peer info %v", err)
	}

	if err := s.node.Connect(s.ctx, *peerInfo); err != nil {
		return fmt.Errorf("failed to connect %v", err)
	}

	s.hostID = peerInfo.ID

	knock, err := s.node.NewStream(s.ctx, s.hostID, "/join/1.0.0")
	if err != nil {
		return fmt.Errorf("failed to knock: %v", err)
	}
	knock.Close()

	s.node.SetStreamHandler("/chat/1.0.0", func(stream network.Stream) {
		defer stream.Close()
		reader := bufio.NewReader(stream)
		msg, _ := reader.ReadString('\n')
		fmt.Println("Guest says:", msg)
	})

	s.node.SetStreamHandler("/control/1.0.0", func(s network.Stream) {
		defer s.Close()

		var control Control
		err := json.NewDecoder(s).Decode(&control)
		if err != nil {
			fmt.Errorf("there has been an error decoding: %v", err)
		}

		fmt.Println("decoded control", control)

	})

	s.node.SetStreamHandler("/audio/1.0.0", func(s network.Stream) {
		go func() {
			defer s.Close()

			pipePath := "/tmp/mpv_listen-pipe"
			os.Remove(pipePath)
			syscall.Mkfifo(pipePath, 0600)

			defer os.Remove(pipePath)

			player.PlayerInstance.LoadMusic(pipePath, false)

			pipeCh := openPipe(pipePath)

			pipe := <-pipeCh
			if pipe == nil {
				fmt.Println("there is no pipes")
			}

			_, err := io.Copy(pipe, s)
			if err != nil {
				fmt.Println("there has been an error", err)
			}
		}()
	})

	return nil

}

func (s *Stream) SendMessage() {
	target := s.guestIDs
	if target == "" {
		target = s.hostID
	}
	if target == "" {
		fmt.Println("SendMessage: no peer to send to")
		return
	}
	stream, err := s.node.NewStream(s.ctx, target, "/control/1.0.0")
	if err != nil {
		fmt.Println("SendMessage error:", err)
		return
	}
	defer stream.Close()

	signal := Control{
		Action:  "pause",
		Payload: "pay up b word",
	}

	fmt.Println("excuse me im about to send a signal", signal)

	sig, err := json.Marshal(signal)
	if err != nil {
		fmt.Errorf("there has been an issue marshalling: %v", err)
	}

	stream.Write(sig)
}

func (s *Stream) SendAudio(url string) {

	if s.cancelAudio != nil {
		s.cancelAudio()
	}

	audioContext, cancel := context.WithCancel(s.ctx)
	s.cancelAudio = cancel

	f, err := os.Open(url)
	if err != nil {
		fmt.Println("Failed to open audio file:", err)
		os.Exit(1)
	}

	//create pipe file for audio
	pipePath := "/tmp/mpv_send_pipe"
	os.Remove(pipePath)
	syscall.Mkfifo(pipePath, 0600)

	audioStream, err := s.node.NewStream(s.ctx, s.guestIDs, "/audio/1.0.0")
	if err != nil {
		fmt.Errorf("error starting an audio stream: %v", err)
	}

	// wait for pipe.

	pipeCh := openPipe(pipePath)
	player.PlayerInstance.LoadMusic(pipePath, false)
	pipe := <-pipeCh
	if pipe == nil {
		return
	}

	// start sending audio
	go func() {
		// defer os.Remove(pipePath)
		// defer pipe.Close()
		// defer audioStream.Close()
		// defer f.Close()
		tee := io.TeeReader(f, audioStream)
		for {
			select {
			case <-audioContext.Done():
				fmt.Println("song is being interrupted")
				return
			default:
				_, err := io.Copy(pipe, tee)
				if err != nil {
					fmt.Println("there has been an error", err)
				}
				fmt.Println("playback finished")
				return
			}
		}
	}()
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
