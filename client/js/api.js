import { categories } from './mock-data.js'
const server = 'http://localhost:3000' //local:http://localhost:3000 VM:http://10.17.0.241:3000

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
	return JSON.parse(localStorage.getItem('user'))
}

export async function getCategories() {
	return categories
}

export async function getCategory(categoryId) {
	for (const category of categories) {
		if (category.id === categoryId) {
			return category
		}
	}
}

export async function getDegrees() {
	let user = await getUser()
	if (!user) {
		return []
	}

	return await fetchJson(`/api/degrees?user=${encodeURIComponent(user.email)}`)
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
		for (const item of years) {
			if (item.number === course.year) {
				year = item
			}
		}
		if (year === null) {
			year = {
				number: course.year,
				semesters: []
			}
			years.push(year)
		}

		let semester = null
		for (const item of year.semesters) {
			if (item.number === course.semester) {
				semester = item
			}
		}
		if (semester === null) {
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
	for (const year of years) {
		year.semesters.sort((a, b) => {
			return a.number - b.number
		})
	}
	return years
}

export async function getContentsOfCourse(courseId, categoryId = null) {
	let path = `/api/courses/${encodeURIComponent(courseId)}/contents`

	if (categoryId !== null) {
		path += `?category=${encodeURIComponent(categoryId)}`
	}

	return await fetchJson(path)
}

export async function getContent(contentId) {
	let content = `/api/contents/${encodeURIComponent(contentId)}`
	return await fetchJson(content)
}


export async function getContentVotes(contentId) {
let user = await getUser()
let path = `/api/contents/${encodeURIComponent(contentId)}/votes`

if (user){
path += `?user=${encodeURIComponent(user.email)}`/* go get the votes of the content and if there is a user width iniciate session, than it will send email width the response of the vote*/
}
return await fetchJson(path)

}


async function postJson(path, body) {
	let response = await fetch(`${server}${path}`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json'
		},
		body: JSON.stringify(body)
	})
	let data = await response.json()
	if (!response.ok) {
		throw new Error(data.error)
	}
	return data
}

export async function login(email, password) {
	let info = {
		email: email,
		password: password
	}
	let user = await postJson('/api/login', info)
	localStorage.setItem('user', JSON.stringify(user))
}

export async function register(name, email, password) {
	let info = {
		name: name,
		email: email,
		password: password
	}
	let user = await postJson('/api/register', info)
	localStorage.setItem('user', JSON.stringify(user))
}

export async function setContentVote(contentId, value) {
    let user = await getUser()

    if (!user)
        throw new Error('You need to be logged in to vote')

    return await postJson(
        `/api/contents/${encodeURIComponent(contentId)}/vote`,/*send to the server the vote infor(document,emaio, value)  */
        { email: user.email, value }
    )
}


export async function getContentComments(contentId) {
	return await fetchJson(`/api/contents/${encodeURIComponent(contentId)}/comments`)
}

export async function addContentComment(contentId, text) {
	let user = await getUser()
	if (!user)
		throw new Error('You need to be logged in to comment')

	return await postJson(
		`/api/contents/${encodeURIComponent(contentId)}/comments`,
		{ email: user.email, text }
	)
}


export function logout() {
	localStorage.removeItem('user')
}

export async function getInvites() {
	let user = await getUser()
	return await fetchJson(`/api/invites?user=${encodeURIComponent(user.email)}`)
}

export async function sendInvite(degreeId, to) {
	let user = await getUser()
	await postJson('/api/invites', {
		degreeId,
		from: user.email,
		to
	})
}

export async function answerInvite(inviteId, action) {
	let user = await getUser()
	await postJson(`/api/invites/${encodeURIComponent(inviteId)}/${action}`, {
		email: user.email
	})
}

export async function addCourse(degreeId, fields) {
	let user = await getUser()
	return await postJson('/api/courses', {
		degreeId: degreeId,
		from: user.email,
		name: fields.name,
		year: fields.year,
		semester: fields.semester,
		ects: fields.ects,
		required: fields.required
	})
}

export async function addDegree(fields) {
	let user = await getUser()

	return await postJson('/api/degrees', {
		from: user.email,
		name: fields.name,
		short: fields.short,
		level: fields.level,
		years: fields.years,
		ects: fields.ects
	})
}