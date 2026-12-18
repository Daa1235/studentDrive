import { user, categories } from './mock-data.js'
const server = 'http://localhost:3000'

async function fetchJson(path) {
	let response = await fetch(`${server}${path}`)

	if (response.status === 404) {
		return null
	} else if (!response.ok) {
		throw new Error(`Server error ${response.status} on ${path}`)
	} else {
		return await response.json()
	}
}

export async function getUser() {
	return user
}

export async function getCategories() {
	return categories
}

export async function getCategory(categoryId) {
	for(const category of categories){
		if(category.id===categoryId){
			return category
		}
	}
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

export async function getStructureOfDegree(degreeId) {
	let degreeCourses = await getCoursesOfDegree(degreeId)
	let years = []

	for (const course of degreeCourses) {
		let year = null
		for(const item of years){
			if(item.number===course.year){
				year=item
			}
		}
		if (year===null) {
			year = {
				number: course.year,
				semesters: []
			}
			years.push(year)
		}

		let semester = null
		for(const item of year.semesters){
			if(item.number===course.semester){
				semester=item
			}
		}
		if (semester===null) {
			semester = {
				number: course.semester,
				courses: []
			}
			year.semesters.push(semester)
		}

		semester.courses.push(course)
	}

	years.sort((a, b) => {
		return a.number - b.number
	})
	for (const year of years){
		year.semesters.sort((a, b) => {
			return a.number - b.number
		})
	}
	return years
}

export async function getContentsOfCourse(courseId, categoryId = null) {
	let path = `/api/courses/${encodeURIComponent(courseId)}/contents`

	if (categoryId !== null){
		path += `?category=${encodeURIComponent(categoryId)}`
	}

	return await fetchJson(path)
}

export async function getContent(contentId) {
	let path = (`/api/contents/${encodeURIComponent(contentId)}`)
	return await fetchJson(path)
}