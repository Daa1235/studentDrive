const { MongoClient } = require('mongodb')
const crypto = require('crypto')

const databaseUrl = 'mongodb://localhost:27017' //local:27017 VM:1234
const databaseName = 'studentdrive'

function hash(password) {
	return crypto.createHash('sha256').update(password).digest('hex')
}

const users = [
	{ name: 'test1', email: 'test1@test.test', school: 'University of Coimbra', password: hash('test1') },
	{ name: 'test2', email: 'test2@test.test', school: 'University of Coimbra', password: hash('test2') }
]

const degrees = [
	{ id: 'ldm', short: 'LDM', level: 'Bachelor', name: 'Bachelor in Design and Multimedia', years: 3, ects: 180, members: ['test1@test.test'] },
	{ id: 'mdm', short: 'MDM', level: 'Master', name: 'Master in Design and Multimedia', years: 2, ects: 120, members: ['test2@test.test'] },
]

const courses = [
	{ id: 'desenho-representacao', degreeId: 'ldm', year: 1, semester: 1, ects: 6, required: true, name: 'Desenho e Representação' },
	{ id: 'fundamentos-matematicos', degreeId: 'ldm', year: 1, semester: 1, ects: 6, required: true, name: 'Fundamentos Matemáticos' },
	{ id: 'introducao-programacao', degreeId: 'ldm', year: 1, semester: 1, ects: 12, required: true, name: 'Introdução à Programação e Resolução de Problemas' },
	{ id: 'tipografia', degreeId: 'ldm', year: 1, semester: 1, ects: 6, required: true, name: 'Tipografia' },
	{ id: 'desenho-composicao', degreeId: 'ldm', year: 1, semester: 2, ects: 6, required: true, name: 'Desenho e Composição' },
	{ id: 'historia-design', degreeId: 'ldm', year: 1, semester: 2, ects: 6, required: true, name: 'História do Design' },
	{ id: 'programacao-multimedia', degreeId: 'ldm', year: 1, semester: 2, ects: 12, required: true, name: 'Programação Multimédia' },
	{ id: 'teoria-design-comunicacao', degreeId: 'ldm', year: 1, semester: 2, ects: 6, required: true, name: 'Teoria do Design e Comunicação' }
]

const contents = [
	{ id: 'content-1', courseId: 'introducao-programacao', categoryId: 'exams', kind: 'solution', title: '2023 Exam solutions', author: 'Duarte B.', uploadedAt: '2026-10-28', description: 'Step-by-step solutions for the 2023 exam.' },
	{ id: 'content-2', courseId: 'introducao-programacao', categoryId: 'exams', kind: 'solution', title: 'Exam23 solutions', author: 'Duarte B.', uploadedAt: '2026-12-11', description: 'Alternative solutions for the 2023 exam.' },
	{ id: 'content-3', courseId: 'introducao-programacao', categoryId: 'exams', kind: 'exam', title: 'Exam 2023', author: 'Duarte B.', uploadedAt: '2026-11-18', description: 'Full exam paper from 2023.' },
	{ id: 'content-4', courseId: 'introducao-programacao', categoryId: 'summaries', kind: 'summary', title: 'Content Resume', author: 'Duarte B.', uploadedAt: '2026-12-08', description: 'Summary of the whole semester.' }
]

async function main() {
	let client = new MongoClient(databaseUrl)
	await client.connect()
	let database = client.db(databaseName)

	// Start from zero, so running the script twice doesn't duplicate anything
	await database.dropDatabase()

	await database.collection('users').insertMany(users)
	await database.collection('degrees').insertMany(degrees)
	await database.collection('courses').insertMany(courses)
	await database.collection('contents').insertMany(contents)

	console.log('Demo data inserted')
	await client.close()
}

main()