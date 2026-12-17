export default function PageBanner({
	title,
	subtitle,
}: {
	title: string
	subtitle?: string
}) {
	return (
		<section className="border-b border-yellow-700/20 bg-yellow-600/15">
			<div className="mx-auto max-w-screen-xl px-4 py-8 text-center">
				<h1 className="text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">
					{title}
				</h1>
				{subtitle && (
					<p className="mt-2 text-base text-slate-700">{subtitle}</p>
				)}
			</div>
		</section>
	)
}
