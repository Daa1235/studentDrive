import {
	getUser,
	getCategories,
	getCategory,
	getContentVotes,
	getDegrees,
	getDegree,
	getCourse,
	getCoursesOfDegree,
	getStructureOfDegree,
	getContentsOfCourse,
	getInvites
} from './api.js'

import {
	escapeHtml,
	formatOrdinal,
	formatFileCount,
	formatTimeAgo,
} from './utils.js'

const latestQuantity = 5

const views = {
	home: renderHome,
	degree: renderDegree,
	course: renderCourse,
	category: renderCategory,
	login: renderLogin,
	register: renderRegister,
	invites: renderInvites
}

function renderBackButton() {
	return '<button class="back-button" type="button" data-action="back">&lsaquo;</button>'
}

function renderPageHeader(title, actions = '') {
	return `
		<header class="page-header">
			${renderBackButton()}
			<h1 class="page-title">${escapeHtml(title)}</h1>
			${actions}
		</header>
	`
}

function renderBadge(kind) {
	return `<span class="badge badge--${escapeHtml(kind)}">${escapeHtml(kind)}</span>`
}

function renderEmptyState(message) {
	return `<p class="empty-state">${escapeHtml(message)}</p>`
}

function renderDegreeInfo(degree) {
	return `<p class="page-info">${escapeHtml(degree.level)} · ${degree.years} years · ${degree.ects} ECTS</p>`
}

function renderCourseInfo(course) {
	let requirement = 'Optional'
	if (course.required) {
		requirement = 'Required'
	}
	return `<p class="page-info">${formatOrdinal(course.year)} year · ${formatOrdinal(course.semester)} semester · ${course.ects} ECTS · ${requirement}</p>`
}

function renderContentRow(content) {
	return `
		<button class="content-row" type="button" data-action="open-content" data-content-id="${escapeHtml(content.id)}">
			${renderBadge(content.kind)}
			<span class="content-title">${escapeHtml(content.title)}</span>
			<span class="content-meta">${escapeHtml(content.author)}</span>
			<span class="content-meta">${formatTimeAgo(content.uploadedAt)}</span>
		</button>
	`
}

function renderContentList(contents) {
	let rows = ''
	for (const content of contents) {
		rows += renderContentRow(content)
	}
	return `<div class="content-list">${rows}</div>`
}


