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

const learning = computed(() => props.items.filter((s) => s.learning));
const isSelected = (skill: SkillItem) =>
	props.selectedKeys.includes(`${skill.category}:${skill.name}`);
</script>

<template>
	<section
		v-if="learning.length"
		class="mb-12 rounded-3xl border border-warning/30 bg-warning/5 p-6"
		aria-labelledby="skills-learning-heading"
	>
		<RevealOnScroll>
			<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
				<div class="flex items-center gap-2.5">
					<span
						class="inline-block size-2.5 animate-pulse rounded-full bg-warning"
						aria-hidden="true"
					/>
					<h2 id="skills-learning-heading" class="text-sm font-bold uppercase tracking-widest text-warning">
						{{ t("skillsPage.learning.heading") }}
					</h2>
				</div>
				<span class="rounded-full border border-warning/30 bg-warning/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-warning">
					{{ t("skillsPage.learning.badge") }}
				</span>
			</div>

			<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
				<SkillCard
					v-for="skill in learning"
					:key="`learning-${skill.category}-${skill.name}`"
					v-bind="skill"
					:selected="isSelected(skill)"
					@toggle="emit('toggleSkill', skill)"
				/>
			</div>
		</RevealOnScroll>
	</section>
</template>
