const { MongoClient } = require('mongodb')

const URL = 'mongodb://localhost:27017' //local:27017 VM:1234
const DATABASE_NAME = 'studentdrive'

const client = new MongoClient(URL)
let database = null

async function connect() {
	await client.connect()
	database = client.db(DATABASE_NAME)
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

module.exports = { connect, getDegrees, getDegree, getCoursesOfDegree, getCourse, getContentsOfCourse, getContent, findUser, addUser, getInvitesOf, getInvite, findInvite, addInvite, deleteInvite, addMember, addCourse, addDegree}