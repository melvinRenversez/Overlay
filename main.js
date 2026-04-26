const { app, BrowserWindow, globalShortcut } = require('electron');

let win;
let autoJoin = false;

app.whenReady().then(() => {

    win = new BrowserWindow({
        width: 800,
        height: 600,
        frame: false,
        transparent: true,
        alwaysOnTop: true,
        resizable: false,
        fullscreen: true,
        skipTaskbar: true,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });

    win.setAlwaysOnTop(true, "screen-saver");
    win.setVisibleOnAllWorkspaces(true);
    win.setIgnoreMouseEvents(true);

    win.loadFile('index.html');

    // 👇 important pour overlay
    win.setIgnoreMouseEvents(true);

    // 🔥 raccourci clavier
    globalShortcut.register("Control+Alt+F", () => {
        autoJoin = !autoJoin;

        win.webContents.send('autoJoin', autoJoin);

        console.log('autoJoin', autoJoin);
    });

});
