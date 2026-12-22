const http = require('http')
const crypto = require('crypto')
const mongo = require('./mongo')

const PORT = 3000

const categoriesOfKind = {
	exam: 'exams',
	solution: 'exams',
	summary: 'summaries',
	slideshow: 'slideshows'
}

async function main() {
	await mongo.connect()
	http.createServer(serve).listen(PORT)
	console.log(`Server running on port ${PORT}`)
}

async function serve(message, response) {
	response.setHeader('Access-Control-Allow-Origin', '*')
	response.setHeader('Access-Control-Allow-Headers', 'Content-Type')

	if (message.method === 'OPTIONS') {
		response.end()
		return
	}

	try {
		let url = new URL(message.url, 'http://localhost')
		let [api, collection, id, child] = url.pathname.split('/').filter(part => part !== '').map(decodeURIComponent)

		if (message.method === 'POST') {
			let body = await readBody(message)
			if (!body || typeof body !== 'object') {
				sendJson(response, 400, { error: 'Invalid request body' })
				return
			}

			let result = await handlePost(collection, id, child, body)
			sendJson(response, result.status, result.data)
			return
		}

		let data = null
		if (api === 'api')
			data = await getData(collection, id, child, url.searchParams)

		if (data)
			sendJson(response, 200, data)
		else
			sendJson(response, 404, { error: 'Not found' })

	} catch (error) {
		console.error(error)
		sendJson(response, 500, { error: 'Server error' })
	}
}

async function getData(collection, id, child, query) {
	if (collection === 'degrees' && !id)
		return await mongo.getDegrees(query.get('user'))
	if (collection === 'degrees' && !child)
		return await getPublicDegree(id)
	if (collection === 'degrees' && child === 'courses')
		return await mongo.getCoursesOfDegree(id)

	if (collection === 'courses' && !child)
		return await mongo.getCourse(id)
	if (collection === 'courses' && child === 'contents')
		return await mongo.getContentsOfCourse(id, query.get('category'))


	if (collection === 'contents' && !child)
		return await mongo.getContent(id)

	if (collection === 'invites' && !id && !child)
		return await mongo.getInvitesOf(query.get('user'))

	if (collection === 'contents' && child === 'votes')
		return await mongo.getContentVotes(id, query.get('user'))

	if (collection === 'contents' && child === 'comments')
		return await mongo.getContentComments(id)

	return null
}

async function handlePost(collection, id, child, body) {
	if (collection === 'contents' && child === 'comments')
		return await handleContentComment(id, body)

	if (collection === 'contents' && child === 'vote')
		return await handleContentVote(id, body)

	if (collection === 'contents')
		return await handleContent(body)

	if (collection === 'invites')
		return await handleInvite(id, child, body)

	if (collection === 'courses')
		return await handleCourse(body)

	if (collection === 'degrees')
		return await handleDegree(body)

	return await handleAccount(collection, body)

}


async function handleContent(body) {
	let { courseId, from, title, description, kind } = body
	if (!isText(courseId) || !isText(from) || !isText(title) || !isText(kind))
		return { status: 400, data: { error: 'Missing or invalid fields' } }

	if (description !== undefined && typeof description !== 'string')
		return { status: 400, data: { error: 'Invalid description' } }

	let user = await mongo.findUser(from)
	let course = await mongo.getCourse(courseId)
	let degree = course && await mongo.getDegree(course.degreeId)

	if (!user || !degree || !degree.members.includes(from))
		return { status: 403, data: { error: 'You are not a member of this degree' } }

	if (!title || !title.trim())
		return { status: 400, data: { error: 'The file needs a name' } }

	if (!Object.keys(categoriesOfKind).includes(kind))
		return { status: 400, data: { error: 'Invalid type of content' } }


	let content = {
		id: crypto.randomUUID(),
		courseId,
		categoryId: categoriesOfKind[kind],
		kind,
		title: title.trim(),
		author: user.name,
		uploadedAt: new Date().toISOString(),
		description: (description || '').trim()
	}
	await mongo.addContent(content)
	return { status: 200, data: content }
}

