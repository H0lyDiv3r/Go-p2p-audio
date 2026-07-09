package stream

import (
	"bufio"
	"context"
	"fmt"
	"os"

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

	s.node.SetStreamHandler("/chat/1.0.0", func(stream network.Stream) {
		defer stream.Close()
		reader := bufio.NewReader(stream)
		msg, _ := reader.ReadString('\n')
		fmt.Println("Guest says:", msg)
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

	s.node.SetStreamHandler("/chat/1.0.0", func(stream network.Stream) {
		defer stream.Close()
		reader := bufio.NewReader(stream)
		msg, _ := reader.ReadString('\n')
		fmt.Println("Guest says:", msg)
	})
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
	stream, err := s.node.NewStream(s.ctx, target, "/chat/1.0.0")
	if err != nil {
		fmt.Println("SendMessage error:", err)
		return
	}
	defer stream.Close()
	stream.Write([]byte("here is a message" + "\n"))
}
