<script setup lang="ts">
const { t, tm, rt } = useI18n();
const { owner } = useAppConfig();

const timelineItems = computed(() =>
	(tm("about.timeline.items") as Record<string, unknown>[]).map((item) => ({
		hash: rt(item.hash),
		year: rt(item.year),
		title: rt(item.title),
		detail: rt(item.detail),
	})),
);
const principles = computed(() => tm("about.principles.items") as string[]);
const nowItems = computed(() =>
	(tm("about.now.items") as Record<string, unknown>[]).map((item) => ({
		file: rt(item.file),
		status: rt(item.status),
	})),
);
const nowStatuses = computed(() => {
	const raw = tm("about.now.statuses") as Record<string, unknown>;
	return Object.fromEntries(
		Object.entries(raw).map(([key, value]) => [key, rt(value)]),
	);
});

function statusLabel(status: string): string {
	return nowStatuses.value[status] ?? status;
}
</script>

<template>
	<div class="flex flex-col gap-16">

		<!-- README.md — story -->
		<RevealOnScroll>
			<section aria-labelledby="about-story">
				<p
					class="mb-3 inline-flex items-center gap-2 rounded-lg border border-border/70 bg-muted/40 px-2.5 py-1 font-mono text-[11px] font-semibold text-muted-foreground"
					dir="ltr"
				>
					<Icon name="lucide:file-text" class="size-3.5 text-primary" aria-hidden="true" />
					{{ t("about.story.file") }}
				</p>
				<h2
					id="about-story"
					class="text-xl font-bold tracking-tight text-foreground"
				>
					{{ t("about.story.heading") }}
				</h2>
				<div class="mt-4 flex flex-col gap-5 leading-relaxed text-muted-foreground">
					<p>{{ t("about.story.p1") }}</p>
					<p>{{ t("about.story.p2") }}</p>
				</div>
			</section>
		</RevealOnScroll>

		<!-- git log --oneline — timeline -->
		<RevealOnScroll>
			<section aria-labelledby="about-timeline">
				<p
					class="mb-3 inline-flex items-center gap-2 rounded-lg border border-border/70 bg-muted/40 px-2.5 py-1 font-mono text-[11px] font-semibold text-muted-foreground"
					dir="ltr"
				>
					<Icon name="lucide:git-commit-horizontal" class="size-3.5 text-primary" aria-hidden="true" />
					{{ t("about.timeline.file") }}
				</p>
				<h2
					id="about-timeline"
					class="text-xl font-bold tracking-tight text-foreground"
				>
					{{ t("about.timeline.heading") }}
				</h2>
				<ol class="mt-6 border-s-2 border-border ps-6 flex flex-col gap-8">
					<li
						v-for="item in timelineItems"
						:key="item.hash"
						class="relative"
					>
						<!-- commit dot -->
						<span
							class="absolute -start-[1.65rem] top-[0.35rem] flex size-5 items-center justify-center rounded-full bg-emerald-500/15 ring-2 ring-emerald-500/30"
							aria-hidden="true"
						>
							<span class="size-2 rounded-full bg-emerald-500" />
						</span>

						<RevealOnScroll>
							<div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
								<code class="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
									{{ item.hash }}
								</code>
								<span class="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
									{{ rt(item.year) }}
								</span>
							</div>
							<p class="mt-1.5 font-semibold text-foreground">
								{{ rt(item.title) }}
							</p>
							<p class="mt-1 text-sm leading-relaxed text-muted-foreground">
								{{ rt(item.detail) }}
							</p>
							<p
								class="mt-2 font-mono text-[11px] text-muted-foreground/80"
								dir="ltr"
							>
								{{ t("about.timeline.authorLabel") }}: {{ owner.name }}
								&lt;{{ owner.email }}&gt;
							</p>
						</RevealOnScroll>
					</li>
				</ol>
			</section>
		</RevealOnScroll>

		<!-- CONTRIBUTING.md — principles -->
		<RevealOnScroll>
			<section aria-labelledby="about-principles">
				<p
					class="mb-3 inline-flex items-center gap-2 rounded-lg border border-border/70 bg-muted/40 px-2.5 py-1 font-mono text-[11px] font-semibold text-muted-foreground"
					dir="ltr"
				>
					<Icon name="lucide:list-checks" class="size-3.5 text-primary" aria-hidden="true" />
					{{ t("about.principles.file") }}
				</p>
				<h2
					id="about-principles"
					class="text-xl font-bold tracking-tight text-foreground"
				>
					{{ t("about.principles.heading") }}
				</h2>
				<ul class="mt-5 flex flex-col gap-3">
					<li
						v-for="(item, i) in principles"
						:key="i"
						class="flex gap-3 text-sm leading-relaxed"
					>
						<span
							class="mt-0.5 shrink-0 font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400"
							aria-hidden="true"
						>- [x]</span>
						<span class="text-muted-foreground">{{ rt(item) }}</span>
					</li>
				</ul>
			</section>
		</RevealOnScroll>

		<!-- git status — now -->
		<RevealOnScroll>
			<section aria-labelledby="about-now">
				<p
					class="mb-3 inline-flex items-center gap-2 rounded-lg border border-border/70 bg-muted/40 px-2.5 py-1 font-mono text-[11px] font-semibold text-muted-foreground"
					dir="ltr"
				>
					<Icon name="lucide:terminal" class="size-3.5 text-primary" aria-hidden="true" />
					{{ t("about.now.file") }}
				</p>
				<h2
					id="about-now"
					class="text-xl font-bold tracking-tight text-foreground"
				>
					{{ t("about.now.heading") }}
				</h2>
				<div class="mt-5 overflow-hidden rounded-2xl border bg-card shadow-sm">
					<p
						class="border-b border-border/70 bg-muted/40 px-4 py-2.5 font-mono text-xs text-muted-foreground"
						dir="ltr"
					>
						<span class="text-emerald-600 dark:text-emerald-400">$</span>
						{{ t("about.now.prompt") }}
					</p>
					<div
						class="space-y-1 px-4 py-4 font-mono text-[13px] leading-relaxed"
						dir="ltr"
					>
						<p>{{ t("about.now.branch") }}</p>
						<p class="text-muted-foreground">{{ t("about.now.tracking") }}</p>
						<p class="mt-3 text-muted-foreground">{{ t("about.now.hint") }}</p>
						<div
							v-for="item in nowItems"
							:key="item.file"
							class="mt-1.5 flex items-baseline gap-3"
						>
							<span
								class="w-24 shrink-0 text-end"
								:class="item.status === 'modified'
									? 'text-red-500/80 dark:text-red-400/80'
									: 'text-emerald-600 dark:text-emerald-400'"
								>{{ statusLabel(item.status) }}</span>
							<span class="text-foreground">{{ item.file }}</span>
						</div>
					</div>
				</div>
			</section>
		</RevealOnScroll>

	</div>
</template>
