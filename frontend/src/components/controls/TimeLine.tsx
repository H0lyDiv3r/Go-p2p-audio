import { Box, Text, Slider } from "@chakra-ui/react";
import { GetPosition, SetPosition } from "../../../wailsjs/go/player/Player";
import { getNeutral } from "@/utils";

interface TimeLineProps {
  position: number;
  duration: number;
  onPositionChange: (position: number) => void;
}

const TimeLine: React.FC<TimeLineProps> = ({
  position,
  duration,
  onPositionChange,
}) => {
  const length = duration;

  const { handlePosition } = {
    handlePosition: (e: any) => {
      if (e.value < 99) {
        SetPosition(Number(e.value * length) / 100).then(() => {
          GetPosition().then((res) => {
            onPositionChange(Math.round(res.data.position));
          });
        });
      }
    },
  };

  const SliderControl: any = Slider.Control;
  const SliderTrack: any = Slider.Track;
  const SliderThumb: any = Slider.Thumb;
  const SliderRange: any = Slider.Range;
  return (
    <Box
      width={"100%"}
      display={"flex"}
      justifyContent={"center"}
      alignItems={"center"}
      fontSize={"sm"}
    >
      <Box display={"flex"} fontWeight={300}>
        {Math.max(Math.floor(position) / 3600, 0) < 10 && <Text>0</Text>}
        <Text>{Math.max(Math.floor(position / 3600), 0) ?? 0}</Text>
        <Text>:</Text>
        {Math.max(Math.floor(position) / 60, 0) % 60 < 10 && <Text>0</Text>}
        <Text>{Math.max(Math.floor((position / 60) % 60), 0) ?? 0}</Text>
        <Text>:</Text>
        {Math.max(Math.floor(position) % 60, 0) < 10 && <Text>0</Text>}
        <Text>{Math.max(Math.floor(position % 60), 0) ?? 0}</Text>
      </Box>
      <Box flex={1} mx={2}>
        <Slider.Root
          size={"sm"}
          value={[length > 0 ? (position / length) * 100 : 0]}
          onValueChange={(e: any) => {
            handlePosition(e);
          }}
        >
          <SliderControl>
            <SliderTrack
              bg={getNeutral("dark", 700)}
              borderRadius={"1px"}
              height={"4px"}
            >
              <SliderRange bg={"brand.300"} />
            </SliderTrack>
            <SliderThumb bg={"brand.700"} borderColor={"brand.200"} />
          </SliderControl>
        </Slider.Root>
      </Box>
      <Box display={"flex"} fontWeight={300} minW={"40px"}>
        {Math.floor(length) / 3600 < 10 && <Text>0</Text>}
        <Text>{Math.floor(length / 3600)}</Text>
        <Text>:</Text>
        {(Math.floor(length) / 60) % 60 < 10 && <Text>0</Text>}
        <Text>{Math.floor((length / 60) % 60)}</Text>
        <Text>:</Text>
        {Math.floor(length % 60) < 10 && <Text>0</Text>}
        <Text>{Math.floor(length % 60)}</Text>
      </Box>
    </Box>
  );
};

export default TimeLine;