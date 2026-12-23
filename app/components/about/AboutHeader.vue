<script setup lang="ts">
const { t } = useI18n();
const { owner } = useAppConfig();
</script>

<template>
	<div class="mb-10">
		<p class="font-mono text-xs font-semibold uppercase tracking-widest text-primary">
			{{ t("about.header.eyebrow") }}
		</p>

		<div class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
			<h1 class="df-gradient-text text-4xl font-extrabold tracking-tight sm:text-5xl">
				{{ owner.name }}
			</h1>
			<span
				class="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 font-mono text-xs font-semibold text-primary"
			>
				<Icon name="lucide:git-branch" class="size-3.5" aria-hidden="true" />
				@{{ owner.handle }}
			</span>
		</div>

		<p class="mt-3 max-w-xl text-lg text-muted-foreground">
			{{ owner.title }}
		</p>

		<!-- Fake terminal: branch status + last commit -->
		<div class="mt-6 overflow-hidden rounded-2xl border bg-card shadow-sm">
			<div
				class="flex items-center gap-1.5 border-b border-border/70 bg-muted/40 px-4 py-2.5"
				aria-hidden="true"
			>
				<span class="size-2.5 rounded-full bg-red-400/80" />
				<span class="size-2.5 rounded-full bg-amber-400/80" />
				<span class="size-2.5 rounded-full bg-emerald-400/80" />
			</div>
			<div
				class="space-y-1.5 px-4 py-4 font-mono text-[13px] leading-relaxed"
				dir="ltr"
			>
				<p>
					<span class="text-emerald-600 dark:text-emerald-400">$</span>
					{{ t("about.terminal.statusPrompt") }}
				</p>
				<p class="text-muted-foreground">{{ t("about.terminal.statusBranch") }}</p>
				<p class="mt-2">
					<span class="text-emerald-600 dark:text-emerald-400">$</span>
					{{ t("about.terminal.logPrompt") }}
				</p>
				<p class="text-muted-foreground">{{ t("about.terminal.commitSubject") }}</p>
				<p class="mt-2">
					<span class="text-emerald-600 dark:text-emerald-400">$</span>
					<span class="about-caret text-primary">▌</span>
				</p>
			</div>
		</div>
	</div>
</template>

<style scoped>
.about-caret {
	animation: about-blink 1.1s steps(1) infinite;
}

@keyframes about-blink {
	50% {
		opacity: 0;
	}
}

@media (prefers-reduced-motion: reduce) {
	.about-caret {
		animation: none;
	}
}
</style>
