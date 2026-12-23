<script setup lang="ts">
const { t } = useI18n();

useSeoMeta({
	title: () => t("about.seo.title"),
	description: () => t("about.seo.description"),
	ogTitle: () => t("about.seo.title"),
	ogDescription: () => t("about.seo.description"),
	ogType: "profile",
});
</script>

<template>
	<div class="about-page">
		<div class="about-page__backdrop" aria-hidden="true" />

		<div class="mx-auto max-w-6xl px-5 pb-20 pt-10 sm:px-8 lg:pt-14">
			<!-- Band 1: Unified Editorial Hero + Portrait + Interactive Terminal -->
			<AboutHeader />

			<!-- Band 2: Interactive Bento "Player Card" Showcase -->
			<AboutCards />

			<!-- Band 3: Sticky Developer Dossier + Narrative Sections -->
			<div class="about-editorial mt-16 border-t border-border/60 pt-14 lg:grid lg:grid-cols-[300px_1fr] lg:items-start lg:gap-12">
				<div class="mb-12 lg:sticky lg:top-24 lg:mb-0">
					<AboutSidebar />
				</div>

				<div class="min-w-0">
					<AboutContent />
					<AboutCtaStrip />
				</div>
			</div>
		</div>
	</div>
</template>

<style scoped>
.about-page {
	position: relative;
	isolation: isolate;
	overflow-x: clip;
	background:
		radial-gradient(
			ellipse at 86% 6%,
			color-mix(in srgb, var(--primary) 7%, transparent),
			transparent 34rem
		),
		radial-gradient(
			ellipse at 8% 18%,
			var(--amb-1),
			transparent 30rem
		);
}

.about-page__backdrop {
	position: absolute;
	inset: 0 0 auto 0;
	z-index: -1;
	height: 38rem;
	opacity: 0.25;
	background-image:
		linear-gradient(
			to right,
			color-mix(in srgb, var(--border) 28%, transparent) 1px,
			transparent 1px
		),
		linear-gradient(
			to bottom,
			color-mix(in srgb, var(--border) 28%, transparent) 1px,
			transparent 1px
		);
	background-size: 52px 52px;
	mask-image: radial-gradient(ellipse at 65% 25%, black, transparent 70%);
	pointer-events: none;
}
</style>
