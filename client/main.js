const { app, BrowserWindow } = require('electron')
const path = require('path')

async function main() {
	await app.whenReady()

	let window = new BrowserWindow({
		width: 1200,
		height: 800,
		minWidth: 530,
		minHeight: 650
	})

	window.maximize()
	window.on('closed', () => app.quit())
	window.loadFile(path.join(__dirname, 'index.html'))
}

main()