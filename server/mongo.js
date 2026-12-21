const { MongoClient } = require('mongodb')

const URL = 'mongodb://localhost:27017' //local:27017 VM:1234
const DATABASE_NAME = 'studentdrive'

const client = new MongoClient(URL)
let database = null

async function connect() {
	await client.connect()
	database = client.db(DATABASE_NAME)

	await database.collection('votes').createIndex(/*acess the votes colection(creat by MingoDB) */
		{contentId:1, user:1},/*ascemdet order, something that identify the user*/
		{unique:true}/*only one vote per person*/
	)
}

// { _id: 0 } hides MongoDB's internal id, so the client only sees our own "id" field
async function getDegrees(email) {
	if (!email)
		return []

	return await database.collection('degrees').find({ members: email }, { projection: { _id: 0 } }).toArray()
}

async function getDegree(degreeId) {
	return await database.collection('degrees').findOne({ id: degreeId }, { projection: { _id: 0 } })
}

async function getCoursesOfDegree(degreeId) {
	return await database.collection('courses').find({ degreeId: degreeId }, { projection: { _id: 0 } }).toArray()
}

async function getCourse(courseId) {
	return await database.collection('courses').findOne({ id: courseId }, { projection: { _id: 0 } })
}

async function getContentsOfCourse(courseId, categoryId) {
	let filter = { courseId: courseId }
	if (categoryId) {
		filter.categoryId = categoryId
	}

	return await database.collection('contents')
		.find(filter, { projection: { _id: 0 } })
		.sort({ uploadedAt: -1 })
		.toArray()
}

async function getContent(contentId) {
	return await database.collection('contents').findOne({ id: contentId }, { projection: { _id: 0 } })
}

async function getContentVotes(contentId, user) {
	let votes = await database.collection('votes').find({ contentId }, { projection: { _id: 0 } }).toArray()
	let viewer = user ? votes.find(vote => vote.user === user) : null

	return {
		likes: votes.filter(vote => vote.value === 1).length,
		dislikes: votes.filter(vote => vote.value === -1).length,
		viewerVote: viewer ? viewer.value : 0
	}
}

async function setContentVote(contentId, user, value) {
	if (value === 0) {
		await database.collection('votes').deleteOne({ contentId, user })
		return
	}

	let existing = await database.collection('votes').findOne({ contentId, user })
	if (existing && existing.value === value) {
		await database.collection('votes').deleteOne({ contentId, user })
		return
	}

	await database.collection('votes').updateOne(
		{ contentId, user },
		{ $set: { contentId, user, value, updatedAt: new Date() } },
		{ upsert: true }
	)
}
/*-------------comments-----------------------------------------*/
async function getContentComments(contentId) {
	return await database.collection('comments')
		.find({ contentId }, { projection: { _id: 0 } })
		.sort({ createdAt: 1 })
		.toArray()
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
	return comment
}


async function findUser(email) {
	return await database.collection('users').findOne({ email: email }, { projection: { _id: 0 } })
}

async function addUser(user) {
	await database.collection('users').insertOne({ ...user })
}

async function getInvitesOf(email) {
	return await database.collection('invites').find({ to: email }, { projection: { _id: 0 } }).toArray()
}

async function getInvite(inviteId) {
	return await database.collection('invites').findOne({ id: inviteId }, { projection: { _id: 0 } })
}

async function findInvite(degreeId, email) {
	return await database.collection('invites').findOne({ degreeId: degreeId, to: email })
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

module.exports = { connect, getDegrees, getDegree, getCoursesOfDegree, getCourse, getContentsOfCourse, getContent, getContentVotes, setContentVote, getContentComments, addContentComment, findUser, addUser, getInvitesOf, getInvite, findInvite, addInvite, deleteInvite, addMember, addCourse, addDegree}