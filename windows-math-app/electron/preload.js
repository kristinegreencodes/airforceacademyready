// The lessons run as a normal web page with no access to Node or the file system.
// This only tells the page that it is running inside the desktop app.
const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('desktop', { isDesktopApp: true });
