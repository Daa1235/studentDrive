import {
	getUser,
	getCategories,
	getCategory,
	getDegrees,
	getDegree,
	getCourse,
	getCoursesOfDegree,
	getStructureOfDegree,
	getContentsOfCourse
} from './api.js'
import { escapeHtml, formatOrdinal, formatFileCount, formatTimeAgo, getLatestYear } from './utils.js'

const LATEST_COUNT = 5

// ---------- Small reusable pieces ----------

function renderBackButton() {
	return '<button class="back-button" type="button" data-action="back" aria-label="Go back">&lsaquo;</button>'
}

function renderPageHeader(title, actions = '') {
	return `
		<header class="page-header">
			${renderBackButton()}
			<h1 class="page-title">${escapeHtml(title)}</h1>
			${actions}
		</header>`
}

function renderBadge(kind) {
	return `<span class="badge badge--${escapeHtml(kind)}">${escapeHtml(kind)}</span>`
}

function renderEmptyState(message) {
	return `<p class="empty-state">${escapeHtml(message)}</p>`
}

function renderCourseInfo(course) {
	let requirement = course.required ? 'Required' : 'Optional'
	return `<p class="page-info">${formatOrdinal(course.year)} year · ${formatOrdinal(course.semester)} semester · ${course.ects} ECTS · ${requirement}</p>`
}

function renderContentRow(content) {
	return `
		<button class="content-row" type="button" data-action="open-content" data-content-id="${escapeHtml(content.id)}">
			${renderBadge(content.kind)}
			<span class="content-title">${escapeHtml(content.title)}</span>
			<span class="content-meta">${escapeHtml(content.author)}</span>
			<span class="content-meta">${formatTimeAgo(content.uploadedAt)}</span>
		</button>`
}

function renderContentList(contents) {
	let rows = ''

	for (const content of contents)
		rows += renderContentRow(content)

	return `<div class="content-list">${rows}</div>`
}

// ---------- Header (same on every page) ----------

export async function renderHeader() {
	let user = await getUser()

	let option = user

	? `<button class="header-button" type="button" data-action="logout">Logout</button>`
	: `<button class="header-button" type="button" data-action="login">Login</button>`
	
	return `
	<input class="search-bar" type="search" placeholder="Search" aria-label="Search">
		<div class="account">
			<button class="profile ${user ? 'is-logged-in' : ''}" type="button" data-action="toggle-menu" aria-label="Account"></button>
			<div class="account-menu" hidden>${option}</div>
		</div>
		<span class="user-name">${user ? escapeHtml(user.name) : ''}</span>`
}

// ---------- Views ----------

async function renderHome() {
	let user = await getUser()
	let degrees = await getDegrees()
	let cards = ''

	for (const degree of degrees) {
		let degreeCourses = await getCoursesOfDegree(degree.id)

		cards += `
			<button class="degree-card" type="button" data-action="open-degree" data-degree-id="${escapeHtml(degree.id)}">
				<span class="degree-label">${escapeHtml(degree.level)} · ${degree.years} years · ${degree.ects} ECTS</span>
				<span class="degree-name">${escapeHtml(degree.name)}</span>
				<span class="degree-count">${degreeCourses.length} courses</span>
			</button>`
	}

	

	return `
		<section class="page">
			<p class="eyebrow">${escapeHtml(user?.school ?? 'Universidade de Coimbra')}</p>
			<h1 class="page-title page-title--large">Your degrees:</h1>
			<div class="degree-grid">${cards}</div>
		</section>`
}

// ---------- Login and sign up (shown alone, without sidebar and header) ----------

function renderLogin() {
	return `
		<section class="auth-page">
			<h1 class="page-title">Log in</h1>
			<form class="account-form" data-form="login">
				<input name="email" type="email" placeholder="Email" required>
				<input name="password" type="password" placeholder="Password" required>
				<button class="button" type="submit">Log in</button>
			</form>
			<button class="auth-link" type="button" data-action="open-register">Don't have an account? Sign up</button>
			<button class="auth-link" type="button" data-action="go-home">Back</button>
		</section>`
}

function renderRegister() {
	return `
		<section class="auth-page">
			<h1 class="page-title">Sign up</h1>
			<form class="account-form" data-form="register">
				<input name="name" placeholder="Name" required>
				<input name="email" type="email" placeholder="Email" required>
				<input name="password" type="password" placeholder="Password" required>
				<button class="button" type="submit">Sign up</button>
			</form>
			<button class="auth-link" type="button" data-action="login">Already have an account? Log in</button>
		</section>`
}