export async function renderHeader() {
	let user = await getUser()

	let username = ''
	let initial = ''

	let option = ''
	if (user) {
		username = escapeHtml(user.name)
		initial = escapeHtml(user.name.charAt(0).toUpperCase())
		option = `
			<p class="account-menu-name">${username}</p>
			<button class="account-menu-item" type="button" data-action="open-invites">Invites</button>
			<button class="account-menu-item" type="button" data-action="logout">Logout</button>
		`
	} else {
		option = `<button class="account-menu-item" type="button" data-action="login">Login</button>`
	}

	return `
		<input class="search-bar" type="search" placeholder="Search">
		<div class="account">
			<span class="user-name">${username}</span>
			<button class="profile" type="button" data-action="toggle-menu">${initial}</button>
			<div class="account-menu" hidden>${option}</div>
		</div>
	`
}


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
			</button>
		`
	}

	let school = 'Universidade de Coimbra'
	if (user) {
		school = escapeHtml(user.school)
	}

	if (degrees.length === 0) {
		cards = renderEmptyState('You have no degrees yet. Create a new repo or ask someone to invite you to one.')
	}

	return `
		<section class="page">
			<p class="eyebrow">${school}</p>
			<h1 class="page-title page-title--large">Your degrees:</h1>
			<div class="degree-grid">${cards}</div>
		</section>
	`
}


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
		</section>
	`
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
		</section>
	`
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

				let requirement = 'Optional'
				if (course.required) {
					requirement = 'Required'
				}

				rows += `
					<button class="course-row" type="button" data-action="open-course" data-course-id="${escapeHtml(course.id)}">
						<span class="course-name">
							${escapeHtml(course.name)}
							<span class="course-meta">${course.ects} ECTS · ${requirement}</span>
						</span>
						<span class="course-meta">${formatFileCount(files.length)}</span>
					</button>
				`
			}

			semesters += `
				<div class="semester">
					<h3 class="section-label">${formatOrdinal(semester.number)} Semester</h3>
					<div class="course-list">${rows}</div>
				</div>
			`
		}

		body += `
			<section class="year">
				<h2 class="year-title">${formatOrdinal(year.number)} year</h2>
				${semesters}
			</section>
		`
	}

	if (years.length === 0) {
		body = renderEmptyState('No courses in this degree yet.')
	}

	let actions = `
		<button class="button" type="button" data-action="open-add-course">Add course</button>
		<button class="button" type="button" data-action="open-invite">Invite</button>
	`

	return `
		<section class="page">
			${renderPageHeader(degree.name, actions)}
			${renderDegreeInfo(degree)}
			${body}
		</section>
	`
}

async function renderCourse(state) {
	let course = await getCourse(state.courseId)
	let categories = await getCategories()
	let contents = await getContentsOfCourse(course.id)
	let cards = ''

	for (const category of categories) {
		let categoryContents = await getContentsOfCourse(course.id, category.id)

		cards += `
			<button class="category-card" type="button" data-action="open-category" data-category-id="${escapeHtml(category.id)}">
				<span class="category-name">${escapeHtml(category.label)}</span>
				<span class="category-summary">${formatFileCount(categoryContents.length)}</span>
			</button>
		`
	}

	let latest = renderEmptyState('Nothing uploaded yet.')
	if (contents.length > 0) {
		let recentContent = contents.slice(0, latestQuantity)
		latest = renderContentList(recentContent)
	}

	return `
		<section class="page">
			${renderPageHeader(course.name)}
			${renderCourseInfo(course)}
			<div class="category-grid">${cards}</div>
			<section>
				<div class="section-bar">
					<h2 class="section-label">Latest</h2>
					<button class="button" type="button" data-action="open-upload">Upload</button>
				</div>
				${latest}
			</section>
		</section>
	`
}

async function renderCategory(state) {
	let course = await getCourse(state.courseId)
	let category = await getCategory(state.categoryId)
	let contents = await getContentsOfCourse(course.id, category.id)

	let list = renderEmptyState(`No ${category.label.toLowerCase()} uploaded yet.`)
	if (contents.length > 0) {
		list = renderContentList(contents)
	}

	return `
		<section class="page">
			${renderPageHeader(`${course.name} · ${category.label}`)}
			${renderCourseInfo(course)}
			<div class="section-bar">
				<h2 class="section-label">${escapeHtml(category.label)}</h2>
				<button class="button" type="button" data-action="open-upload">Upload</button>
			</div>
			${list}
		</section>
	`
}


export function renderDrawerContent(content, course, votes, comments) {
	return `
		<header class="drawer-header">
			${renderBadge(content.kind)}
			<span class="drawer-course">${escapeHtml(course.name)}</span>
			<button class="drawer-close" type="button" data-action="close-drawer">&times;</button>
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

			<div class="vote-buttons">
					<button class="vote-button ${votes.viewerVote === 1 ? 'is-active' : ''}" type="button" data-action="vote" data-value="1">
					👍 Like ${votes.likes}
					</button>
					<button class="vote-button ${votes.viewerVote === -1 ? 'is-active' : ''}" type="button" data-action="vote" data-value="-1">
					👎 Dislike ${votes.dislikes}
					</button>
			</div>
			<div class="comments">
				<span class="section-label">Comments</span>
				${comments.length === 0 ? '<p class="comment-empty">No comments yet</p>' : ''}
				${comments.map(comment => `
				<div class="comment">
					<p class="comment-meta">${escapeHtml(comment.author)} · ${formatTimeAgo(comment.createdAt)}</p>
					<p class="comment-text">${escapeHtml(comment.text)}</p>
				</div>
				`).join('')}
				<form class="comment-form" data-form="comment">
				<textarea name="text" placeholder="Corrections, tips, questions..." maxlength="1000" required></textarea>
				<button class="button" type="submit">→</button>
				</form>
			</div>
		</div>
	`
}


async function renderInvites() {
	let invites = await getInvites()
	let rows = ''

	for (const invite of invites) {
		let degree = await getDegree(invite.degreeId)

		rows += `
			<div class="invite-row">
				<span class="invite-text"><strong>${escapeHtml(invite.from)}</strong> invited you to ${escapeHtml(degree.name)}</span>
				<button class="button" type="button" data-action="accept-invite" data-invite-id="${escapeHtml(invite.id)}">Accept</button>
				<button class="button button--secondary" type="button" data-action="reject-invite" data-invite-id="${escapeHtml(invite.id)}">Reject</button>
			</div>
		`
	}

	if (invites.length === 0) {
		rows = renderEmptyState('No pending invites.')
	}

	return `
		<section class="page">
			${renderPageHeader('Invites')}
			${rows}
		</section>
	`
}

export async function renderView(state) {
	return views[state.view](state)
}