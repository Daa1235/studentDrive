const http = require('http')
const mongo = require('./mongo')

const PORT = 3000

async function main() {
	await mongo.connect()
	http.createServer(serve).listen(PORT)
	console.log(`Server running on port ${PORT}`)
}

async function serve(message, response) {
	// Lets the client (Live Server or Electron) call this server from another origin
	response.setHeader('Access-Control-Allow-Origin', '*')

	try {
		let url = new URL(message.url, 'http://localhost')
		// '/api/degrees/ldm/courses' -> ['api', 'degrees', 'ldm', 'courses']
		let [api, collection, id, child] = url.pathname.split('/').filter(part => part !== '').map(decodeURIComponent)

		let data = api === 'api' && await getData(collection, id, child, url.searchParams)
		if (data)
			sendJson(response, 200, data)
		else
			sendJson(response, 404, { error: 'Not found' })
	} catch (error) {
		console.error(error)
		sendJson(response, 500, { error: 'Server error' })
	}
}

// Returns the data for one route, or null when the route (or the item) does not exist
async function getData(collection, id, child, query) {
	if (collection === 'degrees' && !id) return await mongo.getDegrees()
	if (collection === 'degrees' && !child) return await mongo.getDegree(id)
	if (collection === 'degrees' && child === 'courses') return await mongo.getCoursesOfDegree(id)
	if (collection === 'courses' && !child) return await mongo.getCourse(id)
	if (collection === 'courses' && child === 'contents') return await mongo.getContentsOfCourse(id, query.get('category'))
	if (collection === 'contents' && !child) return await mongo.getContent(id)

	return null
}

function sendJson(response, status, data) {
	response.writeHead(status, { 'Content-Type': 'application/json' })
	response.end(JSON.stringify(data))
}

main()