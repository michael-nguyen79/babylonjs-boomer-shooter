# Immutable web release

Use Node.js 26 and run `node .funnygames/build.mjs` for a local relative-path build. The adapter installs `package-lock.json` with `npm ci`, typechecks, then builds once with Vite.

CI provides both `GAME_RELEASE_ID=<checked-out-full-sha>-<github-run-id>-<attempt>` and `GAME_BASE_PATH=/releases/<release-id>/`. Partial, malformed, mismatched and mutable paths fail before dependency installation. The platform packages and smoke-tests this exact `dist/`, then publishes the same artifact only from a push to `main`. Pull requests build and test without production secrets.

Babylon's WebGPU GLSLang and TWGSL helpers come from the locked engine package and are emitted by Vite under the same release prefix. The existing WebGL2 fallback remains available. This game uses bundled textures, custom binary levels, generated sky and local audio; it does not use compressed glTF or remote environment maps. `licenses.html` and `licenses/` preserve original project, font, asset and engine notices without covering gameplay.

Saves retain `save:furnace` and `oryn:settings` in localStorage. Release paths do not change the game's storage origin. Serve successive releases from the same game origin to retain saves. The portal iframe needs scripts, same-origin storage and pointer lock (`sandbox="allow-scripts allow-same-origin allow-pointer-lock"`), plus fullscreen, autoplay and gamepad permissions. No cross-origin isolation or service worker is required.

The production bridge is `window.__ORYN__`: wait for `ready`, then `metrics.state === "title"`; click the `Play` button and wait for `metrics.state === "playing"`. W/A/S/D move, F or left mouse fires, P pauses. The bridge exposes frame, state, health, kills, foes, time and secrets, plus `metrics.player` with `x`, `y`, `z`, `weapon` and `heat` for release verification. Hold W until horizontal position changes by at least 0.5, then F until weapon heat exceeds 0.02. P opens Paused; Continue resumes playing.
