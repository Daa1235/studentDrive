import {
	getContent,
	getCourse,
	getUser,
	login,
	register,
	logout,
	answerInvite,
	sendInvite,
	addCourse,
	addDegree,
	getDegree,
	getContentVotes,
	setContentVote,
	getContentComments,
	addContentComment,
	addContent
} from './api.js'

import {
	renderSidebar
} from './sidebar.js'

import {
	renderHeader,
	renderView,
	renderDrawerContent
} from './views.js'

const elements = {
	sidebar: document.querySelector('#sidebar'),
	header: document.querySelector('#header'),
	main: document.querySelector('#main'),
	drawer: document.querySelector('#drawer'),
	backdrop: document.querySelector('#drawer-backdrop'),
	inviteBox: document.querySelector('#invite-box'),
	courseBox: document.querySelector('#course-box'),
	degreeBox: document.querySelector('#degree-box'),
	contentBox: document.querySelector('#content-box')
}

const state = {
	view: 'home',
	degreeId: null,
	courseId: null,
	categoryId: null,
	contentId: null,
	expandedDegreeId: null
}

async function main() {
	document.addEventListener('click', handleClick)
	document.addEventListener('keydown', handleKeydown)
	document.addEventListener('submit', handleSubmit)
	elements.header.innerHTML = await renderHeader()

	await render()
}


async function render() {
	if (!await getUser() && state.view !== 'register') {
		state.view = 'login'
	}

	await updateSidebar()

	elements.main.innerHTML = await renderView(state)
	elements.main.scrollTop = 0

	let isAuthPage = false
	if (state.view === 'login' || state.view === 'register') {
		isAuthPage = true
	}

	if (isAuthPage) {
		document.querySelector('.app').classList.add('only-main')
	} else {
		document.querySelector('.app').classList.remove('only-main')
	}

	closeDrawer()
}

async function navigate(view, params = {}) {
	state.view = view

	if (params.degreeId) {
		state.expandedDegreeId = params.degreeId
	}

	if (params.degreeId) {
		state.degreeId = params.degreeId
	} else {
		state.degreeId = null
	}

	if (params.courseId) {
		state.courseId = params.courseId
	} else {
		state.courseId = null
	}

	if (params.categoryId) {
		state.categoryId = params.categoryId
	} else {
		state.categoryId = null
	}

	await render()
}

async function goBack() {
	if (state.view === 'category') {
		await navigate('course', {
			degreeId: state.degreeId,
			courseId: state.courseId
		})
	} else if (state.view === 'course') {
		await navigate('degree', {
			degreeId: state.degreeId
		})
	} else if (state.view === 'degree') {
		await navigate('home')
	} else if (state.view === 'invites') {
		await navigate('home')
	}
}

async function updateSidebar() {
	let nav = elements.sidebar.querySelector('.sidebar-nav')
	let scroll

	if (nav) {
		scroll = nav.scrollTop
	} else {
		scroll = 0
	}

	elements.sidebar.innerHTML = await renderSidebar(state)
	elements.sidebar.querySelector('.sidebar-nav').scrollTop = scroll
}


async function openDrawer(contentId) {
	let content = await getContent(contentId)
	let course = await getCourse(content.courseId)
	let votes = await getContentVotes(contentId)
	let comments = await getContentComments(contentId)


	state.contentId = contentId

	elements.drawer.innerHTML = renderDrawerContent(content, course, votes, comments)
	elements.drawer.classList.add('is-open')
	elements.backdrop.classList.add('is-open')
}

function closeDrawer() {
	state.contentId = null
	elements.drawer.classList.remove('is-open')
	elements.backdrop.classList.remove('is-open')
}


