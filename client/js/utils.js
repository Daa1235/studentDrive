const day = 24 * 60 * 60 * 1000
const ordinals = { 1: '1st', 2: '2nd', 3: '3rd' }
const html_escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

export function escapeHtml(text) {
	return String(text).replace(/[&<>"']/g, (character) => {
		return html_escapes[character]
	})
}

export function formatOrdinal(number) {
	return ordinals[number] ?? `${number}th`
}

export function formatFileCount(count) {
	if (count === 0) {
		return 'No files'
	}
	let label = 'files'
	if (count === 1) {
		label = 'file'
	}
	return `${count} ${label}`
}

export function formatTimeAgo(uploadedDate) {
	let days = Math.floor((Date.now() - new Date(uploadedDate)) / day)

	if (days < 1) {
		return 'today'
	} else if (days < 30) {
		return `${days}d ago`
	} else if (days < 365) {
		const months = Math.floor(days / 30)
		return `${months}mo ago`
	} else {
		const years = Math.floor(days / 365)
		return `${years}y ago`
	}
}

export function getLatestYear(contents) {
	const years = contents.map((content) => {
		const uploadedDate = new Date(content.uploadedAt)
		return uploadedDate.getFullYear()
	})
	return Math.max(...years)
}