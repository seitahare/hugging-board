
const { app, BrowserWindow, dialog } = require("electron");
const { spawn } = require("node:child_process");
const path = require("node:path");
const os = require("node:os");

const PORT = 8767;
const URL = `http://127.0.0.1:${PORT}`;

const SERVER = path.join(
    os.homedir(),
    "Documents",
    "msgboard",
    ".venv",
    "bin",
    "msgboard"
);

const DATA = path.join(
    os.homedir(), "msgboard-dev-data"
);

let server;
let win;

function startServer() {
    return new Promise((resolve, reject) => {
        server = spawn(SERVER, [
            "serve",
            "--data-dir", DATA,
            "--port", String(PORT)
        ]);

        let logs = "";

        const timeout = setTimeout(() => {
            reject(new Error("Server startup timed out"));
        }, 15000);

        server.stdout.pipe(process.stdout);

        server.stderr.on("data", (data) => {
            process.stderr.write(data);
            logs = (logs + data.toString()).slice(-4096);

            if (logs.includes(`Uvicorn running on ${URL}`)) {
                clearTimeout(timeout);
                resolve();
            }
        });

        server.once("error", (error) => {
            clearTimeout(timeout);
            reject(error);
        });

        server.once("exit", (code) => {
            clearTimeout(timeout);
            reject(new Error(`Server exited: ${code}`));
        });
    });
}

async function createWindow() {
    await startServer();

    win = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 800,
        minHeight: 600,
        title: "Hugging Board",
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: true
        }
    });

    win.webContents.setWindowOpenHandler(() => ({
        action: "deny"
    }));

    win.webContents.on("will-navigate", (event, target) => {
        if (new globalThis.URL(target).origin !== URL) {
            event.preventDefault();
        }
    });

    await win.loadURL(URL);
}

app.whenReady().then(createWindow).catch((error) => {
    dialog.showErrorBox("Startup error", error.message);
    app.quit();
});

app.on("window-all-closed", () => {
    app.quit();
});

app.on("before-quit", () => {
    if (server) {
        server.kill("SIGTERM");
    }
});