const actions = {
	'go-home': function () {
		navigate('home')
	},
	'back': function () {
		goBack()
	},
	'open-degree': function (element) {
		navigate('degree', {
			degreeId: element.dataset.degreeId
		})
	},
	'open-course': async function (element) {
		let course = await getCourse(element.dataset.courseId)
		await navigate('course', {
			degreeId: course.degreeId,
			courseId: course.id
		})
	},
	'open-category': function (element) {
		let categoryId = element.dataset.categoryId
		navigate('category', {
			degreeId: state.degreeId,
			courseId: state.courseId,
			categoryId: categoryId
		})
	},
	'open-content': function (element) {
		openDrawer(element.dataset.contentId)
	},
	'close-drawer': function () {
		closeDrawer()
	},
	'vote': async function (element) {
		let value = Number(element.dataset.value)
		let current = element.classList.contains('is-active')
		try {
			if (current) {
				await setContentVote(state.contentId, 0)
			} else {
				await setContentVote(state.contentId, value)
			}
			await openDrawer(state.contentId)
		} catch (error) {
			alert(error.message)
		}
	},
	'toggle-menu': function () {
		let accountMenu = document.querySelector('.account-menu')
		accountMenu.hidden = !accountMenu.hidden
	},
	'login': function () {
		navigate('login')
	},
	'open-register': function () {
		navigate('register')
	},
	'logout': function () {
		logout()
		updatePage()
	},
	'open-invites': function () {
		document.querySelector('.account-menu').hidden = true
		return navigate('invites')
	},
	'accept-invite': async function (element) {
		await answerInvite(element.dataset.inviteId, 'accept')
		await navigate('invites')
	},
	'reject-invite': async function (element) {
		await answerInvite(element.dataset.inviteId, 'reject')
		await navigate('invites')
	},
	'open-invite': function () {
		elements.inviteBox.showModal()
	},
	'close-invite': function () {
		elements.inviteBox.close()
	},
	'open-add-course': function () {
		elements.courseBox.showModal()
	},
	'close-add-course': function () {
		elements.courseBox.close()
	},
	'open-add-course': async function () {
		let degree = await getDegree(state.degreeId)
		document.querySelector('[name="year"]').max = degree.years
		elements.courseBox.showModal()
	},
	'open-create-degree': function () {
		elements.degreeBox.showModal()
	},
	'close-create-degree': function () {
		elements.degreeBox.close()
	},
	'toggle-degree': function (element) {
		let degreeId = element.dataset.degreeId

		if (state.expandedDegreeId === degreeId) {
			state.expandedDegreeId = null
		} else {
			state.expandedDegreeId = degreeId
		}

		return updateSidebar()
	},
	'open-upload': function () {
		elements.contentBox.showModal()
	},
	'close-upload': function () {
		elements.contentBox.close()
	}
}

async function handleClick(event) {
	let menu = document.querySelector('.account-menu')
	if (menu && !event.target.closest('.account')) {
		menu.hidden = true
	}

	let element = event.target.closest('[data-action]')
	if (!element) {
		return
	}

	let action = actions[element.dataset.action]
	if (action) {
		await action(element)
	}
}

function handleKeydown(event) {
	if (event.key === 'Escape') {
		closeDrawer()
	}
}


async function updatePage() {
	elements.header.innerHTML = await renderHeader()
	await navigate('home')
}

async function handleSubmit(event) {
	event.preventDefault()

	let form = event.target
	let fields = Object.fromEntries(new FormData(form))

	try {
		if (form.dataset.form === 'invite') {
			await sendInvite(state.degreeId, fields.email)
			form.reset()
			elements.inviteBox.close()
			alert('Invite sent')
			return
		}

		if (form.dataset.form === 'degree') {
			let degree = await addDegree({
				name: fields.name,
				short: fields.short,
				level: fields.level,
				years: Number(fields.years),
				ects: Number(fields.ects)
			})
			form.reset()
			elements.degreeBox.close()
			await navigate('degree', { degreeId: degree.id })
			return
		}

		if (form.dataset.form === 'course') {
			await addCourse(state.degreeId, {
				name: fields.name,
				year: Number(fields.year),
				semester: Number(fields.semester),
				ects: Number(fields.ects),
				required: fields.isRequired === 'on'
			})
			form.reset()
			elements.courseBox.close()
			await render()
			return
		}

		if (form.dataset.form === 'comment') {
			await addContentComment(state.contentId, fields.text)
			await openDrawer(state.contentId)
			return
		}

		if (form.dataset.form === 'content') {
			await addContent(state.courseId, {
				title: fields.title,
				description: fields.description,
				kind: fields.kind
			})
			form.reset()
			elements.contentBox.close()
			await render()
			return
		}

		if (form.dataset.form === 'login') {
			await login(fields.email, fields.password)
		} else {
			await register(fields.name, fields.email, fields.password)
		}

		await updatePage()
	} catch (error) {
		alert(error.message)
	}
}


main()