<script setup lang="ts">
import { profileImages } from "~/data/profileImages";

const { t } = useI18n();
const { owner } = useAppConfig();

const copiedEmail = ref(false);
let copyTimeout: ReturnType<typeof setTimeout> | null = null;

async function copyEmail() {
	if (typeof navigator === "undefined" || !navigator.clipboard) return;
	try {
		await navigator.clipboard.writeText(owner.email);
		copiedEmail.value = true;
		if (copyTimeout) clearTimeout(copyTimeout);
		copyTimeout = setTimeout(() => {
			copiedEmail.value = false;
		}, 2000);
	} catch {
		copiedEmail.value = false;
	}
}

const configRows = computed(() => [
	{ key: "user.name", value: owner.name, ltr: false },
	{ key: "user.email", value: owner.email, href: `mailto:${owner.email}`, copyable: true, ltr: true },
	{ key: "user.location", value: t("about.facts.location"), ltr: false },
	{ key: "user.experience", value: t("about.facts.experience"), ltr: false },
	{ key: "user.focus", value: t("about.facts.focus"), ltr: true },
	{ key: "user.languages", value: t("about.facts.languages"), ltr: false },
]);

const linkIcons: Record<string, string> = {
	github: "simple-icons:github",
	website: "lucide:globe",
	linkedin: "simple-icons:linkedin",
	x: "simple-icons:x",
	youtube: "simple-icons:youtube",
	facebook: "simple-icons:facebook",
};

const socialLinks = computed(() =>
	Object.entries(owner.links)
		.filter(([, href]) => href)
		.map(([key, href]) => ({
			key,
			href,
			icon: linkIcons[key] ?? "lucide:link",
		})),
);

const sections = computed(() => [
	{ id: "about-story", file: t("about.story.file"), label: t("about.story.heading") },
	{ id: "about-timeline", file: t("about.timeline.file"), label: t("about.timeline.heading") },
	{ id: "about-principles", file: t("about.principles.file"), label: t("about.principles.heading") },
	{ id: "about-now", file: t("about.now.file"), label: t("about.now.heading") },
]);

const activeSection = ref("about-story");
let observer: IntersectionObserver | null = null;

onMounted(() => {
	if (typeof IntersectionObserver === "undefined") return;
	observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (entry.isIntersecting) {
					activeSection.value = entry.target.id;
				}
			}
		},
		{ rootMargin: "-20% 0px -65% 0px", threshold: 0.05 },
	);

	for (const section of sections.value) {
		const el = document.getElementById(section.id);
		if (el) observer.observe(el);
	}
});

onBeforeUnmount(() => {
	observer?.disconnect();
	if (copyTimeout) clearTimeout(copyTimeout);
});
</script>

<template>
	<aside class="flex flex-col gap-5">
		<!-- Developer Dossier (`git config --list`) -->
		<div class="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
			<div class="flex items-center gap-3 border-b border-border/70 bg-muted/30 px-4 py-3.5">
				<img
					:src="profileImages.avatar"
					:alt="t('resume.photoAlt')"
					width="128"
					height="128"
					class="size-11 shrink-0 rounded-xl object-cover ring-1 ring-primary/25"
				/>
				<div class="min-w-0 flex-1">
					<p class="truncate text-sm font-bold text-foreground">{{ owner.name }}</p>
					<p class="flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground" dir="ltr">
						<span class="home-status-dot" aria-hidden="true" />
						<span>@{{ owner.handle }}</span>
					</p>
				</div>
			</div>

			<p
				class="border-b border-border/60 bg-muted/20 px-4 py-2 font-mono text-[11px] text-muted-foreground"
				dir="ltr"
			>
				<span class="text-primary">$</span>
				{{ " " }}{{ t("about.sidebar.prompt") }}
			</p>

			<dl class="divide-y divide-border/50 px-4 py-2 text-xs">
				<div
					v-for="row in configRows"
					:key="row.key"
					class="flex items-baseline justify-between gap-3 py-2.5"
				>
					<dt class="shrink-0 font-mono text-muted-foreground" dir="ltr">
						{{ row.key }}
					</dt>
					<dd
						class="min-w-0 text-end font-medium text-foreground"
						:dir="row.ltr ? 'ltr' : undefined"
					>
						<div v-if="row.href" class="inline-flex max-w-full items-center gap-1.5">
							<a
								:href="row.href"
								class="truncate text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
							>
								{{ row.value }}
							</a>
							<button
								v-if="row.copyable"
								type="button"
								:aria-label="copiedEmail ? t('about.sidebar.copied') : t('about.sidebar.copyEmail')"
								:title="copiedEmail ? t('about.sidebar.copied') : t('about.sidebar.copyEmail')"
								class="inline-flex size-6 shrink-0 items-center justify-center rounded-md border border-border/70 bg-background/60 text-muted-foreground transition-colors hover:border-primary/45 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
								@click="copyEmail"
							>
								<Icon
									:name="copiedEmail ? 'lucide:check' : 'lucide:copy'"
									class="size-3"
									:class="copiedEmail ? 'text-[var(--chart-3)]' : ''"
									aria-hidden="true"
								/>
							</button>
						</div>
						<template v-else>{{ row.value }}</template>
					</dd>
				</div>
			</dl>

			<div
				v-if="socialLinks.length"
				class="flex flex-wrap gap-2 border-t border-border/70 bg-muted/20 px-4 py-3"
			>
				<a
					v-for="link in socialLinks"
					:key="link.key"
					:href="link.href"
					target="_blank"
					rel="noopener noreferrer"
					:aria-label="link.key"
					:title="link.key"
					class="inline-flex size-8 items-center justify-center rounded-lg border border-border/70 bg-background/60 text-muted-foreground transition-all hover:-translate-y-0.5 hover:border-primary/45 hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				>
					<Icon :name="link.icon" class="size-4" aria-hidden="true" />
				</a>
			</div>
		</div>

		<!-- Quick Section Jump Navigation -->
		<nav
			:aria-label="t('about.sidebar.onThisPage')"
			class="hidden rounded-2xl border border-border/80 bg-card/70 p-3.5 lg:block"
		>
			<p class="mb-2.5 px-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
				{{ t("about.sidebar.onThisPage") }}
			</p>
			<ul class="space-y-1">
				<li v-for="section in sections" :key="section.id">
					<a
						:href="`#${section.id}`"
						class="flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
						:class="activeSection === section.id
							? 'bg-primary/12 font-semibold text-primary'
							: 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'"
					>
						<span class="truncate">{{ section.label }}</span>
						<span class="shrink-0 font-mono text-[10px] opacity-75" dir="ltr">
							{{ section.file }}
						</span>
					</a>
				</li>
			</ul>
		</nav>
	</aside>
</template>
