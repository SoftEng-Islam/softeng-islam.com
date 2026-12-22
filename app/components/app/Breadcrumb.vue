<script setup lang="ts">
import { computed } from 'vue'
import type { RouteLocationRaw } from 'vue-router'

const route = useRoute()
const { t, locale, locales } = useI18n()
const localePath = useLocalePath()

interface BreadcrumbItem {
	label: string
	to?: RouteLocationRaw
	active?: boolean
}

const localeCodes = computed<Set<string>>(
	() => new Set((locales.value ?? []).map(l => l.code as string)),
)

// Path segments without the locale prefix (e.g. /ar/blog/x -> ['blog', 'x'])
const segments = computed(() => {
	const parts = route.path.split('/').filter(Boolean)
	if (parts[0] && localeCodes.value.has(parts[0])) {
		return parts.slice(1)
	}
	return parts
})

const stripLocale = (path: string) => {
	const parts = path.split('/').filter(Boolean)
	if (parts[0] && localeCodes.value.has(parts[0])) {
		parts.shift()
	}
	return `/${parts.join('/')}`
}

const humanize = (segment: string) =>
	segment
		.split('-')
		.map(word => word.charAt(0).toUpperCase() + word.slice(1))
		.join(' ')

// Content index: path (locale-stripped) -> { title, category, locale }
const { data: contentIndex } = await useAsyncData(
	'breadcrumb-content-index',
	async () => {
		const pages = await queryCollection('content')
			.select('path', 'title', 'category')
			.all()

		const index: Record<
			string,
			{ title?: string; category?: unknown; contentLocale: string }
		> = {}

		for (const page of pages as Array<{
			path?: string
			title?: string
			category?: unknown
		}>) {
			if (!page.path) continue
			const rawParts = page.path.split('/').filter(Boolean)
			const first = rawParts[0]
			const hasLocale = !!first && localeCodes.value.has(first)
			const contentLocale = hasLocale ? first : 'en'
			const key = stripLocale(page.path)
			const existing = index[key]
			if (!existing || (existing.contentLocale !== locale.value && contentLocale === locale.value)) {
				index[key] = {
					title: page.title,
					category: page.category,
					contentLocale,
				}
			}
		}

		return index
	},
)

const findContent = (path: string) => contentIndex.value?.[path]

// Map blog folder slugs (e.g. 'math') to their display category
const folderCategories = computed<Record<string, string>>(() => {
	const folders: Record<string, string> = {}
	for (const [path, page] of Object.entries(contentIndex.value ?? {})) {
		const parts = path.split('/').filter(Boolean)
		if (parts[0] !== 'blog' || parts.length < 3) continue
		const folder = parts[1]
		if (folder && !folders[folder]) {
			const categories = normalizeCategories(page.category)
			if (categories.length > 0 && categories[0]) {
				folders[folder] = categories[0]
			}
		}
	}
	return folders
})

const breadcrumbs = computed<BreadcrumbItem[]>(() => {
	const segs = segments.value
	const items: BreadcrumbItem[] = [
		{
			label: t('nav.home'),
			to: localePath('/'),
			active: segs.length === 0 && !route.query.category,
		},
	]

	if (segs.length === 0) {
		if (route.query.category) {
			items.push({
				label: String(route.query.category),
				active: true,
			})
		}
		return items
	}

	const staticLabels: Record<string, string> = {
		about: t('nav.about'),
		skills: t('nav.skills'),
		projects: t('nav.projects'),
		blog: t('nav.blog'),
		resume: t('nav.resume'),
		contact: t('nav.contact'),
		support: t('nav.support'),
	}

	const blogIndex = segs.indexOf('blog')

	segs.forEach((segment, index) => {
		const isLast = index === segs.length - 1
		const pathSoFar = `/${segs.slice(0, index + 1).join('/')}`
		const to = localePath(pathSoFar)

		// Blog category folder: /blog/<folder>/<post...>
		if (
			blogIndex !== -1 &&
			index === blogIndex + 1 &&
			segs.length - blogIndex > 2
		) {
			const category =
				folderCategories.value[segment] ?? humanize(segment)
			items.push({
				label: category,
				to: {
					path: localePath('/blog'),
					query: { category },
				},
				active: isLast,
			})
			return
		}

		// Leaf segment: resolve real title from content collection
		if (isLast) {
			const content = findContent(pathSoFar)
			const label =
				content?.title ??
				staticLabels[segment] ??
				humanize(segment)
			items.push({ label, active: true })
			return
		}

		const label = staticLabels[segment] ?? humanize(segment)
		const canLink = !!staticLabels[segment] || !!findContent(pathSoFar)
		items.push({
			label,
			to: canLink ? to : undefined,
		})
	})

	// Blog index with active category filter
	if (route.query.category && segs.join('/') === 'blog') {
		items.push({
			label: String(route.query.category),
			active: true,
		})
	}

	return items
})
</script>

<template>
	<div class="border-b border-border/60 bg-background/50">
		<div class="mx-auto max-w-7xl px-4 py-3 sm:px-6">
			<Breadcrumb aria-label="Breadcrumb">
				<BreadcrumbList>
					<template
						v-for="(item, index) in breadcrumbs"
						:key="`${item.label}-${index}`"
					>
						<BreadcrumbItem>
							<BreadcrumbLink
								v-if="item.to && !item.active"
								as-child
							>
								<NuxtLink :to="item.to">
									{{ item.label }}
								</NuxtLink>
							</BreadcrumbLink>
							<BreadcrumbPage v-else>
								{{ item.label }}
							</BreadcrumbPage>
						</BreadcrumbItem>
						<BreadcrumbSeparator v-if="index < breadcrumbs.length - 1" />
					</template>
				</BreadcrumbList>
			</Breadcrumb>
		</div>
	</div>
</template>
