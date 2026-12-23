<script setup lang="ts">
import { profileImages } from "~/data/profileImages";

const { t } = useI18n();
const localePath = useLocalePath();
const { owner } = useAppConfig();

const firstName = computed(() => owner.name.split(" ")[0] ?? owner.name);

// ─── SpeechSynthesis: Pronounce name ───
const canSpeak = ref(false);
const isSpeaking = ref(false);

function speak() {
	if (!canSpeak.value || typeof window === "undefined") return;
	const utterance = new SpeechSynthesisUtterance(firstName.value);
	utterance.lang = "en-US";
	utterance.rate = 0.85;
	utterance.onstart = () => {
		isSpeaking.value = true;
	};
	utterance.onend = () => {
		isSpeaking.value = false;
	};
	utterance.onerror = () => {
		isSpeaking.value = false;
	};
	window.speechSynthesis.cancel();
	window.speechSynthesis.speak(utterance);
}

// ─── Interactive Terminal Tabs ───
type TerminalTab = "status" | "neofetch" | "log";
const activeTab = ref<TerminalTab>("status");

const terminalTabs: { id: TerminalTab; label: string }[] = [
	{ id: "status", label: "git status" },
	{ id: "neofetch", label: "neofetch" },
	{ id: "log", label: "git log" },
];

onMounted(() => {
	canSpeak.value = typeof window !== "undefined" && "speechSynthesis" in window;
});

onBeforeUnmount(() => {
	if (typeof window !== "undefined" && "speechSynthesis" in window) {
		window.speechSynthesis.cancel();
	}
});
</script>

