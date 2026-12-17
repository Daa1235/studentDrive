const DAY = 24 * 60 * 60 * 1000
const ORDINALS = { 1: '1st', 2: '2nd', 3: '3rd' }
const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

// Anything that comes from the database goes through here before it is put in the page
export function escapeHtml(text) {
	return String(text).replace(/[&<>"']/g, character => HTML_ESCAPES[character])
}

export function formatOrdinal(number) {
	return ORDINALS[number] ?? `${number}th`
}

export function formatFileCount(count) {
	return count === 1 ? '1 file' : `${count} files`
}

export function formatTimeAgo(isoDate) {
	let days = Math.floor((Date.now() - new Date(isoDate)) / DAY)

	if (days < 1)
		return 'today'
	if (days < 30)
		return `${days}d ago`
	if (days < 365)
		return `${Math.floor(days / 30)}mo ago`
	return `${Math.floor(days / 365)}y ago`
}

// Only call this with a non-empty list
export function getLatestYear(contents) {
	return Math.max(...contents.map(content => new Date(content.uploadedAt).getFullYear()))
}