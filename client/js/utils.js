const day = 24 * 60 * 60 * 1000
const ordinals = { 1: '1st', 2: '2nd', 3: '3rd' }
const htmlEscapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

export function escapeHtml(text) {
	return String(text).replace(/[&<>"']/g, (character) => {
		return htmlEscapes[character]
	})
}

export function formatOrdinal(number) {
	return ordinals[number] ?? `${number}th`
}

export function formatFileCount(count) {
	if (count === 0)
		return 'No files'

	let label = 'files'
	if (count === 1)
		label = 'file'

	return `${count} ${label}`
}

export function formatTimeAgo(uploadedDate) {
	let days = Math.floor((Date.now() - new Date(uploadedDate)) / day)

	if (days < 1)
		return 'today'
	if (days < 30)
		return `${days}d ago`
	if (days < 365)
		return `${Math.floor(days / 30)}mo ago`

	return `${Math.floor(days / 365)}y ago`
}