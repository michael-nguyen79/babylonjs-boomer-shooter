/** Validate before installing dependencies or changing the build output. */
export function releaseContext(env, sourceRevision) {
  if (!/^[a-f0-9]{40}$/.test(sourceRevision))
    throw new Error("Expected the full checked-out source revision");
  const releaseId = env.GAME_RELEASE_ID;
  const basePath = env.GAME_BASE_PATH;
  if (releaseId === undefined && basePath === undefined)
    return { releaseId: null, basePath: "./" };
  if (!/^[a-f0-9]{40}-[1-9][0-9]*-[1-9][0-9]*$/.test(releaseId ?? ""))
    throw new Error(
      "GAME_RELEASE_ID must contain a full SHA, run ID, and attempt",
    );
  if (basePath !== `/releases/${releaseId}/`)
    throw new Error("GAME_BASE_PATH must match the immutable GAME_RELEASE_ID");
  if (!releaseId.startsWith(`${sourceRevision}-`))
    throw new Error(
      "GAME_RELEASE_ID must match the checked-out source revision",
    );
  return { releaseId, basePath };
}
