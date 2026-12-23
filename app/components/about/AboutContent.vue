<script setup lang="ts">
const { t, tm, rt } = useI18n();
const localePath = useLocalePath();
const { owner } = useAppConfig();

const resolveText = (value: unknown): string =>
	typeof value === "string" ? value : rt(value);

const timelineItems = computed(() =>
	(tm("about.timeline.items") as Record<string, unknown>[]).map((item) => ({
		hash: resolveText(item.hash),
		year: resolveText(item.year),
		title: resolveText(item.title),
		detail: resolveText(item.detail),
	})),
);
const principles = computed(() =>
	(tm("about.principles.items") as unknown[]).map((item) => resolveText(item)),
);
const nowItems = computed(() =>
	(tm("about.now.items") as Record<string, unknown>[]).map((item) => ({
		file: resolveText(item.file),
		status: resolveText(item.status),
	})),
);

function statusLabel(status: string): string {
	if (status === "modified") return t("about.now.statuses.modified");
	if (status === "added") return t("about.now.statuses.added");
	return status;
}
</script>

<template>
	<div class="flex flex-col gap-16">
		<!-- 01 · README.md — Story -->
		<RevealOnScroll>
			<section id="about-story" class="scroll-mt-24" aria-labelledby="about-story-heading">
				<div class="flex flex-wrap items-center gap-2.5">
					<span class="font-mono text-xs font-bold tracking-[0.14em] text-primary">01</span>
					<span
						class="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/80 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-muted-foreground"
						dir="ltr"
					>
						<Icon name="lucide:file-text" class="size-3 text-primary" aria-hidden="true" />
						{{ t("about.story.file") }}
					</span>
				</div>

				<h2
					id="about-story-heading"
					class="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
				>
					{{ t("about.story.heading") }}
				</h2>

				<div class="about-story-card mt-5 rounded-2xl border border-border p-6 sm:p-8">
					<div class="space-y-5 text-base leading-[1.85] text-muted-foreground">
						<p>{{ t("about.story.p1") }}</p>
						<p class="border-s-2 border-primary/50 ps-4 text-foreground/90">
							{{ t("about.story.p2") }}
						</p>
					</div>
				</div>
			</section>
		</RevealOnScroll>

		<!-- 02 · git log --oneline — Milestones -->
		<RevealOnScroll>
			<section id="about-timeline" class="scroll-mt-24" aria-labelledby="about-timeline-heading">
				<div class="flex flex-wrap items-center gap-2.5">
					<span class="font-mono text-xs font-bold tracking-[0.14em] text-primary">02</span>
					<span
						class="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/80 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-muted-foreground"
						dir="ltr"
					>
						<Icon name="lucide:git-commit-horizontal" class="size-3 text-primary" aria-hidden="true" />
						{{ t("about.timeline.file") }}
					</span>
				</div>

				<h2
					id="about-timeline-heading"
					class="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
				>
					{{ t("about.timeline.heading") }}
				</h2>

				<ol class="mt-6 flex flex-col gap-5">
					<li
						v-for="(item, index) in timelineItems"
						:key="item.hash"
						class="about-timeline-row relative flex gap-4 sm:gap-5"
					>
						<!-- Track column (works cleanly in both LTR and RTL) -->
						<div class="flex w-6 shrink-0 flex-col items-center">
							<span
								class="mt-5 flex size-6 shrink-0 items-center justify-center rounded-full border border-primary/35 bg-primary/12"
								aria-hidden="true"
							>
								<span class="size-2 rounded-full bg-primary" />
							</span>
							<span
								v-if="index < timelineItems.length - 1"
								class="mt-2 w-px flex-1 bg-border"
								aria-hidden="true"
							/>
						</div>

						<!-- Commit card -->
						<article class="about-commit-card flex-1 rounded-2xl border border-border bg-card p-5">
							<div class="flex flex-wrap items-center justify-between gap-2">
								<div class="flex flex-wrap items-center gap-2">
									<code
										class="inline-flex items-center gap-1 rounded-md border border-primary/25 bg-primary/10 px-2 py-0.5 font-mono text-xs font-bold text-primary"
										dir="ltr"
									>
										{{ item.hash }}
									</code>
									<span class="rounded-full border border-border/70 bg-background/60 px-2.5 py-0.5 text-xs font-bold text-foreground">
										{{ item.year }}
									</span>
								</div>
								<span class="font-mono text-[11px] text-muted-foreground" dir="ltr">
									{{ owner.name }}
								</span>
							</div>

							<h3 class="mt-3 text-base font-bold text-foreground">
								{{ item.title }}
							</h3>
							<p class="mt-1.5 text-sm leading-relaxed text-muted-foreground">
								{{ item.detail }}
							</p>
						</article>
					</li>
				</ol>
			</section>
		</RevealOnScroll>

		<!-- 03 · CONTRIBUTING.md — Principles -->
		<RevealOnScroll>
			<section id="about-principles" class="scroll-mt-24" aria-labelledby="about-principles-heading">
				<div class="flex flex-wrap items-center gap-2.5">
					<span class="font-mono text-xs font-bold tracking-[0.14em] text-primary">03</span>
					<span
						class="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/80 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-muted-foreground"
						dir="ltr"
					>
						<Icon name="lucide:list-checks" class="size-3 text-primary" aria-hidden="true" />
						{{ t("about.principles.file") }}
					</span>
				</div>

				<h2
					id="about-principles-heading"
					class="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
				>
					{{ t("about.principles.heading") }}
				</h2>

				<ul class="mt-6 grid gap-3 sm:grid-cols-2">
					<li
						v-for="(item, i) in principles"
						:key="i"
						class="about-principle-card flex items-start gap-3.5 rounded-2xl border border-border bg-card p-4"
						:class="i === principles.length - 1 && principles.length % 2 === 1 ? 'sm:col-span-2' : ''"
					>
						<span
							class="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 font-mono text-[11px] font-bold text-primary"
							aria-hidden="true"
						>
							{{ String(i + 1).padStart(2, "0") }}
						</span>
						<span class="text-sm leading-relaxed text-muted-foreground">
							{{ item }}
						</span>
					</li>
				</ul>
			</section>
		</RevealOnScroll>

		<!-- 04 · git status — What I am focused on right now -->
		<RevealOnScroll>
			<section id="about-now" class="scroll-mt-24" aria-labelledby="about-now-heading">
				<div class="flex flex-wrap items-center gap-2.5">
					<span class="font-mono text-xs font-bold tracking-[0.14em] text-primary">04</span>
					<span
						class="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/80 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-muted-foreground"
						dir="ltr"
					>
						<Icon name="lucide:terminal" class="size-3 text-primary" aria-hidden="true" />
						{{ t("about.now.file") }}
					</span>
				</div>

				<h2
					id="about-now-heading"
					class="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
				>
					{{ t("about.now.heading") }}
				</h2>

				<div class="mt-5 overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
					<div class="flex items-center justify-between border-b border-border/70 bg-muted/40 px-4 py-2.5" dir="ltr">
						<p class="font-mono text-xs text-muted-foreground">
							<span class="text-primary">$</span>
							{{ " " }}{{ t("about.now.prompt") }}
						</p>
						<div class="flex items-center gap-1.5" aria-hidden="true">
							<span class="size-2 rounded-full bg-[var(--destructive)]/70" />
							<span class="size-2 rounded-full bg-[var(--warning)]/75" />
							<span class="size-2 rounded-full bg-[var(--chart-3)]/75" />
						</div>
					</div>

					<div class="space-y-1 px-4 py-4 font-mono text-[13px] leading-relaxed" dir="ltr">
						<p class="text-foreground">{{ t("about.now.branch") }}</p>
						<p class="text-muted-foreground">{{ t("about.now.tracking") }}</p>
						<p class="mt-3 text-xs text-muted-foreground">{{ t("about.now.hint") }}</p>
						<div class="mt-2 space-y-1">
							<div
								v-for="item in nowItems"
								:key="item.file"
								class="flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-lg px-2 py-1 transition-colors hover:bg-muted/40"
							>
								<span
									class="w-24 shrink-0 text-end text-xs font-semibold"
									:class="item.status === 'modified'
										? 'text-primary'
										: 'text-[var(--chart-3)]'"
								>
									{{ statusLabel(item.status) }}
								</span>
								<NuxtLink
									v-if="item.file.includes('posts')"
									:to="localePath('/blog')"
									class="inline-flex items-center gap-1 text-foreground underline decoration-primary/40 underline-offset-4 hover:text-primary"
								>
									{{ item.file }}
									<Icon name="lucide:arrow-up-right" class="size-3.5 text-primary" aria-hidden="true" />
								</NuxtLink>
								<span v-else class="text-foreground">{{ item.file }}</span>
							</div>
						</div>
					</div>
				</div>
			</section>
		</RevealOnScroll>
	</div>
</template>

<style scoped>
.about-story-card {
	background:
		radial-gradient(
			ellipse at 100% 0%,
			color-mix(in srgb, var(--amb-1) 90%, transparent),
			transparent 60%
		),
		var(--card);
	box-shadow: 0 12px 32px rgb(0 0 0 / 5%);
}

.about-commit-card,
.about-principle-card {
	transition:
		transform 220ms cubic-bezier(0.2, 0.8, 0.2, 1),
		border-color 220ms ease,
		box-shadow 220ms ease;
}

.about-commit-card:hover,
.about-principle-card:hover {
	transform: translateY(-3px);
	border-color: color-mix(in srgb, var(--primary) 35%, var(--border));
	box-shadow: 0 14px 30px rgb(0 0 0 / 8%);
}

@media (prefers-reduced-motion: reduce) {
	.about-commit-card,
	.about-principle-card {
		transition: none;
		transform: none;
	}
}
</style>
