import { getArguments } from "./cli/util.ts";

export const appSettings = (() => {
  const args = getArguments();
  const settings: AppSettings = {
    help: args.h,
    gui: args.gui,
    startIndex: Number(args.si),
    endIndex: Number(args.ei),
    debug: args.debug,
  };

  return {
    get: () => {
      return {
        ...settings,
      };
    },
    // change: (patch: Partial<AppSettings>) => {
    //   settings = { ...settings, ...patch };
    // },
  };
})();

type AppSettings = {
  help: boolean;
  gui: boolean;
  startIndex: number;
  endIndex: number;
  debug: boolean;
};
