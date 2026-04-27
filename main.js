const { app, BrowserWindow, screen } = require('electron');
const path = require('path');
const { uIOhook } = require('uiohook-napi');

// importer le script utils.js
const { findJoinGameButton, mouseClickTo } = require('./utils');


let win;
let run = true;
let autoJoin = true;

async function createWindow() {

    win = new BrowserWindow({
        width,
        height,
        x: 0,
        y: 0,
        frame: false,
        transparent: true,
        alwaysOnTop: true,
        resizable: false,
        skipTaskbar: true,
        focusable: false,

        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: false,
            nodeIntegration: true
        }
    });

    win.setAlwaysOnTop(true, 'screen-saver');

    // ✅ setBounds AVANT affichage
    win.setBounds({ x: 0, y: 0, width, height });

    win.loadFile('index.html');
    win.setMenuBarVisibility(false);

    win.once('ready-to-show', () => {
        win.show();
        win.setIgnoreMouseEvents(true, { forward: true });
    });
}

async function loop() {

    while (run) {

        // ecouter les entrees clavier pour voir su l utilisateur a clicker sur ctrl+alt+f


        if (autoJoin) {
            const pos = await findJoinGameButton();

            win.webContents.send('GameButtonFound', pos);
            if (pos) {
                const centerX = pos.x + pos.width / 2;
                const centerY = pos.y + pos.height / 2
                mouseClickTo(centerX, centerY);
            }

        }

        await new Promise(r => setTimeout(r, 200)); // ⚡ pas 10 sec !
    }
}

app.whenReady().then(() => {

    const size = screen.getPrimaryDisplay().bounds;
    width = size.width;
    height = size.height;

    createWindow();
    loop();
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
        run = false;
    }
});

let ctrl = false;
let alt = false;

uIOhook.on('keydown', (e) => {
    if (e.keycode === 29) ctrl = true;   // Ctrl
    if (e.keycode === 56) alt = true;    // Alt

    // F key
    if (e.keycode === 33 && ctrl && alt) {
        console.log('CTRL + ALT + F détecté !');

        autoJoin = !autoJoin;
        win.webContents.send('AutoJoinChanged', autoJoin);
    }
});

uIOhook.on('keyup', (e) => {
    if (e.keycode === 29) ctrl = false;
    if (e.keycode === 56) alt = false;
});

uIOhook.start();