<script setup lang="ts">
import type { SkillItem } from "./SkillsGrid.vue";

const { t } = useI18n();
const localePath = useLocalePath();

const props = defineProps<{
	allSkills: SkillItem[];
	selectedKeys: string[];
}>();

const emit = defineEmits<{
	"update:selectedKeys": [keys: string[]];
}>();

const presets: { id: "speedrun" | "saas" | "nix"; keys: string[] }[] = [
	{
		id: "speedrun",
		keys: ["frontend:Vue 3", "frontend:Nuxt", "frontend:TypeScript", "frontend:Tailwind CSS", "design:Figma"],
	},
	{
		id: "saas",
		keys: ["frontend:Nuxt", "frontend:TypeScript", "frontend:Pinia", "backend:Node.js", "backend:REST APIs", "devops:Docker"],
	},
	{
		id: "nix",
		keys: ["tools:NixOS", "tools:Linux", "tools:Shell scripting", "tools:Git", "tools:Neovim"],
	},
];

const selectedSkills = computed(() => {
	const map = new Map<string, SkillItem>();
	for (const s of props.allSkills) {
		map.set(`${s.category}:${s.name}`, s);
	}
	return props.selectedKeys
		.map((key) => ({ key, skill: map.get(key) }))
		.filter((entry): entry is { key: string; skill: SkillItem } => Boolean(entry.skill));
});

const avgScore = computed(() => {
	if (!selectedSkills.value.length) return 0;
	const sum = selectedSkills.value.reduce((acc, entry) => acc + entry.skill.level, 0);
	return Math.round(sum / selectedSkills.value.length);
});

const contactLocation = computed(() => ({
	path: localePath("/contact"),
	query: selectedSkills.value.length
		? { stack: selectedSkills.value.map((s) => s.skill.name).join(",") }
		: undefined,
}));

function applyPreset(keys: string[]) {
	const valid = new Set(props.allSkills.map((s) => `${s.category}:${s.name}`));
	emit(
		"update:selectedKeys",
		keys.filter((k) => valid.has(k)),
	);
}

function removeKey(key: string) {
	emit(
		"update:selectedKeys",
		props.selectedKeys.filter((k) => k !== key),
	);
}
</script>

<template>
	<section class="mb-12" aria-labelledby="skills-builder-heading">
		<RevealOnScroll>
			<div class="skills-builder rounded-3xl border border-border bg-card p-5 sm:p-6">
				<div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
					<div>
						<p class="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
							<Icon name="lucide:layers-3" class="size-3.5" aria-hidden="true" />
							{{ t("skillsPage.builder.eyebrow") }}
						</p>
						<h2 id="skills-builder-heading" class="mt-1 text-lg font-bold tracking-tight text-foreground">
							{{ t("skillsPage.builder.heading") }}
						</h2>
						<p class="mt-0.5 text-xs text-muted-foreground">
							{{ t("skillsPage.builder.hint") }}
						</p>
					</div>

					<!-- Preset loadouts -->
					<div class="flex flex-wrap items-center gap-2">
						<button
							v-for="preset in presets"
							:key="preset.id"
							type="button"
							class="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/70 px-3 py-1.5 text-xs font-semibold text-foreground transition-all hover:-translate-y-0.5 hover:border-primary/45 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
							@click="applyPreset(preset.keys)"
						>
							<Icon name="lucide:wand-sparkles" class="size-3 text-primary" aria-hidden="true" />
							{{ t(`skillsPage.builder.presets.${preset.id}`) }}
						</button>
					</div>
				</div>

				<!-- Selected tray -->
				<div class="mt-5 rounded-2xl border border-border/70 bg-background/50 p-4">
					<p v-if="!selectedSkills.length" class="text-xs text-muted-foreground">
						{{ t("skillsPage.builder.empty") }}
					</p>

					<div v-else class="space-y-4">
						<div class="flex flex-wrap gap-2">
							<button
								v-for="entry in selectedSkills"
								:key="entry.key"
								type="button"
								class="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-foreground transition-colors hover:border-destructive/50 hover:bg-destructive/10"
								@click="removeKey(entry.key)"
							>
								<Icon
									v-if="entry.skill.icon"
									:name="entry.skill.icon"
									class="size-3.5 text-primary"
									aria-hidden="true"
								/>
								<span>{{ entry.skill.name }}</span>
								<Icon name="lucide:x" class="size-3 text-muted-foreground" aria-hidden="true" />
							</button>
						</div>

						<div class="flex flex-wrap items-center justify-between gap-4 border-t border-border/60 pt-3.5">
							<div class="flex min-w-[12rem] flex-1 items-center gap-3">
								<span class="shrink-0 text-xs font-semibold text-muted-foreground">
									{{ t("skillsPage.builder.scoreLabel") }}
								</span>
								<div class="h-2 max-w-[12rem] flex-1 overflow-hidden rounded-full bg-border/60" aria-hidden="true">
									<span
										class="block h-full rounded-full bg-primary transition-all duration-300"
										:style="{ width: `${avgScore}%` }"
									/>
								</div>
								<span class="font-mono text-xs font-bold text-primary" dir="ltr">
									{{ avgScore }}%
								</span>
							</div>

							<div class="flex items-center gap-2">
								<button
									type="button"
									class="rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:border-border hover:text-foreground"
									@click="emit('update:selectedKeys', [])"
								>
									{{ t("skillsPage.builder.clear") }}
								</button>
								<NuxtLink
									:to="contactLocation"
									class="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
								>
									{{ t("skillsPage.builder.cta") }}
									<Icon name="lucide:arrow-right" class="size-3.5 rtl:rotate-180" aria-hidden="true" />
								</NuxtLink>
							</div>
						</div>
					</div>
				</div>
			</div>
		</RevealOnScroll>
	</section>
</template>

<style scoped>
.skills-builder {
	background:
		radial-gradient(
			ellipse at 95% 0%,
			color-mix(in srgb, var(--amb-2) 85%, transparent),
			transparent 55%
		),
		var(--card);
}
</style>
