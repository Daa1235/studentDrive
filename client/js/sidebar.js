import { getUser, getDegrees, getStructureOfDegree } from './api.js'
import { escapeHtml } from './utils.js'

async function renderDegreeTree(degree, state) {
	let years = await getStructureOfDegree(degree.id)
	let tree = ''

	for (const year of years) {
		let semesters = ''

		for (const semester of year.semesters) {
			let courses = ''

			for (const course of semester.courses) {
				let activeCourse = ''
				if (course.id === state.courseId) {
					activeCourse = ' is-active'
				}

				courses += `
					<button class="sidebar-course${activeCourse}" type="button"
						data-action="open-course" data-course-id="${escapeHtml(course.id)}"
						title="${escapeHtml(course.name)}">
						${escapeHtml(course.name)}
					</button>
				`
			}

			semesters += `
				<div class="sidebar-semester">
					<span class="sidebar-label">Semester ${semester.number}</span>
					${courses}
				</div>
			`
		}

		tree += `
			<div class="sidebar-year">
				<span class="sidebar-label">Year ${year.number}</span>
				${semesters}
			</div>
		`
	}

	return `<div class="sidebar-tree">${tree}</div>`
}

export async function renderSidebar(state) {
	let user = await getUser()
	let degrees = await getDegrees()
	let items = ''

	for (const degree of degrees) {
		let tree = ''
		let openDegree = ''

		if (degree.id === state.expandedDegreeId) {
			tree = await renderDegreeTree(degree, state)
			openDegree = ' is-open'
		}

		items += `
			<div class="sidebar-degree">
				<button class="sidebar-degree-button${openDegree}" type="button"
					data-action="toggle-degree" data-degree-id="${escapeHtml(degree.id)}"">
					<span class="chevron">&rsaquo;</span>${escapeHtml(degree.short)}
				</button>
				${tree}
			</div>
		`
	}

	return `
		<button class="logo" type="button" data-action="go-home">studentDrive</button>
		<nav class="sidebar-nav">
			<p class="sidebar-school">${escapeHtml(user?.school ?? 'Universidade de Coimbra')}</p>
			${items}
		</nav>
		<button class="button button--wide" type="button" data-action="open-create-degree">Create a degree</button>
	`
}