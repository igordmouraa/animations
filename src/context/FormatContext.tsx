import { createContext, useContext } from "react";

export type FormatContextValue = {
  readonly isShort: boolean;
};

export const FormatContext = createContext<FormatContextValue>({
  isShort: false,
});

export const useFormat = (): FormatContextValue => {
  return useContext(FormatContext);
};
