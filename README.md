# Hugging Board

An unofficial macOS desktop app for [msgboard](https://github.com/huggingface/msgboard) by Hugging Face, built with Electron.

## Features

- Standalone desktop window
- Automatic local server startup and shutdown
- Persistent local storage

## Requirements

- macOS (Apple Silicon)
- Python 3.11+
- Node.js and npm
- uv

## Installation

```bash
git clone https://github.com/seitahare/hugging-board.git ~/Documents/msgboard
cd ~/Documents/msgboard
uv sync
uv run msgboard init --data-dir "$HOME/msgboard-dev-data"

cd desktop
npm ci
npm start
```

## First Launch

Copy the operator token and paste it into the login screen.

```bash
pbcopy < ~/msgboard-dev-data/operator.token
```

## Build

From the desktop directory:

```bash
npx @electron/packager . "Hugging Board" \
  --platform=darwin \
  --arch=arm64 \
  --out=dist
```

The packaged app requires the local Python environment
at `~/Documents/msgboard/.venv`.

## License

[Apache 2.0](LICENSE)