async function handleContentVote(contentId, body) {
	if (!isText(contentId) || !isText(body.email))
		return { status: 400, data: { error: 'Missing or invalid fields' } }

	if (!await mongo.getContent(contentId))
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

async function handleContentComment(contentId, body) {
	if (!isText(contentId) || !isText(body.email) || !isText(body.text))
		return { status: 400, data: { error: 'Missing or invalid fields' } }

	let text = body.text.trim()
	if (text.length > 1000)
		return { status: 400, data: { error: 'Invalid comment' } }

	if (!await mongo.getContent(contentId))
		return { status: 404, data: { error: 'Content not found' } }


	let user = await mongo.findUser(body.email)
	if (!user)
		return { status: 403, data: { error: 'You need an account to comment' } }

	return {
		status: 201,
		data: await mongo.addContentComment(contentId, user, text)
	}
}

async function handleCourse(body) {
	let { degreeId, from, name, year, semester, ects, required } = body
	if (!isText(degreeId) || !isText(from) || !isText(name))
		return { status: 400, data: { error: 'Missing or invalid fields' } }

	let degree = await mongo.getDegree(degreeId)

	if (!degree || !degree.members.includes(from))
		return { status: 403, data: { error: 'You are not a member of this degree' } }

	if (!name || !name.trim())
		return { status: 400, data: { error: 'The course needs a name' } }

	if (!Number.isInteger(year) || year < 1 || year > degree.years)
		return { status: 400, data: { error: `Year must be between 1 and ${degree.years}` } }

	if (semester !== 1 && semester !== 2)
		return { status: 400, data: { error: 'Semester must be 1 or 2' } }

	if (!Number.isInteger(ects) || ects <= 0)
		return { status: 400, data: { error: 'ECTS must be a positive number' } }


	let course = {
		id: crypto.randomUUID(),
		degreeId,
		year,
		semester,
		ects,
		required: Boolean(required),
		name: name.trim()
	}

	await mongo.addCourse(course)
	return { status: 200, data: course }
}

async function handleDegree(body) {
	let { from, name, short, level, years, ects } = body
	if (!isText(from) || !isText(name) || !isText(short) || !isText(level))
		return { status: 400, data: { error: 'Missing or invalid fields' } }

	if (!await mongo.findUser(from))
		return { status: 403, data: { error: 'You need an account to create a degree' } }

	if (!name || !name.trim() || !short || !short.trim())
		return { status: 400, data: { error: 'The degree needs a name and a short name' } }

	if (!['Bachelor', 'Master', 'Doctorate'].includes(level))
		return { status: 400, data: { error: 'Invalid degree type' } }

	if (!Number.isInteger(years) || years < 1 || years > 6)
		return { status: 400, data: { error: 'Years must be between 1 and 6' } }

	if (!Number.isInteger(ects) || ects <= 0)
		return { status: 400, data: { error: 'ECTS must be a positive number' } }


	let degree = {
		id: crypto.randomUUID(),
		short: short.trim().toUpperCase(),
		level,
		name: name.trim(),
		years,
		ects,
		members: [from]
	}

	await mongo.addDegree(degree)
	return { status: 200, data: publicDegree(degree) }
}

async function handleAccount(action, body) {
	if (action !== 'register' && action !== 'login')
		return { status: 404, data: { error: 'Not found' } }

	if (!isText(body.email) || !isText(body.password))
		return { status: 400, data: { error: 'Email and password are required' } }

	let email = body.email.trim().toLowerCase()
	let user = await mongo.findUser(email)
	let password = hash(body.password)

	if (action === 'register') {
		if (user)
			return { status: 409, data: { error: 'That email is already registered' } }

		if (!isText(body.name))
			return { status: 400, data: { error: 'Name is required' } }

		let newUser = {
			name: body.name.trim(),
			email: email,
			school: 'University of Coimbra',
			password: password
		}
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

async function handleInvite(inviteId, action, body) {
	if (!inviteId) {
		let { degreeId, from, to } = body
		if (!isText(degreeId) || !isText(from) || !isText(to))
			return { status: 400, data: { error: 'Missing or invalid fields' } }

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

	if (!isText(body.email))
		return { status: 400, data: { error: 'Missing or invalid fields' } }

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

function hash(password) {
	return crypto.createHash('sha256').update(password).digest('hex')
}

function publicUser(user) {
	return { name: user.name, email: user.email, school: user.school }
}

async function readBody(message) {
	let text = ''
	for await (const chunk of message) {
		text += chunk
		if (text.length > 100000)
			return null
	}

	try {
		return JSON.parse(text)
	} catch {
		return null
	}
}

function isText(value) {
	return typeof value === 'string' && value.trim() !== ''
}

async function getPublicDegree(degreeId) {
	let degree = await mongo.getDegree(degreeId)
	return degree && publicDegree(degree)
}

function publicDegree(degree) {
	let { members, ...rest } = degree
	return rest
}

function sendJson(response, status, data) {
	response.writeHead(status, { 'Content-Type': 'application/json' })
	response.end(JSON.stringify(data))
}

main()
