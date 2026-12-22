const { MongoClient } = require('mongodb')

const databaseUrl = 'mongodb://localhost:27017' //local:27017 VM:1234
const databaseName = 'studentdrive'

const client = new MongoClient(databaseUrl)
let database = null

const hideMongoId = { projection: { _id: 0 } }

async function connect() {
	await client.connect()
	database = client.db(databaseName)

	await database.collection('invites').createIndex({ degreeId: 1, to: 1 }, { unique: true })
}

async function getDegrees(email) {
	if (!email)
		return []

	return await database.collection('degrees').find({ members: email }, { projection: { _id: 0, members: 0 } }).toArray()
}

async function getDegree(degreeId) {
	return await database.collection('degrees').findOne({ id: degreeId }, hideMongoId)
}

async function getCoursesOfDegree(degreeId) {
	return await database.collection('courses').find({ degreeId: degreeId }, hideMongoId).toArray()
}

async function getCourse(courseId) {
	return await database.collection('courses').findOne({ id: courseId }, hideMongoId)
}

async function getContentsOfCourse(courseId, categoryId) {
	let filter = { courseId: courseId }
	if (categoryId)
		filter.categoryId = categoryId

	return await database.collection('contents').find(filter, hideMongoId).sort({ uploadedAt: -1 }).toArray()
}

async function getContent(contentId) {
	return await database.collection('contents').findOne({ id: contentId }, hideMongoId)
}

async function getContentVotes(contentId, user) {
	const votes = await database.collection('votes').find({ contentId }, hideMongoId).toArray()

	let likes = 0
	let dislikes = 0
	let viewerVote = 0

	for (const vote of votes) {
		if (vote.value === 1)
			likes += 1
		else if (vote.value === -1)
			dislikes += 1

		if (user && vote.user === user)
			viewerVote = vote.value
	}

	return { likes, dislikes, viewerVote }
}

async function setContentVote(contentId, user, value) {
	let existing = await database.collection('votes').findOne({ contentId, user })

	if ((value === 0) || (existing && existing.value === value)) {
		await database.collection('votes').deleteOne({ contentId, user })
		return
	}

	await database.collection('votes').updateOne(
		{ contentId, user },
		{ $set: { contentId, user, value, updatedAt: new Date() } },
		{ upsert: true }
	)
}

async function getContentComments(contentId) {
	return await database.collection('comments').find({ contentId }, { projection: { _id: 0, user: 0 } }).sort({ createdAt: 1 }).toArray()
}

async function addContentComment(contentId, user, text) {
	let comment = {
		contentId,
		user: user.email,
		author: user.name,
		text,
		createdAt: new Date()
	}
	await database.collection('comments').insertOne({ ...comment })
	return { contentId, author: user.name, text, createdAt: comment.createdAt }
}


async function findUser(email) {
	return await database.collection('users').findOne({ email: email }, hideMongoId)
}

async function addUser(user) {
	await database.collection('users').insertOne({ ...user })
}

async function getInvitesOf(email) {
	return await database.collection('invites').find({ to: email }, hideMongoId).toArray()
}

async function getInvite(inviteId) {
	return await database.collection('invites').findOne({ id: inviteId }, hideMongoId)
}

async function findInvite(degreeId, email) {
	return await database.collection('invites').findOne({ degreeId: degreeId, to: email }, hideMongoId)
}

async function addInvite(invite) {
	await database.collection('invites').insertOne({ ...invite })
}

async function deleteInvite(inviteId) {
	await database.collection('invites').deleteOne({ id: inviteId })
}

async function addMember(degreeId, email) {
	await database.collection('degrees').updateOne({ id: degreeId }, { $addToSet: { members: email } })
}

async function addCourse(course) {
	await database.collection('courses').insertOne({ ...course })
}

async function addDegree(degree) {
	await database.collection('degrees').insertOne({ ...degree })
}

async function addContent(content) {
	await database.collection('contents').insertOne({ ...content })
}

module.exports = {
	connect,
	getDegrees,
	getDegree,
	getCoursesOfDegree,
	getCourse,
	getContentsOfCourse,
	getContent,
	findUser,
	addUser,
	getInvitesOf,
	getInvite,
	findInvite,
	addInvite,
	deleteInvite,
	addMember,
	addCourse,
	addDegree,
	getContentVotes,
	setContentVote,
	getContentComments,
	addContentComment,
	addContent
}
