import { getNeutral } from "@/utils";
import { Button } from "@chakra-ui/react";

export const PlayerButton = ({
  children,
  action,
  primary = false,
  color = "white",
  bg = "white",
  ...other
}: any) => {
  return (
    <Button
      onClick={action}
      color={color}
      bg={"none"}
      width={primary ? "40px" : "30px"}
      height={primary ? "40px" : "30px"}
      borderRadius={"40px"}
      display={"flex"}
      m={0}
      justifyContent={"center"}
      alignItems={"center"}
      {...other}
    >
      {children}
    </Button>
  );
};

export const DefaultButton = ({ children, action, ...other }: any) => {
  return (
    <Button
      onClick={action}
      bg={"brand.500"}
      color={getNeutral("light", 900)}
      _dark={{ color: getNeutral("dark", 900) }}
      _hover={{ background: "brand.400" }}
      width={"100%"}
      fontSize={"14px"}
      fontWeight={400}
      textTransform={"capitalize"}
      {...other}
    >
      {children}
    </Button>
  );
};