import {
	getContent,
	getCourse,
	getUser,
	login,
	register,
	logout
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
	backdrop: document.querySelector('#drawer-backdrop')
}

const state = {
	view: 'home',
	degreeId: null,
	courseId: null,
	categoryId: null,
	contentId: null
}

async function main() {
	document.addEventListener('click', handleClick)
	document.addEventListener('keydown', handleKeydown)
	document.addEventListener('submit', handleSubmit)
	elements.header.innerHTML = await renderHeader()

	let user = await getUser()
	if (!user) {
		state.view = 'login'
	}

	await render()
}


async function render() {
	let sidebarScroll = elements.sidebar.scrollTop
	elements.sidebar.innerHTML = await renderSidebar(state)
	elements.sidebar.scrollTop = sidebarScroll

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
	}
}


async function openDrawer(contentId) {
	let content = await getContent(contentId)
	let course = await getCourse(content.courseId)

	state.contentId = contentId
	elements.drawer.innerHTML = renderDrawerContent(content, course)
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
	}
}

async function handleClick(event) {
	let element = event.target.closest('[data-action]')
	if (!element){
		return
	}

	let action = actions[element.dataset.action]
	if (action){
		await action(element)
	}
}

function handleKeydown(event) {
	if (event.key === 'Escape'){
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
		if (form.dataset.form === 'login'){
			await login(fields.email, fields.password)
		}else{
			await register(fields.name, fields.email, fields.password)
		}
		await updatePage()
	} catch (error) {
		alert(error.message)
	}
}


main()