import { parseArgs } from "@std/cli/parse-args";

export const getArguments = () => {
  // console.log("Raw args: ", Deno.args);
  // Argument documentation
  // - HELP(B): just prints out documentation of application and exits
  // arguments: -h, --help
  // default: false
  // - GUI(B): broswer runs headelss, for debug I want head
  // arguments: --gui, --headed
  // default: false
  // - startIndex(N): selfexpl
  // arguments: --start=[], --si=[]
  // default: 1
  // - endIndex(N): selfexpl
  // arguments: --end=[], --ei=[]
  // default: 0
  // - debug(B): turns on debug level logs
  // arguments: --debug,
  // default: false

  const args = parseArgs(Deno.args, {
    boolean: ["h", "gui", "debug"],
    string: ["si", "ei"],
    alias: {
      h: ["help"],
      gui: ["headed"],
      si: ["start"],
      ei: ["end"],
    },
    default: {
      h: false,
      gui: false,
      debug: false,
      si: 1,
      ei: 0,
    },
  });

  // there might have to be check agian since deno parse args is weird ???
  // zod ??? with zParse ? but I will need logger
  // console.log("parsed args: ", args);

  return { ...args };
};
