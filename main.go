package main

import (
	"context"
	"embed"
	"os"
	"p2p-mpv/player"
	"p2p-mpv/stream"

	"github.com/wailsapp/wails/v2"
	"github.com/wailsapp/wails/v2/pkg/options"
	"github.com/wailsapp/wails/v2/pkg/options/assetserver"
)

//go:embed all:frontend/dist
var assets embed.FS

func main() {
	os.Setenv("LC_NUMERIC", "C")
	// Create an instance of the app structure
	app := NewApp()

	player := player.MPV()
	stream := stream.NewStream()

	// Create application with options
	err := wails.Run(&options.App{
		Title:  "myproject",
		Width:  256,
		Height: 256,
		AssetServer: &assetserver.Options{
			Assets: assets,
		},
		BackgroundColour: &options.RGBA{R: 27, G: 38, B: 54, A: 1},
		OnStartup: func(ctx context.Context) {
			player.StartUp(ctx)
			stream.StartUp(ctx, player)
		},
		Bind: []interface{}{
			app,
			player,
			stream,
		},
	})

	if err != nil {
		println("Error:", err.Error())
	}
}
