---
name: preview
description: Launch a live browser preview server for Remotion Studio or a HyperFrames motion graphics project.
---

# `/preview` — Live Browser Preview

## Remotion Studio Preview
```powershell
cd remotion
npm.cmd run preview
```
Opens Remotion Studio on `http://localhost:3000` (or the next free port) to scrub frames, preview captions, and inspect live animations.

## HyperFrames Preview
```powershell
hyperframes.cmd preview hyperframes/projects/<slug>
```
Opens HyperFrames local browser preview for HTML/CSS/JS motion compositions (on Windows PowerShell use `hyperframes.cmd`).

For automated visual inspection inside Antigravity, launch the preview server as a daemon (`IsDaemon: true`) using `--no-open` (and `--foreground --no-open` for HyperFrames on Windows so the process stays attached to the daemon task) and inspect via the `browser` subagent or capture frames with `/video-qa`.
