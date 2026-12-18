import { getContent, getCourse, getUser, login, register, logout } from './api.js'
import { renderSidebar } from './sidebar.js'
import { renderHeader, renderView, renderDrawerContent } from './views.js'

const elements = {
	sidebar: document.querySelector('#sidebar'),
	header: document.querySelector('#header'),
	main: document.querySelector('#main'),
	drawer: document.querySelector('#drawer'),
	backdrop: document.querySelector('#drawer-backdrop')
}

// Where the user currently is. home > degree > course > category (+ drawer on top)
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

	// Nobody logged in yet: start on the login page instead of home
	if (!await getUser())
		state.view = 'login'

	await render()
}

// ---------- Rendering ----------

async function render() {
	let sidebarScroll = elements.sidebar.scrollTop

	elements.sidebar.innerHTML = await renderSidebar(state)
	elements.sidebar.scrollTop = sidebarScroll

	elements.main.innerHTML = await renderView(state)
	elements.main.scrollTop = 0

	// Login and sign up are shown alone: the CSS hides the sidebar and header
	let isAuthPage = state.view === 'login' || state.view === 'register'
	document.querySelector('.app').classList.toggle('only-main', isAuthPage)

	closeDrawer()
}

async function navigate(view, params = {}) {
	state.view = view
	state.degreeId = params.degreeId ?? null
	state.courseId = params.courseId ?? null
	state.categoryId = params.categoryId ?? null

	await render()
}

async function goBack() {
	if (state.view === 'category')
		await navigate('course', { degreeId: state.degreeId, courseId: state.courseId })
	else if (state.view === 'course')
		await navigate('degree', { degreeId: state.degreeId })
	else if (state.view === 'degree')
		await navigate('home')
}

// ---------- Drawer ----------

async function openDrawer(contentId) {
	let content = await getContent(contentId)
	let course = await getCourse(content.courseId)

	state.contentId = contentId
	elements.drawer.innerHTML = renderDrawerContent(content, course)
	elements.drawer.classList.add('is-open')
	elements.drawer.setAttribute('aria-hidden', 'false')
	elements.backdrop.classList.add('is-open')
}

function closeDrawer() {
	state.contentId = null
	elements.drawer.classList.remove('is-open')
	elements.drawer.setAttribute('aria-hidden', 'true')
	elements.backdrop.classList.remove('is-open')
}

// ---------- Events ----------
// One listener for the whole page. Elements say what they do with data-action.

const actions = {
	'go-home': () => navigate('home'),
	'back': () => goBack(),
	'open-degree': element => navigate('degree', { degreeId: element.dataset.degreeId }),
	'open-course': async element => {
		let course = await getCourse(element.dataset.courseId)
		await navigate('course', { degreeId: course.degreeId, courseId: course.id })
	},
	'open-category': element => navigate('category', {
		degreeId: state.degreeId,
		courseId: state.courseId,
		categoryId: element.dataset.categoryId
	}),
	'open-content': element => openDrawer(element.dataset.contentId),
	'close-drawer': () => closeDrawer(),
	'toggle-menu': () => {
		let menu = document.querySelector('.account-menu')
		menu.hidden = !menu.hidden
	},
	'login': () => navigate('login'),
	'open-register': () => navigate('register'),
	'logout': () => {
		logout()
		updatePage()
	}
}

async function handleClick(event) {
	let element = event.target.closest('[data-action]')
	if (!element)
		return

	let action = actions[element.dataset.action]
	if (action)
		await action(element)
}

function handleKeydown(event) {
	if (event.key === 'Escape')
		closeDrawer()
}

main()

async function updatePage() {
	elements.header.innerHTML = await renderHeader()
	await navigate('home')
}

async function handleSubmit(event) {
	event.preventDefault() // stop the page from reloading

	let form = event.target
	let fields = Object.fromEntries(new FormData(form))

	try {
		if (form.dataset.form === 'login')
			await login(fields.email, fields.password)
		else
			await register(fields.name, fields.email, fields.password)

		await updatePage()
	} catch (error) {
		alert(error.message)
	}
}