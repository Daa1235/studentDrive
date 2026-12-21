const http = require('http')
const crypto = require('crypto')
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
	response.setHeader('Access-Control-Allow-Headers', 'Content-Type')

	// Before a POST the browser asks "can I?" with OPTIONS: just say yes
	if (message.method === 'OPTIONS') {
		response.end()
		return
	}

	try {
		let url = new URL(message.url, 'http://localhost')
		// '/api/degrees/ldm/courses' -> ['api', 'degrees', 'ldm', 'courses']
		let [api, collection, id, child] = url.pathname.split('/').filter(part => part !== '').map(decodeURIComponent)

		if (message.method === 'POST') {
			let body = await readBody(message)
			let result = await handlePost(collection, id, child, body)
			sendJson(response, result.status, result.data)
			return
		}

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
	if (collection === 'degrees' && !id) return await mongo.getDegrees(query.get('user'))
	if (collection === 'invites') return await mongo.getInvitesOf(query.get('user'))
	if (collection === 'degrees' && !child) return await mongo.getDegree(id)
	if (collection === 'degrees' && child === 'courses') return await mongo.getCoursesOfDegree(id)
	if (collection === 'courses' && !child) return await mongo.getCourse(id)
	if (collection === 'courses' && child === 'contents') return await mongo.getContentsOfCourse(id, query.get('category'))
	if (collection === 'contents' && !child) return await mongo.getContent(id)

		if(collection === 'contents' && child === 'votes') /* this codition is only true when we ask votes of the content votes */
			return await mongo.getContentVotes(id, query.get('user'))/*only true when we ask votes about content*/

		if (collection === 'contents' && child === 'comments')
	return await mongo.getContentComments(id)

	return null
}

// ---------- Posts ----------

async function handlePost(collection, id, child, body) {
	if (collection === 'contents' && child === 'comments')
	return await handleContentComment(id, body)
	if (collection === 'contents' && child === 'vote')/*execute a condition only when it is ask */
		return await handleContentVote(id, body)/*call the function to validate the vote */
	if (collection === 'invites')
		return await handleInvite(id, child, body)
	if (collection === 'courses')
		return await handleCourse(body)
	if (collection === 'degrees')
		return await handleDegree(body)
	return await handleAccount(collection, body)

}

//handel votes
async function handleContentVote(contentId, body) {
if(!await mongo.getContent(contentId))
	return { status: 404, data: { error: 'Content not found' } }

if (!body.email || !await mongo.findUser(body.email))
	return { status: 403, data: { error: 'You need an account to vote' } }

let value = Number(body.value)
if (![1, -1, 0].includes(value))
	return { status: 400, data: { error: 'Invalid vote value' } }

await mongo.setContentVote(contentId, body.email, value)

return {
	status: 200,
	data: await mongo.getContentVotes(contentId, body.email)
}
}

async function handleContentComment(contentId, body) {/*this function get the user to data base for the comment */
	if (!await mongo.getContent(contentId))
		return { status: 404, data: { error: 'Content not found' } }

	let user = body.email ? await mongo.findUser(body.email) : null
	if (!user)
		return { status: 403, data: { error: 'You need an account to comment' } }

	let text = String(body.text || '').trim()
	if (!text || text.length > 1000)
		return { status: 400, data: { error: 'Invalid comment' } }

	return { status: 201, data: await mongo.addContentComment(contentId, user, text) }
}







// POST /api/courses
async function handleCourse(body) {
	let { degreeId, from, name, year, semester, ects, required } = body
	let degree = await mongo.getDegree(degreeId)

	if (!degree || !degree.members.includes(from))
		return { status: 403, data: { error: 'You are not a member of this degree' } }
	if (!name || !name.trim())
		return { status: 400, data: { error: 'The course needs a name' } }
	if (!(year >= 1 && year <= degree.years))
		return { status: 400, data: { error: `Year must be between 1 and ${degree.years}` } }
	if (semester !== 1 && semester !== 2)
		return { status: 400, data: { error: 'Semester must be 1 or 2' } }
	if (!(ects > 0))
		return { status: 400, data: { error: 'ECTS must be a positive number' } }

	let course = { id: crypto.randomUUID(), degreeId, year, semester, ects, required: Boolean(required), name: name.trim() }
	await mongo.addCourse(course)
	return { status: 200, data: course }
}

