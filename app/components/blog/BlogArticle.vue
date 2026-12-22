<script setup lang="ts">
withDefaults(
	defineProps<{
		label?: string;
		category?: string;
		brand?: string;
		notice?: string;
		accent?: string;
		canvas?: string;
		/** Taller stage, used for the phone layout */
		tall?: boolean;
		ariaLabel?: string;
		title?: string;
		description?: string;
		image?: string;
	}>(),
	{
		label: undefined,
		category: undefined,
		brand: undefined,
		notice: undefined,
		accent: "var(--primary)",
		canvas: "var(--card)",
		tall: false,
		ariaLabel: undefined,
		title: undefined,
		description: undefined,
		image: undefined,
	},
);

const siteConfig = useSiteConfig();
</script>

<template>
	<figure
		class="project-preview"
		:class="{ 'project-preview--tall': tall }"
		:style="{
			'--design-accent': accent,
			'--design-canvas': canvas,
		}"
	>
		<figcaption
			v-if="label || category || brand"
			class="project-preview__caption"
		>
			<div>
				<span v-if="label" class="project-preview__label">{{
					label
				}}</span>
				<span v-if="category" class="project-preview__category">{{
					category
				}}</span>
			</div>
			<span v-if="brand" class="project-preview__brand">{{ brand }}</span>
		</figcaption>

		<div class="project-preview__stage" role="img" :aria-label="ariaLabel">
			<slot>
				<div class="article-screen">
					<nav class="website-nav">
						<span class="website-nav__mark">{{
							siteConfig.name?.slice(0, 1)
						}}</span>
						<strong class="website-nav__name">{{
							siteConfig.name
						}}</strong>
						<div class="website-nav__links">
							<span>Latest</span>
							<span>Topics</span>
							<span>About</span>
						</div>
						<span class="website-nav__action">Subscribe</span>
					</nav>

					<div class="article-hero">
						<p v-if="category" class="screen-eyebrow">
							{{ category }}
						</p>
						<h2 v-if="title">{{ title }}</h2>
						<p v-if="description" class="screen-description">
							{{ description }}
						</p>
						<div v-if="label || brand" class="article-meta">
							<span v-if="label" class="article-meta__chip">{{
								label
							}}</span>
							<span v-if="brand" class="article-meta__chip">{{
								brand
							}}</span>
						</div>
					</div>

					<div
						class="article-cover"
						:style="{
							background: image
								? undefined
								: `linear-gradient(135deg, color-mix(in oklch, ${accent} 30%, transparent), transparent)`,
						}"
					>
						<img
							v-if="image"
							:src="image"
							:alt="title ?? ''"
							class="article-cover__img"
						/>
						<span
							v-else
							class="article-cover__initial"
							:style="{ color: accent }"
							>{{ (title ?? "?").charAt(0) }}</span
						>
					</div>

					<div class="article-body">
						<span class="article-line article-line--long"></span>
						<span class="article-line"></span>
						<span class="article-line"></span>
						<span class="article-line article-line--short"></span>
					</div>
				</div>
			</slot>
		</div>

		<p v-if="notice" class="project-preview__notice">
			{{ notice }}
		</p>
	</figure>
</template>

<style scoped>
.project-preview {
	--design-surface: var(--secondary);
	--design-ink: var(--foreground);
	--design-muted: var(--muted-foreground);
	--design-line: var(--border);
	margin: 0;
	overflow: hidden;
	border-radius: 1.2rem;
	padding: clamp(0.85rem, 3vw, 1.4rem);
	background: var(--design-canvas);
	color: var(--design-ink);
	overflow: hidden;
}

.project-preview__caption,
.project-preview__caption > div {
	display: flex;
	align-items: center;
	gap: 0.6rem;
}

.project-preview__caption {
	justify-content: space-between;
	gap: 1rem;
	margin-block-end: 0.9rem;
	font-size: 0.7rem;
}

.project-preview__label {
	border: 1px solid color-mix(in oklch, var(--design-accent) 35%, transparent);
	border-radius: 999px;
	padding: 0.28rem 0.55rem;
	background: color-mix(in oklch, var(--design-accent) 12%, transparent);
	color: var(--design-accent);
	font-weight: 650;
}

.project-preview__category,
.project-preview__brand,
.project-preview__notice {
	color: var(--design-muted);
}

.project-preview__brand {
	font-weight: 600;
}

.project-preview__stage {
	display: grid;
	min-height: 21rem;
	place-items: center;
	overflow: hidden;
}

.project-preview--tall .project-preview__stage {
	min-height: 25rem;
}

