<script setup lang="ts">
const { t } = useI18n();
const localePath = useLocalePath();
</script>

<template>
	<div class="mt-16">
		<RevealOnScroll>
			<div class="about-cta-card relative overflow-hidden rounded-3xl border border-border p-6 sm:p-8">
				<span class="about-cta-card__ring" aria-hidden="true" />

				<div class="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
					<div class="max-w-lg">
						<p
							class="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 font-mono text-xs font-medium text-primary"
							dir="ltr"
						>
							<span>$</span>
							<span>{{ t("about.cta.command") }}</span>
						</p>
						<p class="mt-4 text-lg font-semibold leading-snug text-foreground sm:text-xl">
							{{ t("about.cta.text") }}
						</p>
					</div>

					<div class="flex flex-wrap items-center gap-3 shrink-0">
						<NuxtLink
							:to="localePath('/contact')"
							class="home-button home-button--primary"
						>
							<Icon name="lucide:git-pull-request" class="size-4" aria-hidden="true" />
							{{ t("about.cta.link") }}
						</NuxtLink>
						<NuxtLink
							:to="localePath('/resume')"
							class="home-button home-button--secondary"
						>
							{{ t("header.viewResume") }}
						</NuxtLink>
					</div>
				</div>
			</div>
		</RevealOnScroll>
	</div>
</template>

<style scoped>
.about-cta-card {
	background:
		radial-gradient(
			ellipse at 95% 10%,
			color-mix(in srgb, var(--primary) 14%, transparent),
			transparent 55%
		),
		linear-gradient(
			120deg,
			color-mix(in srgb, var(--card) 90%, var(--primary) 10%),
			var(--card) 65%
		);
	box-shadow: 0 18px 42px rgb(0 0 0 / 7%);
}

.about-cta-card__ring {
	position: absolute;
	inset-block-start: -7rem;
	inset-inline-end: -5rem;
	width: 17rem;
	aspect-ratio: 1;
	border: 1px dashed color-mix(in srgb, var(--primary) 24%, transparent);
	border-radius: 50%;
	pointer-events: none;
	animation: about-cta-orbit 48s linear infinite;
}

@keyframes about-cta-orbit {
	to {
		transform: rotate(1turn);
	}
}

@media (prefers-reduced-motion: reduce) {
	.about-cta-card__ring {
		animation: none;
	}
}
</style>
