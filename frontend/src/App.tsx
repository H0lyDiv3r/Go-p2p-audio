import { useState } from "react";
import { Flex, Box } from "@chakra-ui/react";
import { Provider } from "./components/ui/provider";
import { Player } from "./features/player";
import { StreamPanel } from "./features/stream";
import { getNeutral } from "@/utils";

function App() {
  const [currentFile, setCurrentFile] = useState("");

  return (
    <Provider>
      <Box
        bg={getNeutral("dark", 900)}
        minHeight="100vh"
        color={getNeutral("dark", 100)}
        userSelect="none"
      >
        <Flex
          align="flex-start"
          justify="center"
          gap={8}
          pt={10}
          px={8}
          pb={6}
          boxSizing="border-box"
        >
          <Flex flexDir="column" align="center" gap={5} maxWidth="540px" flex={1}>
            <Player onFileLoad={setCurrentFile} />
          </Flex>
          <Box pt={12}>
            <StreamPanel fileToSend={currentFile} />
          </Box>
        </Flex>
      </Box>
    </Provider>
  );
}

export default App;