// POST /api/degrees
async function handleDegree(body) {
	let { from, name, short, level, years, ects } = body

	if (!await mongo.findUser(from))
		return { status: 403, data: { error: 'You need an account to create a degree' } }
	if (!name || !name.trim() || !short || !short.trim())
		return { status: 400, data: { error: 'The degree needs a name and a short name' } }
	if (!['Bachelor', 'Master', 'Doctorate'].includes(level))
		return { status: 400, data: { error: 'Invalid degree type' } }
	if (!(years >= 1 && years <= 6))
		return { status: 400, data: { error: 'Years must be between 1 and 6' } }
	if (!(ects > 0))
		return { status: 400, data: { error: 'ECTS must be a positive number' } }

	let degree = { id: crypto.randomUUID(), short: short.trim().toUpperCase(), level, name: name.trim(), years, ects, members: [from] }
	await mongo.addDegree(degree)
	return { status: 200, data: degree }
}

// ---------- Accounts ----------

// /api/register and /api/login
async function handleAccount(action, body) {
	let user = await mongo.findUser(body.email)
	let password = hash(body.password)

	if (action === 'register') {
		if (user)
			return { status: 409, data: { error: 'That email is already registered' } }

		let newUser = { name: body.name, email: body.email, school: 'University of Coimbra', password: password }
		await mongo.addUser(newUser)
		return { status: 200, data: publicUser(newUser) }
	}

	if (action === 'login') {
		if (!user || user.password !== password)
			return { status: 401, data: { error: 'Wrong email or password' } }

		return { status: 200, data: publicUser(user) }
	}

	return { status: 404, data: { error: 'Not found' } }
}

// Never save the real password, only a "scrambled" version of it
function hash(password) {
	return crypto.createHash('sha256').update(password).digest('hex')
}

// What the client gets: everything except the password
function publicUser(user) {
	return { name: user.name, email: user.email, school: user.school }
}

// Node gives the request body in pieces: join them and turn them into an object
async function readBody(message) {
	let text = ''
	for await (const chunk of message)
		text += chunk
	return JSON.parse(text)
}

// ---------- Invites ----------

// POST /api/invites (send) and POST /api/invites/:id/accept or /reject
async function handleInvite(inviteId, action, body) {
	if (!inviteId) {
		let { degreeId, from, to } = body
		let degree = await mongo.getDegree(degreeId)

		if (!degree || !degree.members.includes(from))
			return { status: 403, data: { error: 'You are not a member of this degree' } }
		if (!await mongo.findUser(to))
			return { status: 404, data: { error: 'No account with that email' } }
		if (degree.members.includes(to))
			return { status: 409, data: { error: 'That person is already a member' } }
		if (await mongo.findInvite(degreeId, to))
			return { status: 409, data: { error: 'That person was already invited' } }

		await mongo.addInvite({ id: crypto.randomUUID(), degreeId, from, to })
		return { status: 200, data: { ok: true } }
	}

	let invite = await mongo.getInvite(inviteId)
	if (!invite)
		return { status: 404, data: { error: 'Invite not found' } }
	if (invite.to !== body.email)
		return { status: 403, data: { error: 'This invite is not yours' } }

	if (action === 'accept')
		await mongo.addMember(invite.degreeId, invite.to)

	await mongo.deleteInvite(inviteId)
	return { status: 200, data: { ok: true } }
}

// ---------- Helpers ----------

function sendJson(response, status, data) {
	response.writeHead(status, { 'Content-Type': 'application/json' })
	response.end(JSON.stringify(data))
}

main()
