// Talks to the server. Degrees, courses and contents come from MongoDB.
// User and categories are still fixed in mock-data.js for now.

import { categories } from './mock-data.js'

// Change this one line when the server moves to the department's VM
const SERVER = 'http://localhost:3000'

// Returns the parsed JSON, or null when the server says 404
async function fetchJson(path) {
	let response = await fetch(`${SERVER}${path}`)

	if (response.status === 404)
		return null
	else if (!response.ok)
		throw new Error(`Server error ${response.status} on ${path}`)

	return await response.json()
}

//The logged in user is kept in localStorage (null if no one is logged in)
export async function getUser() {
	return JSON.parse(localStorage.getItem('user'))
}

export async function getCategories() {
	return categories
}

export async function getCategory(categoryId) {
	return categories.find(category => category.id === categoryId)
}

export async function getDegrees() {
	return await fetchJson('/api/degrees')
}

export async function getDegree(degreeId) {
	return await fetchJson(`/api/degrees/${encodeURIComponent(degreeId)}`)
}

export async function getCourse(courseId) {
	return await fetchJson(`/api/courses/${encodeURIComponent(courseId)}`)
}

export async function getCoursesOfDegree(degreeId) {
	return await fetchJson(`/api/degrees/${encodeURIComponent(degreeId)}/courses`)
}

// Groups the courses of a degree as years > semesters > courses
export async function getStructureOfDegree(degreeId) {
	let degreeCourses = await getCoursesOfDegree(degreeId)
	let years = []

	for (const course of degreeCourses) {
		let year = years.find(item => item.number === course.year)
		if (!year) {
			year = { number: course.year, semesters: [] }
			years.push(year)
		}

		let semester = year.semesters.find(item => item.number === course.semester)
		if (!semester) {
			semester = { number: course.semester, courses: [] }
			year.semesters.push(semester)
		}

		semester.courses.push(course)
	}

	// The database does not guarantee order, so sort here
	years.sort((a, b) => a.number - b.number)
	for (const year of years)
		year.semesters.sort((a, b) => a.number - b.number)

	return years
}

// Newest first (the server sorts). Without categoryId returns every category.
export async function getContentsOfCourse(courseId, categoryId = null) {
	let path = `/api/courses/${encodeURIComponent(courseId)}/contents`

	if (categoryId !== null)
		path += `?category=${encodeURIComponent(categoryId)}`

	return await fetchJson(path)
}

export async function getContent(contentId) {
	return await fetchJson(`/api/contents/${encodeURIComponent(contentId)}`)
}

async function postJson(path, body){
let response = await fetch(`${SERVER}${path}`, {
	method: 'POST',
	headers: { 'Content-Type': 'application/json' },
	body: JSON.stringify(body)
})
let data = await response.json()
if(!response.ok)
	throw new Error(data.error)
return data
}
// Registers a new user and logs them in
export async function login(email, password) {
	let user = await postJson('/api/login', { email, password })
	localStorage.setItem('user', JSON.stringify(user))
}

//registers a new register
export async function register(name, email, password) {
	let user = await postJson('/api/register', { name, email, password })
	localStorage.setItem('user', JSON.stringify(user))
}

export function logout(){
	localStorage.removeItem('user')
}