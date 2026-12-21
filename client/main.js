const { app, BrowserWindow } = require('electron')
const path = require('path')

function createWindow() {
	let window = new BrowserWindow({
		width: 1200,
		height: 800,
		minWidth: 530,
		minHeight: 650,
	})

	window.maximize()
	window.loadFile(path.join(__dirname, 'index.html'))
}

app.whenReady().then(createWindow)
app.on('window-all-closed', function () {
	app.quit()
})