import { getUser, getDegrees, getStructureOfDegree } from './api.js'
import { escapeHtml } from './utils.js'

// The courses of the degree that is currently open
async function renderDegreeTree(degree, state) {
	let years = await getStructureOfDegree(degree.id)
	let tree = ''

	for (const year of years) {
		let semesters = ''

		for (const semester of year.semesters) {
			let courses = ''

			for (const course of semester.courses) {
				let isActive = course.id === state.courseId

				courses += `
					<button class="sidebar-course${isActive ? ' is-active' : ''}" type="button"
						data-action="open-course" data-course-id="${escapeHtml(course.id)}"
						${isActive ? 'aria-current="page"' : ''} title="${escapeHtml(course.name)}">
						${escapeHtml(course.name)}
					</button>`
			}

			semesters += `
				<div class="sidebar-semester">
					<span class="sidebar-label">Semester ${semester.number}</span>
					${courses}
				</div>`
		}

		tree += `
			<div class="sidebar-year">
				<span class="sidebar-label">Year ${year.number}</span>
				${semesters}
			</div>`
	}

	return `<div class="sidebar-tree">${tree}</div>`
}

export async function renderSidebar(state) {
	let user = await getUser()
	let degrees = await getDegrees()
	let items = ''

	for (const degree of degrees) {
		let isOpen = degree.id === state.degreeId
		let tree = ''

		if (isOpen)
			tree = await renderDegreeTree(degree, state)

		items += `
			<div class="sidebar-degree">
				<button class="sidebar-degree-button${isOpen ? ' is-open' : ''}" type="button"
					data-action="open-degree" data-degree-id="${escapeHtml(degree.id)}"
					aria-expanded="${isOpen}">
					<span class="chevron" aria-hidden="true">&rsaquo;</span>${escapeHtml(degree.short)}
				</button>
				${tree}
			</div>`
	}

	// "Add a degree" is cosmetic for now: no data-action
	return `
		<button class="logo" type="button" data-action="go-home">studentDrive</button>
		<nav class="sidebar-nav">
			<p class="sidebar-school">${escapeHtml(user?.school ?? 'Universidade de Coimbra')}</p>
			${items}
		</nav>
		<button class="button button--wide" type="button">Add a degree</button>`
}