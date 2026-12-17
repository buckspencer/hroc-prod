import { getSite } from '@/lib/sanity/queries'
import processUrl, { BASE_URL } from './processUrl'
import cleanText from './cleanText'
import type { Metadata } from 'next'

const DEFAULT_DESCRIPTION =
	'Daily readings, service times, parish news and how to visit Holy Resurrection Orthodox Church in Tucson, Arizona.'

export default async function processMetadata(
	page: Sanity.Page | Sanity.BlogPost,
): Promise<Metadata> {
	const site = await getSite()

	const url = processUrl(page)
	const meta = page.metadata || {}
	const { title: metaTitle, description: metaDescription, ogimage, noIndex } = meta

	const slug = meta.slug?.current
	const isHome = slug === 'index' || !slug

	const siteTitle = cleanText(site?.title) || 'Holy Resurrection Orthodox Church'
	const pageTitle = isHome
		? siteTitle
		: cleanText(metaTitle) || cleanText((page as Sanity.Page).title) || ''
	const description =
		cleanText(metaDescription) || cleanText((site as { description?: string } | null)?.description) || DEFAULT_DESCRIPTION

	return {
		metadataBase: new URL(BASE_URL),
		title: isHome ? { absolute: siteTitle } : pageTitle,
		description,
		openGraph: {
			type: 'website',
			url,
			title: pageTitle,
			description,
			images: ogimage || site.ogimage,
		},
		robots: {
			index: !noIndex,
		},
		alternates: {
			canonical: url,
			types: {
				'application/rss+xml': '/blog/rss.xml',
			},
		},
	}
}
