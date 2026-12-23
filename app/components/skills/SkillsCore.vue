<script setup lang="ts">
import type { SkillItem } from "./SkillsGrid.vue";

const { t } = useI18n();

const props = defineProps<{
	items: SkillItem[];
	selectedKeys: string[];
}>();

const emit = defineEmits<{
	toggleSkill: [skill: SkillItem];
}>();

const coreSkills: { name: string; category: string }[] = [
	{ name: "Vue 3", category: "frontend" },
	{ name: "Nuxt", category: "frontend" },
	{ name: "TypeScript", category: "frontend" },
	{ name: "Tailwind CSS", category: "frontend" },
	{ name: "NixOS", category: "tools" },
	{ name: "Node.js", category: "backend" },
];

const core = computed(() =>
	coreSkills
		.map((cs) =>
			props.items.find(
				(s) => s.name === cs.name && s.category === cs.category,
			),
		)
		.filter(Boolean) as SkillItem[],
);

const isSelected = (skill: SkillItem) =>
	props.selectedKeys.includes(`${skill.category}:${skill.name}`);
</script>

<template>
	<section v-if="core.length" class="mb-12" aria-labelledby="skills-core-heading">
		<RevealOnScroll>
			<div class="mb-5 flex flex-wrap items-baseline justify-between gap-2">
				<div>
					<p class="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
						01 · {{ t("skillsPage.core.heading") }}
					</p>
					<h2 id="skills-core-heading" class="mt-1 text-xl font-bold tracking-tight text-foreground">
						{{ t("skillsPage.core.subtitle") }}
					</h2>
				</div>
			</div>

			<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
				<SkillCard
					v-for="skill in core"
					:key="`core-${skill.category}-${skill.name}`"
					v-bind="skill"
					:featured="true"
					:selected="isSelected(skill)"
					@toggle="emit('toggleSkill', skill)"
				/>
			</div>
		</RevealOnScroll>
	</section>
</template>