.article-screen {
	width: 100%;
	min-height: 19rem;
	padding: 0.4rem;
	color: var(--design-ink);
	font-family: var(--font-sans);
}

.website-nav {
	display: flex;
	align-items: center;
	gap: 0.45rem;
	font-size: 0.58rem;
}

.website-nav__mark {
	display: grid;
	width: 1.35rem;
	height: 1.35rem;
	flex: 0 0 auto;
	place-items: center;
	border-radius: 0.45rem;
	background: var(--design-accent);
	color: white;
	font-size: 0.65rem;
	font-weight: 700;
}

.website-nav__name {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.website-nav__links {
	display: flex;
	gap: clamp(0.5rem, 2vw, 1.2rem);
	margin-inline: auto;
	color: var(--design-muted);
}

.website-nav__action {
	flex: 0 0 auto;
	border-radius: 999px;
	padding: 0.45rem 0.7rem;
	background: var(--design-accent);
	color: white;
	font-size: 0.55rem;
	font-weight: 650;
}

.article-hero {
	padding-block: 0.9rem 0.6rem;
}

.screen-eyebrow {
	margin: 0 0 0.55rem;
	color: var(--design-accent);
	font-family: var(--font-mono);
	font-size: 0.55rem;
	font-weight: 600;
	letter-spacing: 0.09em;
	text-transform: uppercase;
}

.article-hero h2 {
	display: -webkit-box;
	margin: 0;
	overflow: hidden;
	font-family: var(--font-heading);
	font-size: clamp(0.95rem, 2.4vw, 1.35rem);
	font-weight: 650;
	letter-spacing: -0.05em;
	line-height: 1.12;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 3;
}

.screen-description {
	display: -webkit-box;
	max-width: 30rem;
	margin: 0.55rem 0 0;
	overflow: hidden;
	color: var(--design-muted);
	font-size: 0.6rem;
	line-height: 1.55;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 2;
}

.article-meta {
	display: flex;
	flex-wrap: wrap;
	gap: 0.4rem;
	margin-block-start: 0.8rem;
}

.article-meta__chip {
	border: 1px solid var(--design-line);
	border-radius: 999px;
	padding: 0.28rem 0.6rem;
	background: var(--design-surface);
	color: var(--design-muted);
	font-size: 0.5rem;
	font-weight: 600;
}

.article-cover {
	position: relative;
	display: grid;
	height: clamp(6rem, 15vw, 9rem);
	place-items: center;
	overflow: hidden;
	border: 1px solid var(--design-line);
	border-radius: 0.7rem;
	background:
		radial-gradient(
			ellipse at 15% 20%,
			color-mix(in oklch, var(--design-accent) 18%, transparent),
			transparent 45%
		),
		var(--design-surface);
}

.article-cover__img {
	position: absolute;
	inset: 0;
	width: 100%;
	height: 100%;
	object-fit: cover;
}

.article-cover__initial {
	font-family: var(--font-heading);
	font-size: clamp(3rem, 8vw, 5rem);
	font-weight: 800;
	letter-spacing: -0.08em;
}

.article-body {
	display: flex;
	flex-direction: column;
	gap: 0.5rem;
	padding-block: 0.9rem 0.2rem;
}

.article-line {
	height: 0.45rem;
	border-radius: 999px;
	background: color-mix(in oklch, var(--design-ink) 10%, transparent);
}

.article-line--long {
	width: 92%;
}

.article-line--short {
	width: 58%;
}

.project-preview__notice {
	margin: 0.75rem 0 0;
	font-size: 0.72rem;
	line-height: 1.5;
}

@media (max-width: 640px) {
	.project-preview__caption {
		align-items: flex-start;
		flex-direction: column;
		gap: 0.45rem;
	}

	.project-preview__stage {
		min-height: 17rem;
	}

	.project-preview--tall .project-preview__stage {
		min-height: 21rem;
	}

	.article-screen {
		min-height: 15rem;
	}

	.website-nav__links {
		gap: 0.45rem;
	}

	.website-nav__links span:nth-child(n + 3) {
		display: none;
	}

	.website-nav__name {
		display: none;
	}

	.article-hero h2 {
		font-size: 1rem;
	}

	.article-cover {
		height: 5.5rem;
	}
}

@media (prefers-reduced-motion: reduce) {
	.project-preview,
	.project-preview :deep(*),
	.project-preview :deep(*::before),
	.project-preview :deep(*::after) {
		scroll-behavior: auto !important;
		transition-duration: 0.01ms !important;
	}
}
</style>
