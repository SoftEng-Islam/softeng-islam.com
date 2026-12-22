<script setup lang="ts">
interface FeaturedPost {
	title: string;
	excerpt: string;
	thumbnail?: string;
	verified?: boolean;
}

interface BlogCategoryProps {
	badgeLabel?: string;
	headerTitle?: string;
	articleCount?: number;
	mainTitle?: string;
	subtitle?: string;
	progressPercentage?: number;
	newThisMonth?: number;
	totalReads?: string;
	wordCount?: string;
	updatedText?: string;
	featuredPost?: FeaturedPost;
}

const props = withDefaults(defineProps<BlogCategoryProps>(), {
	badgeLabel: "BLOG CATEGORY",
	headerTitle: "TECH & DESIGN",
	articleCount: 42,
	mainTitle: "Technology & Design",
	subtitle: "Curated insights, guides & tutorials",
	progressPercentage: 78,
	newThisMonth: 12,
	totalReads: "14.2k",
	wordCount: "12,450",
	updatedText: "Updated today",
	featuredPost: () => ({
		title: "Designing for the Future: UI/UX Trends",
		excerpt: "Explore how modern interfaces are evolving...",
		verified: true,
	}),
});

const emit = defineEmits<{
	(e: "browse" | "read-featured" | "explore"): void;
}>();
</script>

