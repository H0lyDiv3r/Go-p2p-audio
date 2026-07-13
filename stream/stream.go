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
	ctx      context.Context
	node     host.Host
	guestIDs peer.ID
	hostID   peer.ID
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
	// node, err := libp2p.New(
	// 	libp2p.ListenAddrStrings("/ip4/127.0.0.1/tcp/6001"),
	// )
	// if err != nil {
	// 	fmt.Println("failed to create node")
	// 	return
	// }

	// pipePath := "/tmp/mpv_sender_pipe"

	// syscall.Mkfifo(pipePath, 0600)
	// defer os.Remove(pipePath)

	// pipeCh := openPipe(pipePath)

	// // when guest knocks, push audio and control streams to them
	// node.SetStreamHandler("/join/1.0.0", func(knock network.Stream) {
	// 	guestID := knock.Conn().RemotePeer()
	// fmt.Printf("Share this address:\n/ip4/127.0.0.1/tcp/6001/p2p/%s\n", node.ID())
	// 	knock.Close()

	// 	// open audio stream TO the guest
	// 	audioStream, err := node.NewStream(s.ctx, guestID, "/audio/1.0.0")
	// 	if err != nil {
	// 		fmt.Println("failed to open audio stream to guest:", err)
	// 		return
	// 	}

	// 	// open control stream TO the guest
	// 	controlStream, err := node.NewStream(s.ctx, guestID, "/control/1.0.0")
	// 	if err != nil {
	// 		fmt.Println("failed to open control stream to guest:", err)
	// 		return
	// 	}

	// 	// now stream audio and handle controls
	// 	// go streamAudio(audioFile, audioStream)
	// 	// go handleControl(controlStream)
	// 	//
	// 	//

	// })

	// select {}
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

	pipePath := "/tmp/mpv_listen_pipe"

	syscall.Mkfifo(pipePath, 0600)
	defer os.Remove(pipePath)

	player.PlayerInstance.LoadMusic(pipePath, false)

	pipeCh := openPipe(pipePath)

	pipe := <-pipeCh
	if pipe == nil {
		return fmt.Errorf("there is an error here cant open pipe")
	}
	defer pipe.Close()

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
			io.Copy(pipe, s)
		}()
	})

	// open the pipe in the background

	return nil
	// node, err := libp2p.New()
	// if err != nil {
	// 	fmt.Println("failed to create node")
	// 	return
	// }
	// addr, err := multiaddr.NewMultiaddr(address)
	// if err != nil {
	// 	fmt.Println("failed to create node")
	// }

	// peerInfo, err := peer.AddrInfoFromP2pAddr(addr)
	// if err != nil {
	// 	fmt.Println("failed to parse peer info")
	// }

	// if err := node.Connect(s.ctx, *peerInfo); err != nil {
	// 	fmt.Println("failed to connect", err)
	// }

	// knock, err := node.NewStream(s.ctx, peerInfo.ID, "/join/1.0.0")
	// if err != nil {
	// 	fmt.Println("failed to knock:", err)
	// 	return
	// }
	// knock.Close()

	// node.SetStreamHandler("/audio/1.0.0", func(s network.Stream) {

	// })

	// node.SetStreamHandler("/control/1.0.0", func(s network.Stream) {

	// })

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

	f, err := os.Open(url)
	if err != nil {
		fmt.Println("Failed to open audio file:", err)
		os.Exit(1)
	}
	defer f.Close()

	//create pipe file for audio
	pipePath := "/tmp/mpv_send_pipe"
	syscall.Mkfifo(pipePath, 0600)
	defer os.Remove(pipePath)

	// pipeCh := openPipe(pipePath)
	audioStream, err := s.node.NewStream(s.ctx, s.guestIDs, "/audio/1.0.0")
	if err != nil {
		fmt.Errorf("error starting an audio stream: %v", err)
	}

	defer audioStream.Close()

	// wait for pipe.

	player.PlayerInstance.LoadMusic(pipePath, false)

	pipeCh := openPipe(pipePath)

	pipe := <-pipeCh
	if pipe == nil {
		return
	}

	defer pipe.Close()

	// start sending audio
	go func() {
		tee := io.TeeReader(f, audioStream)
		io.Copy(pipe, tee)
		fmt.Println("playback finished")
	}()

}

func (s *Stream) RecieveAudio() {
	pipePath := "/tmp/mpv_listen_pipe"

	syscall.Mkfifo(pipePath, 0600)
	defer os.Remove(pipePath)

	// open the pipe in the background
	pipeCh := openPipe(pipePath)

	pipe := <-pipeCh
	if pipe == nil {
		return
	}
	defer pipe.Close()
}