<template>
	<section class="about-hero mb-14" aria-labelledby="about-hero-title">
		<div class="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
			<!-- Left column: identity, story hook, actions -->
			<div class="min-w-0">
				<div class="flex flex-wrap items-center gap-3">
					<span
						class="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/70 px-3 py-1 font-mono text-xs font-semibold text-primary"
						dir="ltr"
					>
						<Icon name="lucide:folder-git-2" class="size-3.5" aria-hidden="true" />
						{{ t("about.header.eyebrow") }}
					</span>
					<span class="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/60 px-3 py-1 text-xs font-medium text-muted-foreground">
						<span class="home-status-dot" aria-hidden="true" />
						{{ t("about.facts.availability") }}
					</span>
				</div>

				<div class="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
					<h1
						id="about-hero-title"
						class="df-gradient-text text-4xl font-extrabold tracking-tight sm:text-6xl"
					>
						{{ owner.name }}
					</h1>
					<span
						class="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 font-mono text-xs font-semibold text-primary"
						dir="ltr"
					>
						<Icon name="lucide:git-branch" class="size-3.5" aria-hidden="true" />
						@{{ owner.handle }}
					</span>
				</div>

				<p class="about-hero__role mt-2">
					{{ t("hero.role") }}
				</p>

				<p class="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
					{{ t("about.cards.hero.context") }}
				</p>

				<div class="mt-5 inline-flex max-w-full items-start gap-2.5 rounded-2xl border border-border/70 bg-card/75 px-4 py-3 text-sm text-muted-foreground shadow-xs">
					<span class="home-status-dot mt-1.5 shrink-0" aria-hidden="true" />
					<p class="leading-relaxed">
						<span class="font-semibold text-foreground">{{ t("about.cards.hero.nowLabel") }}</span>
						{{ " " }}{{ t("about.cards.hero.now") }}
					</p>
				</div>

				<!-- Actions + Pronounce name -->
				<div class="mt-7 flex flex-wrap items-center gap-3">
					<NuxtLink
						:to="localePath('/contact')"
						class="home-button home-button--primary"
					>
						{{ t("hero.cta") }}
						<Icon name="lucide:arrow-up-right" class="size-4" aria-hidden="true" />
					</NuxtLink>
					<NuxtLink
						:to="localePath('/resume')"
						class="home-button home-button--secondary"
					>
						<Icon name="lucide:file-user" class="size-4" aria-hidden="true" />
						{{ t("header.viewResume") }}
					</NuxtLink>
					<button
						type="button"
						:disabled="!canSpeak"
						:aria-pressed="isSpeaking"
						class="about-speak-btn inline-flex min-h-[2.9rem] items-center gap-2 rounded-full border border-border bg-card/70 px-4 py-2 text-xs font-semibold text-foreground transition-all hover:-translate-y-0.5 hover:border-primary/45 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
						@click="speak"
					>
						<span v-if="isSpeaking" class="about-eq" aria-hidden="true">
							<i /><i /><i />
						</span>
						<Icon v-else name="lucide:volume-2" class="size-4 text-primary" aria-hidden="true" />
						<span>
							{{
								!canSpeak
									? t("about.cards.name.unsupported")
									: isSpeaking
										? t("about.header.speaking")
										: t("about.cards.name.button")
							}}
						</span>
					</button>
				</div>
			</div>

			<!-- Right column: Portrait + Interactive Terminal -->
			<div class="about-hero__visual relative flex flex-col gap-4">
				<div class="about-hero__orbit" aria-hidden="true" />

				<!-- Portrait showcase card -->
				<div class="about-portrait-card relative flex items-center gap-4 overflow-hidden rounded-3xl border border-border/80 bg-card/90 p-4 shadow-md backdrop-blur-xs">
					<img
						:src="profileImages.about"
						:alt="t('resume.photoAlt')"
						width="800"
						height="1000"
						class="aspect-[4/5] w-28 shrink-0 rounded-2xl object-cover ring-1 ring-primary/25 sm:w-32"
					/>
					<div class="min-w-0 flex-1 space-y-2.5">
						<div class="flex flex-wrap items-center justify-between gap-2">
							<span class="font-mono text-[11px] font-semibold uppercase tracking-wider text-primary">
								{{ t("about.facts.experience") }}
							</span>
							<span class="rounded-full border border-border/70 bg-background/60 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
								{{ t("about.facts.focus") }}
							</span>
						</div>
						<p class="text-sm font-medium leading-snug text-foreground">
							"{{ t("about.terminal.commitSubject") }}"
						</p>
						<p class="flex items-center gap-1.5 text-xs text-muted-foreground">
							<Icon name="lucide:map-pin" class="size-3.5 shrink-0 text-primary" aria-hidden="true" />
							<span>{{ t("about.facts.location") }}</span>
						</p>
					</div>
				</div>

				<!-- Interactive Terminal -->
				<div class="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm">
					<div class="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 bg-muted/40 px-3.5 py-2">
						<div class="flex items-center gap-1.5" aria-hidden="true">
							<span class="size-2.5 rounded-full bg-[var(--destructive)]/75" />
							<span class="size-2.5 rounded-full bg-[var(--warning)]/80" />
							<span class="size-2.5 rounded-full bg-[var(--chart-3)]/80" />
						</div>
						<div class="flex items-center gap-1" role="tablist" aria-label="Terminal views" dir="ltr">
							<button
								v-for="tab in terminalTabs"
								:key="tab.id"
								type="button"
								role="tab"
								:aria-selected="activeTab === tab.id"
								class="rounded-md px-2 py-1 font-mono text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
								:class="activeTab === tab.id
									? 'bg-primary/15 text-primary'
									: 'text-muted-foreground hover:bg-muted hover:text-foreground'"
								@click="activeTab = tab.id"
							>
								{{ tab.label }}
							</button>
						</div>
					</div>

					<div class="min-h-[8.25rem] px-4 py-3.5 font-mono text-[12.5px] leading-relaxed" dir="ltr">
						<template v-if="activeTab === 'status'">
							<p>
								<span class="text-primary">$</span>
								{{ " " }}{{ t("about.terminal.statusPrompt") }}
							</p>
							<p class="mt-0.5 text-muted-foreground">{{ t("about.terminal.statusBranch") }}</p>
							<p class="mt-2">
								<span class="text-primary">$</span>
								{{ " " }}{{ t("about.terminal.logPrompt") }}
							</p>
							<p class="mt-0.5 text-foreground">{{ t("about.terminal.commitSubject") }}</p>
							<p class="mt-2">
								<span class="text-primary">$</span>
								{{ " " }}<span class="about-caret text-primary">▌</span>
							</p>
						</template>

						<template v-else-if="activeTab === 'neofetch'">
							<p>
								<span class="text-primary">$</span>
								{{ " " }}{{ t("about.terminal.neofetchPrompt") }}
							</p>
							<dl class="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs">
								<dt class="text-primary">{{ t("about.terminal.osLabel") }}:</dt>
								<dd class="text-foreground">{{ t("about.terminal.osValue") }}</dd>
								<dt class="text-primary">{{ t("about.terminal.stackLabel") }}:</dt>
								<dd class="text-foreground">{{ t("about.terminal.stackValue") }}</dd>
								<dt class="text-primary">{{ t("about.terminal.editorLabel") }}:</dt>
								<dd class="text-foreground">{{ t("about.terminal.editorValue") }}</dd>
							</dl>
						</template>

						<template v-else>
							<p>
								<span class="text-primary">$</span>
								{{ " " }}git log --oneline -n 3
							</p>
							<ul class="mt-2 space-y-1 text-xs">
								<li class="flex items-baseline gap-2">
									<span class="text-primary">9f2ac41</span>
									<span class="text-muted-foreground">2026 ·</span>
									<span class="truncate text-foreground">Portfolio &amp; OpenQuery</span>
								</li>
								<li class="flex items-baseline gap-2">
									<span class="text-primary">4be7d20</span>
									<span class="text-muted-foreground">2024 ·</span>
									<span class="truncate text-foreground">Published nixxin</span>
								</li>
								<li class="flex items-baseline gap-2">
									<span class="text-primary">c81f0aa</span>
									<span class="text-muted-foreground">2017 ·</span>
									<span class="truncate text-foreground">Full-time freelance</span>
								</li>
							</ul>
						</template>
					</div>
				</div>
			</div>
		</div>
	</section>
