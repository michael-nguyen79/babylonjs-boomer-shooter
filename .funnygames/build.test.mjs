import test from "node:test";
import assert from "node:assert/strict";
import { access } from "node:fs/promises";

const adapter = new URL("./build-lib.mjs", import.meta.url);
const exists = await access(adapter).then(
  () => true,
  () => false,
);
test("immutable release validation is available", () => assert.ok(exists));
if (exists) {
  const { releaseContext } = await import(adapter);
  const sha = "a".repeat(40);
  const releaseId = `${sha}-123-2`;
  const basePath = `/releases/${releaseId}/`;
  test("allows a relative local build and a paired immutable release build", () => {
    assert.deepEqual(releaseContext({}, sha), {
      releaseId: null,
      basePath: "./",
    });
    assert.deepEqual(
      releaseContext(
        { GAME_RELEASE_ID: releaseId, GAME_BASE_PATH: basePath },
        sha,
      ),
      { releaseId, basePath },
    );
  });
  test("rejects partial configuration and mutable or malformed release paths", () => {
    for (const env of [
      { GAME_RELEASE_ID: releaseId },
      { GAME_BASE_PATH: basePath },
      { GAME_RELEASE_ID: "", GAME_BASE_PATH: "" },
      { GAME_RELEASE_ID: "latest", GAME_BASE_PATH: "/releases/latest/" },
      { GAME_RELEASE_ID: `${sha.slice(0, 7)}-123-2`, GAME_BASE_PATH: basePath },
      { GAME_RELEASE_ID: `${sha}-0-2`, GAME_BASE_PATH: basePath },
      { GAME_RELEASE_ID: `${sha}-123-0`, GAME_BASE_PATH: basePath },
      { GAME_RELEASE_ID: `${sha}-123-2/../latest`, GAME_BASE_PATH: basePath },
      { GAME_RELEASE_ID: releaseId, GAME_BASE_PATH: "/" },
      { GAME_RELEASE_ID: releaseId, GAME_BASE_PATH: basePath.slice(0, -1) },
      {
        GAME_RELEASE_ID: releaseId,
        GAME_BASE_PATH: `https://cdn.invalid${basePath}`,
      },
      { GAME_RELEASE_ID: releaseId, GAME_BASE_PATH: `${basePath}?mutable=1` },
      { GAME_RELEASE_ID: releaseId, GAME_BASE_PATH: "/releases/another/" },
    ])
      assert.throws(
        () => releaseContext(env, sha),
        undefined,
        JSON.stringify(env),
      );
  });
  test("rejects a release ID for any revision other than the checked-out source", () => {
    assert.throws(
      () =>
        releaseContext(
          { GAME_RELEASE_ID: releaseId, GAME_BASE_PATH: basePath },
          "b".repeat(40),
        ),
      /checked-out source/,
    );
    assert.throws(() => releaseContext({}, "a".repeat(7)), /source revision/);
  });
}
