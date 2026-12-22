<script setup lang="ts">
import { Button } from "@/components/ui/button";
import BlogArticle from "~/components/blog/BlogArticle.vue";
import BlogCategory from "~/components/blog/BlogCategory.vue";

const route = useRoute();
const router = useRouter();
const { t, locale } = useI18n();
const localePath = useLocalePath();

interface BlogPost {
	title: string;
	description: string;
	path: string;
	slug: string;
	date?: string | number | Date;
	image?: string;
	categories: string[];
	words: number;
}

function previewKey(post: BlogPost) {
	return post.categories.find((c) => c !== "Uncategorized") ?? post.slug;
}

const activeCategory = ref(
	route.query.category ? String(route.query.category) : "All",
);

watch(
	() => route.query.category,
	(newCategory) => {
		activeCategory.value = newCategory ? String(newCategory) : "All";
	},
);

const PAGE_SIZE = 6;
const paginationRef = ref<HTMLElement | null>(null);

const currentPage = ref(
	route.query.page ? Math.max(1, Number(route.query.page)) : 1,
);

const setCategory = (category: string) => {
	activeCategory.value = category;
	currentPage.value = 1;
	router.push({
		query: {
			...(category !== "All" ? { category } : {}),
		},
	});
};

const { data: posts } = await useAsyncData(
	() => `blog-posts-all-${locale.value}`,
	async () => {
		const allPages = await queryCollection("content").all();
		const localePrefix = `/${locale.value}/blog/`;

		return allPages
			.filter((page) => {
				const path = page.path ?? "";
				if (page.draft === true) return false;
				return (
					path.startsWith(localePrefix) || path.startsWith("/blog/")
				);
			})
			.sort(
				(a, b) =>
					new Date(b.date || 0).getTime() -
					new Date(a.date || 0).getTime(),
			)
			.map((page): BlogPost => {
				const path = page.path ?? "";
				const segments = path.split("/").filter(Boolean);
				let defaultCategory = "Uncategorized";
				const blogIndex = segments.indexOf("blog");
				const next =
					blogIndex >= 0 ? segments[blogIndex + 1] : undefined;
				if (next) {
					defaultCategory =
						next.charAt(0).toUpperCase() + next.slice(1);
				}

				const categories = normalizeCategories(page.category);
				if (categories.length === 0) {
					categories.push(defaultCategory);
				}

				const locales = ["en", "ar", "fr"];
				const sourceLocale = locales.includes(segments[0] ?? "")
					? segments[0]
					: null;
				const slug = sourceLocale
					? (path.split(`/${sourceLocale}/blog/`)[1] ?? "")
					: path.replace(/^\/blog\//, "");

				const bodyText = collectText(
					(page as { body?: unknown }).body,
				).join(" ");

				return {
					title: page.title || "Untitled post",
					description:
						page.description || "A new entry from the blog.",
					path,
					slug,
					date: page.date,
					image: page.image,
					categories,
					words: countWords(
						`${page.title ?? ""} ${page.description ?? ""} ${bodyText}`,
					),
				};
			});
	},
	{ watch: [locale] },
);

interface CategoryGroup {
	category: string;
	posts: BlogPost[];
	totalWords: number;
}

const categoryGroups = computed<CategoryGroup[]>(() => {
	if (!posts.value) return [];

	const grouped = new Map<string, BlogPost[]>();
	for (const post of posts.value) {
		const primary = post.categories.find((c) => c !== "Uncategorized");
		if (!primary) continue;
		const list = grouped.get(primary) ?? [];
		list.push(post);
		grouped.set(primary, list);
	}

	return Array.from(grouped.entries())
		.map(([category, groupPosts]) => ({
			category,
			posts: groupPosts,
			totalWords: groupPosts.reduce((sum, p) => sum + p.words, 0),
		}))
		.sort(
			(a, b) =>
				b.posts.length - a.posts.length ||
				a.category.localeCompare(b.category),
		);
});

const displayedCategoryGroups = computed(() =>
	categoryGroups.value.slice(0, 6),
);

function latestPostIn(group: CategoryGroup) {
	return group.posts.reduce((a, b) =>
		new Date(b.date || 0).getTime() > new Date(a.date || 0).getTime()
			? b
			: a,
	);
}

function featuredPostFor(group: CategoryGroup) {
	const post = latestPostIn(group);
	return {
		title: post.title,
		excerpt: post.description,
		thumbnail: post.image,
		verified: true,
	};
}

function capitalize(name: string) {
	return name.charAt(0).toUpperCase() + name.slice(1);
}

function groupShare(group: CategoryGroup) {
	if (!posts.value?.length) return 0;
	return Math.round((group.posts.length / posts.value.length) * 100);
}

function groupNewThisMonth(group: CategoryGroup) {
	const monthAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
	return group.posts.filter(
		(p) => p.date && new Date(p.date).getTime() >= monthAgo,
	).length;
}

function groupReadTime(group: CategoryGroup) {
	const minutes = Math.max(1, Math.round(group.totalWords / 200));
	return t("blog.minRead", { n: minutes });
}

function groupUpdatedText(group: CategoryGroup) {
	const latest = latestPostIn(group);
	if (!latest.date) return t("blog.recentlyPublished");
	return t("blog.updatedOn", {
		date: new Date(latest.date).toLocaleDateString(locale.value, {
			month: "short",
			year: "numeric",
		}),
	});
}

function selectCategoryGroup(group: CategoryGroup) {
	setCategory(
		activeCategory.value === group.category ? "All" : group.category,
	);
	nextTick(() => {
		paginationRef.value?.closest("section")?.scrollIntoView({
			behavior: "smooth",
			block: "start",
		});
	});
}

function openGroupPost(group: CategoryGroup) {
	router.push(postLink(latestPostIn(group)));
}

function countWords(text: string) {
	return text.trim() ? text.trim().split(/\s+/).length : 0;
}

// Recursively collect text nodes from a Nuxt Content (Minimark) body AST
function collectText(node: unknown, out: string[] = []): string[] {
	if (typeof node === "string") {
		out.push(node);
		return out;
	}
	if (Array.isArray(node)) {
		for (const item of node) collectText(item, out);
		return out;
	}
	if (node && typeof node === "object") {
		for (const [key, value] of Object.entries(node)) {
			if (key === "type" || key === "tag") continue;
			collectText(value, out);
		}
	}
	return out;
}

const filteredPosts = computed(() => {
	if (!posts.value) return [];
	if (activeCategory.value === "All") return posts.value;
	return posts.value.filter((post) =>
		post.categories.includes(activeCategory.value),
	);
});

watch(
	() => route.query.page,
	(p) => {
		currentPage.value = p ? Math.max(1, Number(p)) : 1;
	},
);

const totalPages = computed(() =>
	Math.max(1, Math.ceil(filteredPosts.value.length / PAGE_SIZE)),
);

const pagedPosts = computed(() => {
	const start = (currentPage.value - 1) * PAGE_SIZE;
	return filteredPosts.value.slice(start, start + PAGE_SIZE);
});

const pageItems = computed<(number | "...")[]>(() => {
	const total = totalPages.value;
	const current = currentPage.value;

	if (total <= 7) {
		return Array.from({ length: total }, (_, i) => i + 1);
	}

	const items: (number | "...")[] = [1];

	if (current > 3) items.push("...");

	const rangeStart = Math.max(2, current - 1);
	const rangeEnd = Math.min(total - 1, current + 1);

	for (let i = rangeStart; i <= rangeEnd; i++) items.push(i);

	if (current < total - 2) items.push("...");

	items.push(total);
	return items;
});

function goToPage(page: number) {
	if (page < 1 || page > totalPages.value) return;
	currentPage.value = page;

	router.push({
		query: {
			...(activeCategory.value !== "All"
				? { category: activeCategory.value }
				: {}),
			...(page > 1 ? { page: String(page) } : {}),
		},
	});

	nextTick(() => {
		paginationRef.value?.closest("section")?.scrollIntoView({
			behavior: "smooth",
			block: "start",
		});
	});
}

function postLink(post: BlogPost) {
	const raw = post.slug
		? `/blog/${post.slug}`
		: post.path.replace(/^\/(en|ar|fr)(?=\/)/, "");
	const path = raw.replace(/\/+$/, "");
	return localePath(path.startsWith("/") ? path : `/${path}`);
}

function formatDate(value?: string | number | Date) {
	if (!value) {
		return t("blog.recentlyPublished");
	}

	return new Date(value).toLocaleDateString(locale.value, {
		month: "short",
		day: "numeric",
		year: "numeric",
	});
}

function estimateReadTime(text?: string) {
	if (!text) return t("blog.minRead", { n: 3 });
	const wordCount = text.split(/\s+/).length;
	const minutes = Math.max(1, Math.round(wordCount / 200));
	return t("blog.minRead", { n: minutes });
}

useSeoMeta({
	title: () => t("nav.blog"),
	description: () => t("blog.description"),
	ogTitle: () => t("nav.blog"),
	ogDescription: () => t("blog.description"),
});
</script>

<template>
	<main class="mx-auto max-w-5xl px-6 py-16">
		<header class="mb-10 border-b border-border/60 pb-10">
			<p class="home-eyebrow">
				<span class="home-status-dot" aria-hidden="true" />
				{{ t("blog.eyebrow") }}
			</p>
			<h1
				class="df-gradient-text mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl"
			>
				{{ t("blog.title") }}
			</h1>
			<p class="mt-3 max-w-2xl text-lg text-muted-foreground">
				{{ t("blog.description") }}
			</p>
		</header>

		<!-- Top block: category cards -->
		<section v-if="categoryGroups.length > 0" class="mb-12">
			<div class="mb-6 flex items-center justify-between gap-3">
				<h2
					class="text-sm font-semibold tracking-wide text-muted-foreground uppercase"
				>
					{{ t("blog.categories") }}
				</h2>
				<NuxtLink
					:to="localePath('/categories')"
					class="inline-flex items-center gap-1 text-xs font-semibold text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				>
					{{ t("blog.viewCategories") }}
					<Icon
						name="lucide:arrow-right"
						class="size-3.5 rtl:rotate-180"
					/>
				</NuxtLink>
			</div>

			<div class="grid gap-6 sm:grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
				<BlogCategory
					v-for="group in displayedCategoryGroups"
					:key="group.category"
					class="mx-auto w-full xs:max-w-none!"
					badge-label="TOPIC"
					:header-title="capitalize(group.category)"
					:article-count="group.posts.length"
					:main-title="capitalize(group.category)"
					:subtitle="
						t('blog.articlesCount', { count: group.posts.length })
					"
					:progress-percentage="groupShare(group)"
					:new-this-month="groupNewThisMonth(group)"
					:total-reads="groupReadTime(group)"
					:word-count="group.totalWords.toLocaleString()"
					:updated-text="groupUpdatedText(group)"
					:featured-post="featuredPostFor(group)"
					@browse="selectCategoryGroup(group)"
					@read-featured="openGroupPost(group)"
					@explore="selectCategoryGroup(group)"
				/>
			</div>
		</section>

		<!-- Bottom block: latest articles -->
		<section>
			<div class="mb-6 flex items-baseline justify-between gap-3">
				<h2 class="text-xl font-bold tracking-tight sm:text-2xl">
					{{ t("blog.latest") }}
				</h2>
				<p v-if="posts?.length" class="text-sm text-muted-foreground">
					{{
						t("blog.articlesCount", { count: filteredPosts.length })
					}}
				</p>
			</div>

			<p
				v-if="!pagedPosts.length"
				class="rounded-xl border-2 border-dashed border-border p-8 text-center text-muted-foreground"
			>
				{{ posts?.length ? t("blog.emptyCategory") : t("blog.empty") }}
			</p>

			<ul v-else class="grid gap-6 md:grid-cols-2">
				<li v-for="post in pagedPosts" :key="post.path" class="h-full">
					<RevealOnScroll class="h-full">
						<NuxtLink :to="postLink(post)" class="block h-full">
							<BlogArticle
								:label="estimateReadTime(post.description)"
								:category="previewKey(post)"
								:brand="formatDate(post.date)"
								:aria-label="post.title"
								:title="post.title"
								:description="post.description"
								:image="post.image"
							/>
						</NuxtLink>
					</RevealOnScroll>
				</li>
			</ul>

			<nav
				v-if="totalPages > 1"
				ref="paginationRef"
				class="mt-12 flex items-center justify-center gap-1"
				:aria-label="t('blog.pagination')"
			>
				<Button
					variant="outline"
					size="icon"
					:disabled="currentPage === 1"
					:aria-label="t('blog.prevPage')"
					@click="goToPage(currentPage - 1)"
				>
					<Icon name="lucide:chevron-left" class="rtl:rotate-180" />
				</Button>

				<template
					v-for="(item, index) in pageItems"
					:key="`${item}-${index}`"
				>
					<span
						v-if="item === '...'"
						class="px-2 text-muted-foreground select-none"
						>…</span
					>
					<Button
						v-else
						size="icon"
						:variant="currentPage === item ? 'default' : 'outline'"
						:aria-label="t('blog.pageLabel', { page: item })"
						:aria-current="
							currentPage === item ? 'page' : undefined
						"
						@click="goToPage(item as number)"
					>
						{{ item }}
					</Button>
				</template>

				<Button
					variant="outline"
					size="icon"
					:disabled="currentPage === totalPages"
					:aria-label="t('blog.nextPage')"
					@click="goToPage(currentPage + 1)"
				>
					<Icon name="lucide:chevron-right" class="rtl:rotate-180" />
				</Button>
			</nav>

			<p
				v-if="totalPages > 1"
				class="mt-4 text-center text-sm text-muted-foreground"
			>
				{{
					t("blog.pageInfo", {
						page: currentPage,
						total: totalPages,
						count: filteredPosts.length,
					})
				}}
			</p>
		</section>
	</main>
</template>
