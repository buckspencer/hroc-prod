const INVISIBLE = /[\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g

/** Strips zero-width and control characters pasted into content fields. */
export default function cleanText(value?: string | null): string {
	return (value || '').replace(INVISIBLE, '').trim()
}
