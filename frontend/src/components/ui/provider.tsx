import { ChakraProvider, defaultSystem } from "@chakra-ui/react";
import { DarkMode } from "./color-mode";
import { system } from "@/themes";
import * as React from "react";

export function Provider(props: { children: React.ReactNode }) {
  return (
    <ChakraProvider value={system || defaultSystem}>
      <DarkMode>{props.children}</DarkMode>
    </ChakraProvider>
  );
}