<template>
	<div class="mx-auto max-w-7xl px-4 py-10 sm:px-6">
		<!-- Page Header -->
		<section class="mb-10 pb-10 border-b border-zinc-800/60">
			<p class="text-sm uppercase tracking-[0.2em] font-semibold text-emerald-400 mb-3">
				Browse Topics
			</p>
			<h1 class="text-5xl sm:text-6xl font-bold text-white leading-tight mb-3">
				Categories
			</h1>
			<p class="text-lg text-zinc-400 leading-relaxed max-w-2xl">
				{{ totalLessons }} lessons across {{ groupedByCategory?.length ?? 0 }} topics.
			</p>
		</section>

		<!-- No categories fallback -->
		<div v-if="!groupedByCategory || groupedByCategory.length === 0" class="text-zinc-500 text-center py-16">
			No categories found yet.
		</div>

		<!-- Topics Grid -->
		<div
			v-else
			class="grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
		>
			<BlogCategory
				v-for="group in groupedByCategory"
				:key="group.category"
				badge-label="TOPIC"
				:header-title="capitalize(group.category)"
				:article-count="group.posts.length"
				:main-title="capitalize(group.category)"
				:subtitle="categorySubtitle(group)"
				:progress-percentage="categoryShare(group)"
				:new-this-month="newThisMonth(group)"
				:total-reads="estimatedReadTime(group)"
				:word-count="wordCount(group).toLocaleString()"
				:updated-text="updatedText(group)"
				:featured-post="featuredPost(group)"
				@browse="goToCategory(group.category)"
				@read-featured="goToPost(latestPost(group))"
				@explore="goToCategory(group.category)"
			/>
		</div>
	</div>
</template>

<script setup lang="ts">
import BlogCategory from "~/components/blog/BlogCategory.vue";

const router = useRouter();
const localePath = useLocalePath();
const { locale } = useI18n();

interface CategoryPost {
	title: string;
	description: string;
	path: string;
	date?: string | number | Date;
	image?: string;
	words: number;
	categories: string[];
	primaryCategory: string;
}

interface CategoryGroup {
	category: string;
	posts: CategoryPost[];
	subcategories: string[];
}

const { data: groupedByCategory } = await useAsyncData("categories-playlist", async () => {
	const allPages = await queryCollection("content").all();

	const posts: CategoryPost[] = allPages
		.filter((page) => (page.path ?? "").startsWith("/blog/"))
		.sort((a, b) => {
			const numA = parseInt((a.path || '').split('/').pop() || '0');
			const numB = parseInt((b.path || '').split('/').pop() || '0');
			if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
			return new Date(a.date || 0).getTime() - new Date(b.date || 0).getTime();
		})
		.map((page) => {
			const categories = normalizeCategories(page.category);
			const primaryCategory = categories[0] ?? "Uncategorized";
			const bodyText = collectText(
				(page as { body?: unknown }).body,
			).join(" ");

			return {
				title: page.title || "Untitled",
				description: page.description || "",
				path: page.path ?? "",
				date: page.date,
				image: page.image,
				words:
					countWords(`${page.title ?? ""} ${page.description ?? ""}`) +
					countWords(bodyText),
				categories: categories,
				primaryCategory: primaryCategory,
			};
		});

	const grouped: Record<string, { posts: CategoryPost[], subcategories: Set<string> }> = {};
	for (const post of posts) {
		if (post.primaryCategory === "Uncategorized") continue;
		const group = (grouped[post.primaryCategory] ??= {
			posts: [],
			subcategories: new Set(),
		});
		group.posts.push(post);

		for (let i = 1; i < post.categories.length; i++) {
			const sub = post.categories[i];
			if (sub) group.subcategories.add(sub);
		}
	}

	return Object.entries(grouped)
		.map(([category, data]) => ({ category, posts: data.posts, subcategories: Array.from(data.subcategories) }))
		.sort((a, b) => b.posts.length - a.posts.length || a.category.localeCompare(b.category));
});

const totalLessons = computed(() =>
	groupedByCategory.value?.reduce((sum, g) => sum + g.posts.length, 0) ?? 0
);

function capitalize(name: string) {
	return name.charAt(0).toUpperCase() + name.slice(1);
}

function latestPost(group: CategoryGroup) {
	return group.posts.reduce((a, b) =>
		new Date(b.date || 0).getTime() > new Date(a.date || 0).getTime() ? b : a,
	);
}

function featuredPost(group: CategoryGroup) {
	const post = latestPost(group);
	return {
		title: post.title,
		excerpt: post.description,
		thumbnail: post.image,
		verified: true,
	};
}

function categorySubtitle(group: CategoryGroup) {
	if (group.subcategories.length > 0) {
		return group.subcategories
			.slice(0, 3)
			.map(capitalize)
			.join(" · ");
	}
	return `${group.posts.length} in-depth articles & guides`;
}

function categoryShare(group: CategoryGroup) {
	if (!totalLessons.value) return 0;
	return Math.round((group.posts.length / totalLessons.value) * 100);
}

function newThisMonth(group: CategoryGroup) {
	const monthAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
	return group.posts.filter(
		(p) => p.date && new Date(p.date).getTime() >= monthAgo,
	).length;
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

function wordCount(group: CategoryGroup) {
	return group.posts.reduce((sum, p) => sum + p.words, 0);
}

function estimatedReadTime(group: CategoryGroup) {
	const minutes = Math.max(1, Math.round(wordCount(group) / 200));
	return `~${minutes} min read`;
}

function updatedText(group: CategoryGroup) {
	const latest = latestPost(group);
	if (!latest.date) return "Updated recently";
	return `Updated ${new Date(latest.date).toLocaleDateString(locale.value, {
		month: "short",
		year: "numeric",
	})}`;
}

function goToCategory(category: string) {
	router.push({
		path: localePath("/blog"),
		query: { category },
	});
}

function goToPost(post?: CategoryPost) {
	if (!post) return;
	const path = post.path.replace(/^\/(en|ar|fr)(?=\/)/, "");
	router.push(localePath(path));
}

useSeoMeta({
	title: "Categories • OpenQuery",
	description: "Browse all topics and lessons on OpenQuery.",
});
</script>
