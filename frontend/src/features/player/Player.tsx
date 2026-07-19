import { useState, useEffect, useRef } from "react";
import { Box, Text, VStack } from "@chakra-ui/react";
import {
  LoadMusic,
  TogglePlay,
  ToggleMute,
  GetMetadata,
} from "../../../wailsjs/go/player/Player";
import {
  EventsOn,
  EventsOff,
  OnFileDrop,
} from "../../../wailsjs/runtime/runtime";

import Controls from "../../components/controls/Controls";
import TimeLine from "../../components/controls/TimeLine";
import VolumeControl from "../../components/controls/VolumeControl";
import PlaybackRateControl from "../../components/controls/PlaybackRateControl";
import { FileInput } from "./FileInput";
import { getNeutral } from "@/utils";
import { useCentralStore } from "@/store";
import {
  SendAudio,
  SendControlSignal,
} from "../../../wailsjs/go/stream/Stream";

interface PlayerProps {
  onFileLoad: (path: string) => void;
}

export function Player({ onFileLoad }: PlayerProps) {
  const [paused, setPaused] = useState(true);
  const [position, setPos] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVol] = useState(100);
  const [muted, setMuted] = useState(false);
  const [speed, setSpd] = useState(1);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [currentFile, setCurrentFile] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [loop, setLoop] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const lastTickRef = useRef<number>(Date.now());

  const connectionStatus = useCentralStore((state) => state.connectionStatus);

  // Optimistic position ticker (client-side, scaled by speed).
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      const now = Date.now();
      const delta = ((now - lastTickRef.current) / 1000) * speed;
      lastTickRef.current = now;
      setPos((prev) => prev + delta);
    }, 250);
    return () => clearInterval(id);
  }, [paused, speed]);

  useEffect(() => {
    EventsOn("MPV:FILE_LOADED", async () => {
      setLoaded(true);
      try {
        const meta = await GetMetadata();
        const md = meta.data?.metadata;
        if (md) {
          setTitle(md.title || "");
          setArtist(md.artist || "");
          if (md.duration !== null && md.duration !== undefined) {
            setDuration(Number(md.duration));
          }
        }
      } catch (_) {}
    });

    EventsOn("MPV:END", (data: any) => {
      if (data?.reason === "eof") {
        setPos(0);
        setPaused(true);
      }
    });

    EventsOn(
      "MPV:TOGGLE_PLAY",
      (data: { paused: boolean; position: number }) => {
        setPaused(data.paused);
        setPos(data.position);
      },
    );
    EventsOn("MPV:SET_SPEED", (data: { speed: number }) => {
      setSpd(data.speed)
    })
    //maybe muting shouldnt be muted
    // EventsOn("MPV:TOGGLE_MUTE", (data: { muted: boolean }) => {
    //   setMuted(data.muted);
    // });

    // EventsOn("MPV:SET_VOLUME", (data: { volume: number }) => {
    //   console.log("setting audio to",volume)
    //   setVol(data.volume)
    // })

    return () => {
      EventsOff("MPV:FILE_LOADED","MPV:TOGGLE_PLAY","MPV:TOGGLE_MUTE","MPV:END");
    };
  }, []);

  useEffect(() => {
    OnFileDrop((_x: number, _y: number, paths: string[]) => {
      if (paths.length > 0) {
        handleLoadFile(paths[0]);
      }
    }, true);
  }, []);

  function handleLoadFile(path: string) {
    setCurrentFile(path);
    onFileLoad(path);
    setPos(0);
    setDuration(0);
    setPaused(false);
    lastTickRef.current = Date.now();

    if (connectionStatus.connected && connectionStatus.isHost) {
      SendAudio(path);
    } else {
      LoadMusic(path, false);
    }
  }

  const handleTogglePlay = async () => {
    try {
      TogglePlay().then((r) => {
        const d = r.data;
        setPaused(d.paused);
        setPos(d.position);
        SendControlSignal({
          Action: "togglePlay",
          Payload: {
            paused: true,
            position: position,
          },
        });
      });
    } catch (_) {}
  };

  const handleToggleMute = async () => {
    try {
      ToggleMute().then((r) => {
        setMuted(r.data.muted);
        SendControlSignal({Action:"toggleMute",Payload:""})
      });
    } catch (_) {}
  };

  const handleVolume = (v: number) => {
    setVol(v);
  }

  const handleSpeed = (s: number) => {
    setSpd(s);
  }

  function handleToggleLoop() {
    setLoop((l) => (l + 1) % 3);
  }

  function handleToggleShuffle() {
    setShuffle((s) => !s);
  }

  function handleSeek(pos: number) {
    setPos(pos);
    lastTickRef.current = Date.now();
  }

  const displayTitle =
    title || currentFile.split("/").pop()?.split("\\").pop() || "unknown";
  const displayArtist = artist || "unknown";

  return (
    <VStack gap={3} align="stretch" w="100%">
      {/* Load audio input */}
      <FileInput onLoad={handleLoadFile} />

      {/* Player bar */}
      <Box
        bgImage={"./musicLiner.svg"}
        bgSize={"cover"}
        bgPos={"left"}
        width={"100%"}
        display={"flex"}
        height={"6rem"}
        boxShadow={"0px 0px 12px rgba(0, 0, 0, 0.2)"}
        borderTop={"2px solid"}
        borderColor={getNeutral("dark", 700)}
      >
        <Box
          backdropFilter={"auto"}
          backdropBlur={"1px"}
          width={"100%"}
          height={"100%"}
          display={"flex"}
          alignItems={"center"}
        >
          {/* Left — title / artist only */}
          <Box
            maxWidth={"30%"}
            minW={"30%"}
            height={"100%"}
            display={"flex"}
            alignItems={"center"}
            color={getNeutral("dark", 100)}
          >
            <Box
              display={"flex"}
              flexDir={"column"}
              justifyContent={"center"}
              overflow={"hidden"}
              mr={"6px"}
              ml={"6px"}
            >
              <Box textAlign={"left"}>
                <Text fontSize={"md"} whiteSpace={"nowrap"}>
                  {displayTitle}
                </Text>
                <Text
                  fontSize={"sm"}
                  color={getNeutral("dark", 300)}
                  whiteSpace={"nowrap"}
                >
                  {displayArtist}
                </Text>
              </Box>
            </Box>
          </Box>

          {/* Center — controls + timeline */}
          <Box
            width={"40%"}
            display={"flex"}
            flexDir={"column"}
            justifyContent={"center"}
          >
            <Controls
              paused={paused}
              loaded={loaded}
              loop={loop}
              shuffle={shuffle}
              onTogglePlay={handleTogglePlay}
              onToggleLoop={handleToggleLoop}
              onToggleShuffle={handleToggleShuffle}
            />
            <TimeLine
              position={position}
              duration={duration}
              onPositionChange={handleSeek}
            />
          </Box>

          {/* Right — playback rate + volume */}
          <Box
            width={"30%"}
            height={"100%"}
            display={"flex"}
            alignItems={"center"}
            justifyContent={"center"}
            px={"6px"}
            overflow={"hidden"}
            gap={2}
          >
            <PlaybackRateControl
              small={false}
              speed={speed}
              onSpeed={handleSpeed}
            />
            <VolumeControl
              small
              volume={volume}
              muted={muted}
              onVolume={handleVolume}
              onToggleMute={handleToggleMute}
            />
          </Box>
        </Box>
      </Box>
    </VStack>
  );
}