async function renderDegree(state) {
	let degree = await getDegree(state.degreeId)
	let years = await getStructureOfDegree(degree.id)
	let body = ''

	for (const year of years) {
		let semesters = ''

		for (const semester of year.semesters) {
			let rows = ''

			for (const course of semester.courses) {
				let files = await getContentsOfCourse(course.id)

				rows += `
					<button class="course-row" type="button" data-action="open-course" data-course-id="${escapeHtml(course.id)}">
						<span class="course-name">
							${escapeHtml(course.name)}
							<span class="course-meta">${course.ects} ECTS · ${course.required ? 'Required' : 'Optional'}</span>
						</span>
						<span class="course-meta">${formatFileCount(files.length)}</span>
					</button>`
			}

			semesters += `
				<div class="semester">
					<h3 class="section-label">Semester ${semester.number}</h3>
					<div class="course-list">${rows}</div>
				</div>`
		}

		body += `
			<section class="year">
				<h2 class="year-title">${formatOrdinal(year.number)} year</h2>
				${semesters}
			</section>`
	}

	if (years.length === 0)
		body = renderEmptyState('No courses in this degree yet.')

	// Cosmetic for now: no data-action, so clicking does nothing
	let actions = `
		<button class="button" type="button">Add course</button>
		<button class="button" type="button">Share</button>`

	return `
		<section class="page">
			${renderPageHeader(degree.name, actions)}
			${body}
		</section>`
}

async function renderCourse(state) {
	let course = await getCourse(state.courseId)
	let categories = await getCategories()
	let contents = await getContentsOfCourse(course.id)
	let cards = ''

	for (const category of categories) {
		let categoryContents = await getContentsOfCourse(course.id, category.id)
		let latestYear = getLatestYear(categoryContents)
		let summary = formatFileCount(categoryContents.length)

		if (latestYear !== null)
			summary += ` · latest ${latestYear}`

		cards += `
			<button class="category-card" type="button" data-action="open-category" data-category-id="${escapeHtml(category.id)}">
				<span class="category-name">${escapeHtml(category.label)}</span>
				<span class="category-summary">${summary}</span>
			</button>`
	}

	let latest = renderEmptyState('Nothing uploaded yet.')
	if (contents.length > 0)
		latest = renderContentList(contents.slice(0, LATEST_COUNT))

	return `
		<section class="page">
			${renderPageHeader(course.name)}
			${renderCourseInfo(course)}
			<div class="category-grid">${cards}</div>
			<section>
				<h2 class="section-label">Latest</h2>
				${latest}
			</section>
		</section>`
}

async function renderCategory(state) {
	let course = await getCourse(state.courseId)
	let category = await getCategory(state.categoryId)
	let contents = await getContentsOfCourse(course.id, category.id)

	let list = renderEmptyState(`No ${category.label.toLowerCase()} uploaded yet.`)
	if (contents.length > 0)
		list = renderContentList(contents)

	return `
		<section class="page">
			${renderPageHeader(`${course.name} · ${category.label}`)}
			${renderCourseInfo(course)}
			<div class="section-bar">
				<h2 class="section-label">${escapeHtml(category.label)}</h2>
				<button class="button" type="button">Upload</button>
			</div>
			${list}
		</section>`
}

const VIEWS = {
	home: renderHome,
	degree: renderDegree,
	course: renderCourse,
	category: renderCategory,
	login: renderLogin,
	register: renderRegister
}

export async function renderView(state) {
	return VIEWS[state.view](state)
}

// ---------- Drawer ----------

export function renderDrawerContent(content, course) {
	return `
		<header class="drawer-header">
			${renderBadge(content.kind)}
			<span class="drawer-course">${escapeHtml(course.name)}</span>
			<button class="drawer-close" type="button" data-action="close-drawer" aria-label="Close">&times;</button>
		</header>
		<div class="drawer-body">
			<div class="drawer-info">
				<h2 class="drawer-title">${escapeHtml(content.title)}</h2>
				<p class="drawer-meta">shared by ${escapeHtml(content.author)} · ${formatTimeAgo(content.uploadedAt)}</p>
				<p class="drawer-description">${escapeHtml(content.description)}</p>
			</div>
			<div class="drawer-preview">
				<span class="section-label">Document preview</span>
				<div class="drawer-preview-area"></div>
			</div>
			<button class="button" type="button">Download</button>
		</div>`
}