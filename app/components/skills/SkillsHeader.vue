<script setup lang="ts">
import type { SkillItem } from "./SkillsGrid.vue";
import { skillLevelKey } from "~/composables/useSkillLevel";

const { t } = useI18n();

const props = defineProps<{
	skills: SkillItem[];
	selectedKeys: string[];
}>();

const emit = defineEmits<{
	toggleSkill: [skill: SkillItem];
	selectCategory: [category: string];
}>();

const totalCount = computed(() => props.skills.length);
const expertCount = computed(
	() => props.skills.filter((s) => !s.learning && s.level >= 88).length,
);
const learningCount = computed(
	() => props.skills.filter((s) => s.learning).length,
);

// Deterministic initial skill for SSR/hydration safety; randomized on user click
const spotlightIndex = ref(0);
const isRolling = ref(false);
let rollTimer: ReturnType<typeof setTimeout> | null = null;

const spotlightSkill = computed<SkillItem | undefined>(
	() => props.skills[spotlightIndex.value] ?? props.skills[0],
);

const isSpotlightSelected = computed(() => {
	const s = spotlightSkill.value;
	if (!s) return false;
	return props.selectedKeys.includes(`${s.category}:${s.name}`);
});

function rollRandomSkill() {
	if (props.skills.length <= 1) return;
	let next = spotlightIndex.value;
	while (next === spotlightIndex.value) {
		next = Math.floor(Math.random() * props.skills.length);
	}
	spotlightIndex.value = next;
	isRolling.value = true;
	if (rollTimer) clearTimeout(rollTimer);
	rollTimer = setTimeout(() => {
		isRolling.value = false;
	}, 450);
}

onBeforeUnmount(() => {
	if (rollTimer) clearTimeout(rollTimer);
});
</script>

<template>
	<section class="mb-12" aria-labelledby="skills-hero-heading">
		<div class="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
			<!-- Left column: Hero copy + stats + Roll button -->
			<div>
				<div class="flex flex-wrap items-center gap-2.5">
					<span
						class="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/80 px-3 py-1 font-mono text-xs font-semibold text-primary"
						dir="ltr"
					>
						<Icon name="lucide:cpu" class="size-3.5" aria-hidden="true" />
						{{ t("skillsPage.header.eyebrow") }}
					</span>
					<span class="rounded-full border border-border/70 bg-card/60 px-2.5 py-1 font-mono text-[11px] font-medium text-muted-foreground">
						{{ t("skillsPage.header.totalLabel", { count: totalCount }) }}
					</span>
					<span class="rounded-full border border-primary/25 bg-primary/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-primary">
						{{ t("skillsPage.header.expertLabel", { count: expertCount }) }}
					</span>
					<span
						v-if="learningCount > 0"
						class="inline-flex items-center gap-1.5 rounded-full border border-warning/30 bg-warning/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-warning"
					>
						<span class="size-1.5 rounded-full bg-warning" aria-hidden="true" />
						{{ t("skillsPage.header.learningLabel", { count: learningCount }) }}
					</span>
				</div>

				<h1
					id="skills-hero-heading"
					class="df-gradient-text mt-4 text-4xl font-extrabold tracking-tight sm:text-6xl"
				>
					{{ t("skillsPage.header.h1") }}
				</h1>

				<p class="skills-hero__tagline mt-3 max-w-xl">
					{{ t("skillsPage.header.tagline") }}
				</p>

				<div class="mt-6 flex flex-wrap items-center gap-3">
					<button
						type="button"
						class="home-button home-button--primary cursor-pointer"
						@click="rollRandomSkill"
					>
						<Icon
							name="lucide:dices"
							class="size-4 transition-transform duration-300"
							:class="isRolling ? 'rotate-180 scale-110' : ''"
							aria-hidden="true"
						/>
						{{ t("skillsPage.header.rollButton") }}
					</button>
				</div>
			</div>

			<!-- Right column: Interactive Random Skill Spotlight Card -->
			<div v-if="spotlightSkill" class="skills-spotlight relative overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-md">
				<span class="skills-spotlight__ring" aria-hidden="true" />

				<div class="relative z-10">
					<div class="flex items-center justify-between gap-2">
						<span class="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
							<Icon name="lucide:sparkles" class="size-3.5" aria-hidden="true" />
							{{ t("skillsPage.header.spotlightEyebrow") }}
						</span>

						<button
							type="button"
							class="rounded-full border border-border/70 bg-background/60 px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
							@click="emit('selectCategory', spotlightSkill.category)"
						>
							{{ t(`skillsPage.filter.${spotlightSkill.category}`) }}
						</button>
					</div>

					<div class="mt-5 flex items-center gap-4">
						<div class="flex size-14 shrink-0 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-primary">
							<Icon v-if="spotlightSkill.icon" :name="spotlightSkill.icon" class="size-7" aria-hidden="true" />
							<span v-else class="text-lg font-extrabold">{{ spotlightSkill.name[0] }}</span>
						</div>

						<div class="min-w-0 flex-1">
							<div class="flex items-baseline justify-between gap-2">
								<h2 class="truncate text-xl font-extrabold tracking-tight text-foreground">
									{{ spotlightSkill.name }}
								</h2>
								<span class="font-mono text-xs font-bold text-primary" dir="ltr">
									{{ spotlightSkill.level }}%
								</span>
							</div>
							<p class="mt-0.5 text-xs font-semibold text-muted-foreground">
								{{ t(`skillsPage.levels.${skillLevelKey(spotlightSkill.level, spotlightSkill.learning)}`) }}
							</p>
							<div class="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-border/60" aria-hidden="true">
								<span
									class="block h-full rounded-full transition-all duration-500"
									:class="spotlightSkill.learning ? 'bg-warning' : 'bg-primary'"
									:style="{ width: `${spotlightSkill.level}%` }"
								/>
							</div>
						</div>
					</div>

					<p
						v-if="spotlightSkill.note"
						class="mt-4 text-sm leading-relaxed text-muted-foreground"
					>
						{{ spotlightSkill.note }}
					</p>

					<div class="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-4">
						<button
							type="button"
							class="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/70 px-3.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary/45 hover:text-primary"
							:aria-pressed="isSpotlightSelected"
							@click="emit('toggleSkill', spotlightSkill)"
						>
							<Icon :name="isSpotlightSelected ? 'lucide:check' : 'lucide:plus'" class="size-3.5 text-primary" aria-hidden="true" />
							{{ spotlightSkill.name }}
						</button>

						<button
							type="button"
							class="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/10"
							@click="rollRandomSkill"
						>
							<Icon name="lucide:refresh-cw" class="size-3.5" :class="isRolling ? 'animate-spin' : ''" aria-hidden="true" />
							{{ t("skillsPage.header.rerollButton") }}
						</button>
					</div>
				</div>
			</div>
		</div>
	</section>
</template>

<style scoped>
.skills-hero__tagline {
	color: var(--muted-foreground);
	font-size: clamp(1rem, 1.4vw, 1.15rem);
	line-height: 1.75;
}

.skills-spotlight {
	background:
		radial-gradient(
			ellipse at 100% 0%,
			color-mix(in srgb, var(--primary) 13%, transparent),
			transparent 60%
		),
		var(--card);
}

.skills-spotlight__ring {
	position: absolute;
	inset-block-start: -4.5rem;
	inset-inline-end: -4.5rem;
	width: 12rem;
	aspect-ratio: 1;
	border: 1px dashed color-mix(in srgb, var(--primary) 24%, transparent);
	border-radius: 50%;
	pointer-events: none;
}
</style>
