import { Box } from "@chakra-ui/react";
import React from "react";
import {
  TbRepeat,
  TbRepeatOff,
  TbRepeatOnce,
  TbPlayerPlayFilled,
  TbPlayerPauseFilled,
  TbArrowsShuffle,
  TbPlayerTrackNextFilled,
  TbPlayerTrackPrevFilled,
  TbArrowsRight,
} from "react-icons/tb";
import { PlayerButton } from "../buttons";
import { ChakraIcon } from "../ChackraIcon";
import { getNeutral } from "@/utils";

interface ControlsProps {
  paused: boolean;
  loaded: boolean;
  loop: number;
  shuffle: boolean;
  onTogglePlay: () => void;
  onToggleLoop: () => void;
  onToggleShuffle: () => void;
}

const loopVals = [TbRepeatOff, TbRepeat, TbRepeatOnce];

const Controls: React.FC<ControlsProps> = ({
  paused,
  loaded,
  loop,
  shuffle,
  onTogglePlay,
  onToggleLoop,
  onToggleShuffle,
}) => {
  return (
    <Box
      width={"100%"}
      display={"flex"}
      alignItems={"center"}
      justifyContent={"center"}
      color={getNeutral("light", 400)}
      _dark={{ color: getNeutral("dark", 400) }}
    >
      {/* main */}
      <Box
        display={"flex"}
        justifyContent={"center"}
        alignItems={"center"}
        width={"50%"}
        px={"18px"}
      >
        <PlayerButton
          action={onToggleLoop}
          color={loop === 0 ? getNeutral("light", 300) : "brand.500"}
          _dark={{ color: loop === 0 ? getNeutral("dark", 300) : "brand.500" }}
          _hover={{ bg: "none" }}
        >
          <ChakraIcon icon={loopVals[loop]} boxSize={4} />
        </PlayerButton>
        <PlayerButton
          action={() => {}}
          disabled
          color={getNeutral("light", 300)}
          _dark={{ color: getNeutral("dark", 300) }}
          _hover={{
            bg: "none",
            color: getNeutral("light", 400),
            _dark: { color: getNeutral("dark", 400) },
          }}
        >
          <ChakraIcon icon={TbPlayerTrackPrevFilled} boxSize={4} />
        </PlayerButton>
        <PlayerButton
          action={onTogglePlay}
          disabled={!loaded}
          color={getNeutral("light", 300)}
          border={`1px ${getNeutral("light", 200)} solid`}
          _dark={{
            color: getNeutral("dark", 300),
            border: `1px ${getNeutral("dark", 200)} solid`,
          }}
        >
          <ChakraIcon
            icon={paused ? TbPlayerPlayFilled : TbPlayerPauseFilled}
            boxSize={4}
          />
        </PlayerButton>

        <PlayerButton
          action={() => {}}
          disabled
          color={getNeutral("light", 300)}
          _dark={{
            color: getNeutral("dark", 300),
          }}
          _hover={{
            bg: "none",
            color: getNeutral("light", 400),
            _dark: { color: getNeutral("dark", 400) },
          }}
        >
          <ChakraIcon icon={TbPlayerTrackNextFilled} boxSize={4} />
        </PlayerButton>
        <PlayerButton
          action={onToggleShuffle}
          _hover={{ bg: "none" }}
          color={shuffle ? "brand.500" : getNeutral("light", 300)}
          _dark={{
            color: shuffle ? "brand.500" : getNeutral("dark", 300),
          }}
        >
          <ChakraIcon
            icon={shuffle ? TbArrowsShuffle : TbArrowsRight}
            boxSize={4}
          />
        </PlayerButton>
      </Box>
    </Box>
  );
};

export default Controls;