import { useState } from "react";
import { VStack, Input, Button, Text, Box } from "@chakra-ui/react";
import {
  Host,
  Join,
  SendControlSignal,
  SendAudio,
} from "../../../wailsjs/go/stream/Stream";
import { getNeutral } from "@/utils";
import { useCentralStore } from "@/store";

interface StreamPanelProps {
  fileToSend?: string;
}

export function StreamPanel({ fileToSend }: StreamPanelProps) {
  const [address, setAddress] = useState("");
  const handleSetConnectionStatus = useCentralStore(
    (state) => state.setConnectionStatus,
  );
  const connectionStatus = useCentralStore((state) => state.connectionStatus);

  const handleHost = async () => {
    Host().then(() => {
      handleSetConnectionStatus({ connected: true, isHost: true });
    });
  };

  function handleJoin() {
    const addr = address.trim();
    if (!addr) return;
    Join(addr);
  }

  function handleSendAudio() {
    if (fileToSend) {
      SendAudio(fileToSend);
    }
  }

  const btnProps = {
    size: "sm" as const,
    bg: "brand.500",
    color: getNeutral("dark", 900),
    _hover: { bg: "brand.400" },
  };

  return (
    <VStack gap={2.5} align="stretch" w="280px">
      <Box>
        {connectionStatus.connected ? (
          <Text>
            {connectionStatus.isHost ? (
              <Text>Hosting</Text>
            ) : (
              <Text>Online</Text>
            )}
          </Text>
        ) : (
          <Text>Offline</Text>
        )}
      </Box>

      <Input
        size="sm"
        bg={getNeutral("dark", 800)}
        border="1px solid"
        borderColor={getNeutral("dark", 600)}
        color={getNeutral("dark", 100)}
        _focus={{
          borderColor: "brand.500",
          boxShadow: "none",
        }}
        _placeholder={{ color: getNeutral("dark", 500) }}
        placeholder="Peer address..."
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleJoin()}
      />
      <VStack gap={2} align="stretch">
        <Button {...btnProps} onClick={handleHost}>
          Host
        </Button>
        <Button {...btnProps} onClick={handleJoin}>
          Join
        </Button>
      </VStack>
    </VStack>
  );
}
