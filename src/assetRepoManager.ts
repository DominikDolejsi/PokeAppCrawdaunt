import { gitManager } from "./gitManager.ts";

export const assetRepoManager = (() => {
  const REPO_PATH = "./assets";
  const REPO_URL = "git@github.com:DominikDolejsi/PokeAppImages.git";

  const prepareRepo = async () => {
    try {
      await Deno.remove(REPO_PATH, { recursive: true });
    } catch (error) {
      if (!(error instanceof Deno.errors.NotFound)) {
        throw error;
      }
    }
    await gitManager.cloneRepo(
      REPO_URL,
      REPO_PATH,
    );
    await gitManager.checkoutBranch(REPO_PATH, "develop");
  };

  const updateAssets = async () => {
    await gitManager.commitChanges(REPO_PATH, "CRAWDAUNT: updated artwork");
    await gitManager.pushChanges(REPO_PATH);
    await Deno.remove(REPO_PATH, { recursive: true });
  };

  return { prepareRepo, updateAssets };
})();
