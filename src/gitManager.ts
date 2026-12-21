export const gitManager = (() => {
  const runGit = async (args: string[], cwd?: string) => {
    const command = new Deno.Command("git", {
      args,
      cwd,
      stdout: "inherit",
      stderr: "inherit",
    });

    const child = command.spawn();
    const status = await child.status;

    if (!status.success) {
      throw new Error(
        `Git command failed: git ${args.join(" ")}`,
      );
    }
  };

  const cloneRepo = async (url: string, destination: string) => {
    await runGit(["clone", url, destination]);
  };

  const commitChanges = async (repoPath: string, message: string) => {
    await runGit(["add", "-A"], repoPath);
    await runGit(["commit", "-m", message], repoPath);
  };

  const checkoutBranch = async (repoPath: string, branch: string) => {
    await runGit(["checkout", branch], repoPath);
  };

  const pushChanges = async (repoPath: string) => {
    await runGit(["push"], repoPath);
  };

  return { cloneRepo, checkoutBranch, commitChanges, pushChanges };
})();