</template>

<style scoped>
.about-hero__role {
	color: var(--primary);
	font-family: Georgia, "Times New Roman", serif;
	font-size: clamp(1.2rem, 2.2vw, 1.65rem);
	font-style: italic;
	font-weight: 500;
	letter-spacing: -0.02em;
}

.about-hero__orbit {
	position: absolute;
	z-index: -1;
	inset-block-start: -2rem;
	inset-inline-end: -2rem;
	width: 16rem;
	aspect-ratio: 1;
	border: 1px dashed color-mix(in srgb, var(--primary) 26%, transparent);
	border-radius: 50%;
	pointer-events: none;
	animation: about-orbit 42s linear infinite;
}

.about-portrait-card {
	background:
		radial-gradient(
			ellipse at 100% 0%,
			color-mix(in srgb, var(--primary) 12%, transparent),
			transparent 60%
		),
		var(--card);
}

.about-caret {
	animation: about-blink 1.1s steps(1) infinite;
}

.about-eq {
	display: inline-flex;
	align-items: flex-end;
	gap: 2px;
	height: 0.9rem;
}

.about-eq i {
	display: block;
	width: 2.5px;
	border-radius: 999px;
	background: var(--primary);
	animation: about-eq 0.7s ease-in-out infinite alternate;
}

.about-eq i:nth-child(2) {
	animation-delay: 0.15s;
}

.about-eq i:nth-child(3) {
	animation-delay: 0.3s;
}

@keyframes about-eq {
	from {
		height: 25%;
	}
	to {
		height: 100%;
	}
}

@keyframes about-orbit {
	to {
		transform: rotate(1turn);
	}
}

@keyframes about-blink {
	50% {
		opacity: 0;
	}
}

@media (prefers-reduced-motion: reduce) {
	.about-hero__orbit,
	.about-caret,
	.about-eq i {
		animation: none;
	}
}
</style>