<template>
	<div
		class="blog-category w-full max-w-110 min-w-0 font-sans text-card-foreground select-none overflow-hidden"
	>
		<!-- Top Folder Tab Header -->
		<div class="relative flex w-full min-w-0 items-end">
			<!-- Dark folder tab (taller, big sweeping top-right curve) -->
			<div
				class="folder-tab relative z-2 flex min-w-0 flex-1 items-center gap-3 rounded-tl-[28px] rounded-tr-[56px] border-t border-l border-border bg-card pt-5 pr-4 pb-4 pl-4 sm:gap-4 sm:rounded-tl-[36px] sm:rounded-tr-[72px] sm:pt-6 sm:pr-6 sm:pb-5 sm:pl-5"
			>
				<!-- Icon box -->
				<div
					class="grid size-12 shrink-0 place-items-center rounded-2xl border border-border bg-secondary text-secondary-foreground shadow-sm sm:size-14"
					aria-hidden="true"
				>
					<svg
						class="size-6 sm:size-7"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.6"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<!-- open book -->
						<path d="M2 4h5a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2z" />
						<path d="M10 7v12" />
						<path d="M4.5 8h3M4.5 11h3M4.5 14h3" />
						<!-- green pencil -->
						<g
							class="text-primary"
							stroke="currentColor"
							fill="currentColor"
						>
							<path
								d="M14 20l.8-3.2 6.4-6.4a1.6 1.6 0 0 1 2.3 0l.1.1a1.6 1.6 0 0 1 0 2.3L17.2 19.2z"
								stroke-width="1.2"
							/>
						</g>
					</svg>
				</div>

				<div class="flex min-w-0 flex-1 flex-col gap-0.5">
					<span
						class="truncate text-xs font-normal tracking-wide text-muted-foreground uppercase sm:text-base"
					>
						{{ props.badgeLabel }}
					</span>

					<h3
						class="m-0 truncate font-heading text-lg leading-none font-extrabold tracking-tight text-card-foreground uppercase sm:text-[26px]"
					>
						{{ props.headerTitle }}
					</h3>
				</div>
			</div>

			<!-- Green count tab (shorter, tucked UNDER the dark tab) -->
			<div
				class="relative z-1 -ml-12 flex shrink-0 items-center justify-center rounded-tr-[32px] bg-primary py-3.5 pr-5 pl-14 font-heading text-primary-foreground shadow-[0_0_24px_color-mix(in_oklab,var(--primary)_30%,transparent)] sm:-ml-16 sm:rounded-tr-[48px] sm:py-5 sm:pr-7 sm:pl-20"
				:aria-label="`${props.articleCount} articles`"
			>
				<span
					class="text-xs font-extrabold tracking-tight whitespace-nowrap sm:text-sm"
				>
					{{ props.articleCount }} ARTICLES
				</span>
			</div>
		</div>

		<!-- Main Card Body -->
		<div
			class="relative z-3 rounded-b-[28px] border-x border-b border-border bg-card px-3.5 pt-3.5 pb-5 shadow-xl sm:rounded-b-[32px] sm:px-5 sm:pb-6"
		>
			<!-- Floating Inner Featured Post Card -->
			<div
				role="button"
				tabindex="0"
				class="group -mx-1 mb-5 flex min-w-0 cursor-pointer gap-3 rounded-[20px] border border-border bg-popover p-2.5 shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:-mx-1.5 sm:gap-4 sm:rounded-[26px] sm:p-3.5"
				@click="emit('read-featured')"
				@keydown.enter.prevent="emit('read-featured')"
			>
				<!-- Thumbnail / Stylized Doc Artwork -->
				<div
					class="grid size-20 shrink-0 place-items-center overflow-hidden rounded-xl border border-border/60 bg-secondary sm:size-24 sm:rounded-2xl"
				>
					<img
						v-if="props.featuredPost.thumbnail"
						:src="props.featuredPost.thumbnail"
						:alt="props.featuredPost.title"
						class="size-full object-cover transition-transform duration-300 group-hover:scale-105"
					/>

					<div v-else class="grid size-full place-items-center p-2.5">
						<div
							class="flex h-19 w-16 flex-col gap-1 rounded-md border border-border bg-card p-1.5 shadow-xs"
						>
							<div
								class="flex items-start justify-between text-[6.5px] leading-[1.1] font-bold text-card-foreground"
							>
								<span>Designing<br />Future</span>
								<span
									class="h-1.75 w-1.25 rounded-[1px] bg-primary"
								></span>
							</div>

							<div
								class="relative h-7 overflow-hidden rounded-xs bg-primary/15"
							>
								<span
									class="absolute top-1.25 left-1/2 size-1.25 rounded-full bg-primary"
								></span>
								<span
									class="absolute -bottom-1 left-0.5 size-5.5 rotate-45 bg-primary/45"
								></span>
								<span
									class="absolute right-0.5 -bottom-1.5 size-5 rotate-45 bg-primary/75"
								></span>
							</div>

							<div class="mt-0.5 flex flex-col gap-0.75">
								<span
									class="h-0.5 w-full rounded-full bg-muted-foreground/30"
								></span>
								<span
									class="h-0.5 w-full rounded-full bg-muted-foreground/30"
								></span>
								<span
									class="h-0.5 w-2/3 rounded-full bg-muted-foreground/30"
								></span>
							</div>
						</div>
					</div>
				</div>

				<!-- Featured Post Text -->
				<div class="flex min-w-0 flex-1 flex-col justify-center">
					<div class="mb-1.5 flex items-center justify-between gap-1">
						<span
							class="inline-flex min-w-0 items-center gap-1.5 truncate font-mono text-[10px] font-semibold tracking-wider text-primary uppercase sm:text-[11px]"
						>
							<span
								class="size-1.5 shrink-0 rounded-full bg-primary"
							></span>
							LATEST POST
						</span>

						<span
							v-if="props.featuredPost.verified"
							class="grid size-5 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"
							title="Featured"
						>
							<svg
								class="size-3"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="3"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<polyline points="20 6 9 17 4 12" />
							</svg>
						</span>
					</div>

					<h4
						class="mb-1 line-clamp-2 font-heading text-sm leading-snug font-bold text-popover-foreground sm:text-[15.5px]"
					>
						{{ props.featuredPost.title }}
					</h4>

					<p
						class="m-0 truncate text-[11px] text-muted-foreground sm:text-xs"
					>
						{{ props.featuredPost.excerpt }}
					</p>
				</div>
			</div>

			<!-- Category Title & Subtitle -->
			<div class="mb-4.5 px-1">
				<h2
					class="mb-1 font-heading text-lg font-bold tracking-tight text-card-foreground sm:text-[21px]"
				>
					{{ props.mainTitle }}
				</h2>

				<p class="m-0 text-xs text-muted-foreground sm:text-[13.5px]">
					{{ props.subtitle }}
				</p>
			</div>

			<!-- Metrics & Progress Bar -->
			<div class="mb-5.5 px-1">
				<div
					class="mb-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[10px] sm:text-[11.5px]"
				>
					<span class="font-medium text-primary">
						{{ props.progressPercentage }}% of posts •
						{{ props.newThisMonth }} new this month
					</span>

					<span class="text-muted-foreground">
						{{ props.articleCount }} articles •
						{{ props.wordCount }} words
					</span>
				</div>

				<div
					class="h-1.5 w-full overflow-hidden rounded-full bg-secondary"
				>
					<div
						class="h-full rounded-full bg-primary transition-all duration-300"
						:style="{
							width: `${Math.min(100, Math.max(0, props.progressPercentage))}%`,
						}"
					></div>
				</div>

				<div
					class="mt-2 flex items-center justify-between gap-2 font-mono text-[10px] text-muted-foreground sm:text-[11px]"
				>
					<span>{{ props.updatedText }}</span>
					<span>{{ props.totalReads }}</span>
				</div>
			</div>

			<!-- Bottom Action Controls -->
			<div class="flex items-center justify-between gap-2 px-1 sm:gap-3">
				<button
					type="button"
					class="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border bg-secondary px-3 text-xs font-medium text-secondary-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:h-10 sm:gap-2 sm:px-4.5 sm:text-[13px]"
					@click="emit('browse')"
				>
					<svg
						class="size-3.5 shrink-0 text-muted-foreground sm:size-3.75"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<polyline points="15 18 9 12 15 6" />
					</svg>

					<span>Browse All</span>
				</button>

				<button
					type="button"
					class="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground shadow-md transition-all duration-200 hover:scale-105 hover:opacity-95 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none sm:size-13"
					aria-label="Read Category"
					@click="emit('read-featured')"
				>
					<svg
						class="size-5 sm:size-5.5"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
						<path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
					</svg>
				</button>

				<button
					type="button"
					class="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border bg-secondary px-3 text-xs font-medium text-secondary-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:h-10 sm:gap-2 sm:px-4.5 sm:text-[13px]"
					@click="emit('explore')"
				>
					<svg
						class="size-3.5 shrink-0 text-muted-foreground sm:size-3.75"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<path
							d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"
						/>
					</svg>

					<span>Explore</span>
				</button>
			</div>
		</div>
	</div>
</template>

<style lang="css" scoped>
/* Concave fillet where the dark tab flows down into the card body,
   painted over the green tab (no border line, just card colour) */
.folder-tab::after {
	content: "";
	position: absolute;
	right: -24px;
	bottom: -1px;
	width: 24px;
	height: 24px;
	background: radial-gradient(
		circle at 100% 0,
		transparent 23.5px,
		var(--card) 24px
	);
	pointer-events: none;
}
</style>
