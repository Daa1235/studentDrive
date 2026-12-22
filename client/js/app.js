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

async function handleClick(event) {
	let menu = document.querySelector('.account-menu')
	if (menu && !event.target.closest('.account'))
		menu.hidden = true
	

	let element = event.target.closest('[data-action]')
	if (!element)
		return
	

	let action = actions[element.dataset.action]
	if (action)
		await action(element)
}

const actions = {
	'go-home': () => {
		return navigate('home')
	},
	'back': () => {
		return goBack()
	},
	'open-degree': element => {
		return navigate('degree', {
			degreeId: element.dataset.degreeId
		})
	},
	'open-course': async element => {
		let course = await getCourse(element.dataset.courseId)
		return navigate('course', {
			degreeId: course.degreeId,
			courseId: course.id
		})
	},
	'open-category': element => {
		let categoryId = element.dataset.categoryId
		return navigate('category', {
			degreeId: state.degreeId,
			courseId: state.courseId,
			categoryId: categoryId
		})
	},
	'open-content': element => {
		return openDrawer(element.dataset.contentId)
	},
	'close-drawer': () => {
		return closeDrawer()
	},
	'vote': async element => {
		let value = Number(element.dataset.value)
		let current = element.classList.contains('is-active')
		try {
			if (current)
				await setContentVote(state.contentId, 0)
			else
				await setContentVote(state.contentId, value)

			return openDrawer(state.contentId)
		} catch (error) {
			alert(error.message)
		}
	},
	'toggle-menu': () => {
		let accountMenu = document.querySelector('.account-menu')
		accountMenu.hidden = !accountMenu.hidden
	},
	'login': () => {
		return navigate('login')
	},
	'open-register': () => {
		return navigate('register')
	},
	'logout': () => {
		logout()
		return updatePage()
	},
	'open-invites': () => {
		document.querySelector('.account-menu').hidden = true
		return navigate('invites')
	},
	'accept-invite': async element => {
		await answerInvite(element.dataset.inviteId, 'accept')
		return navigate('invites')
	},
	'reject-invite': async element => {
		await answerInvite(element.dataset.inviteId, 'reject')
		return navigate('invites')
	},
	'open-invite': () => {
		return elements.inviteBox.showModal()
	},
	'close-invite': () => {
		return elements.inviteBox.close()
	},
	'close-add-course': () => {
		return elements.courseBox.close()
	},
	'open-add-course': async () => {
		let degree = await getDegree(state.degreeId)
		document.querySelector('[name="year"]').max = degree.years
		return elements.courseBox.showModal()
	},
	'open-create-degree': () => {
		return elements.degreeBox.showModal()
	},
	'close-create-degree': () => {
		return elements.degreeBox.close()
	},
	'toggle-degree': element => {
		let degreeId = element.dataset.degreeId

		if (state.expandedDegreeId === degreeId)
			state.expandedDegreeId = null
		else
			state.expandedDegreeId = degreeId

		return updateSidebar()
	},
	'open-upload': () => {
		return elements.contentBox.showModal()
	},
	'close-upload': () => {
		return elements.contentBox.close()
	}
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

		if (form.dataset.form === 'login')
			await login(fields.email, fields.password)
		else if (form.dataset.form === 'register')
			await register(fields.name, fields.email, fields.password)

		await updatePage()
	} catch (error) {
		alert(error.message)
	}
}


async function render() {
	if (!await getUser() && state.view !== 'register')
		state.view = 'login'

	await updateSidebar()

	elements.main.innerHTML = await renderView(state)
	elements.main.scrollTop = 0

	let isAuthPage = false
	if (state.view === 'login' || state.view === 'register')
		isAuthPage = true

	if (isAuthPage)
		document.querySelector('.app').classList.add('only-main')
	else
		document.querySelector('.app').classList.remove('only-main')

	closeDrawer()
}

async function navigate(view, params = {}) {
	state.view = view

	if (params.degreeId) {
		state.expandedDegreeId = params.degreeId
		state.degreeId = params.degreeId
	} else
		state.degreeId = null

	if (params.courseId)
		state.courseId = params.courseId
	else
		state.courseId = null

	if (params.categoryId)
		state.categoryId = params.categoryId
	else
		state.categoryId = null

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

async function updatePage() {
	elements.header.innerHTML = await renderHeader()
	await navigate('home')
}

async function updateSidebar() {
	let nav = elements.sidebar.querySelector('.sidebar-nav')
	let scroll

	if (nav)
		scroll = nav.scrollTop
	else
		scroll = 0

	elements.sidebar.innerHTML = await renderSidebar(state)
	elements.sidebar.querySelector('.sidebar-nav').scrollTop = scroll
}


async function openDrawer(contentId) {
	let content = await getContent(contentId)
	let [course, votes, comments] = await Promise.all([
		getCourse(content.courseId),
		getContentVotes(contentId),
		getContentComments(contentId)
	])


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

function handleKeydown(event) {
	if (event.key === 'Escape')
		closeDrawer()
}

main()