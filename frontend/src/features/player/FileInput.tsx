import { useState } from "react";
import { Flex, Input, Button, Text } from "@chakra-ui/react";
import { getNeutral } from "@/utils";

interface FileInputProps {
  onLoad: (path: string) => void;
}

export function FileInput({ onLoad }: FileInputProps) {
  const [path, setPath] = useState("");

  function handleLoad() {
    const p = path.trim();
    if (p) onLoad(p);
  }

  return (
    <Flex align="center" gap={2} w="100%">
      <Text
        fontSize="13px"
        minW="50px"
        textAlign="right"
        color={getNeutral("dark", 300)}
      >
        File
      </Text>
      <Input
        flex={1}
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
        placeholder="Drag & drop or paste a file path..."
        value={path}
        onChange={(e) => setPath(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleLoad()}
      />
      <Button
        size="sm"
        bg="brand.500"
        color={getNeutral("dark", 900)}
        _hover={{ bg: "brand.400" }}
        onClick={handleLoad}
      >
        Load
      </Button>
    </Flex>
  );
}