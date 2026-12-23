<script setup lang="ts">
import { useAutoAnimate } from "@formkit/auto-animate/vue";

const { t, locale } = useI18n();

export interface SkillItem {
	name: string;
	icon?: string;
	level: number;
	learning?: boolean;
	note?: string;
	featured?: boolean;
	category: string; // filter key
}

const props = defineProps<{
	items: SkillItem[];
	activeFilter: string;
	searchQuery: string;
	sortBy: "default" | "level";
	selectedKeys: string[];
}>();

const emit = defineEmits<{
	toggleSkill: [skill: SkillItem];
}>();

const filtered = computed(() => {
	let list =
		props.activeFilter === "all"
			? props.items
			: props.items.filter((s) => s.category === props.activeFilter);

	const q = props.searchQuery.trim().toLocaleLowerCase(locale.value);
	if (q) {
		list = list.filter((s) =>
			`${s.name} ${s.note ?? ""} ${s.category}`
				.toLocaleLowerCase(locale.value)
				.includes(q),
		);
	}

	if (props.sortBy === "level") {
		return [...list].sort((a, b) => b.level - a.level);
	}
	return list;
});

const showGrouped = computed(
	() =>
		props.activeFilter === "all" &&
		props.sortBy === "default" &&
		!props.searchQuery.trim(),
);

const isSelected = (skill: SkillItem) =>
	props.selectedKeys.includes(`${skill.category}:${skill.name}`);

// @formkit/auto-animate — respects prefers-reduced-motion automatically
const [gridRef] = useAutoAnimate();
</script>

<template>
	<div>
		<p
			v-if="!filtered.length"
			class="rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center text-sm text-muted-foreground"
		>
			{{ t("skillsPage.filter.noResults") }}
		</p>

		<!-- Grouped view when "all" is active with default sorting and no search -->
		<template v-else-if="showGrouped">
			<div
				v-for="group in Object.entries(
					filtered.reduce<Record<string, SkillItem[]>>((acc, s) => {
						(acc[s.category] ??= []).push(s);
						return acc;
					}, {})
				)"
				:key="group[0]"
				class="mb-10"
			>
				<div class="mb-4 flex items-center gap-3">
					<h2 class="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
						{{ t(`skillsPage.filter.${group[0]}`) }}
					</h2>
					<span class="rounded-full border border-border/70 bg-card px-2 py-0.5 font-mono text-[10px] font-bold text-muted-foreground">
						{{ group[1].length }}
					</span>
					<span class="h-px flex-1 bg-border/60" aria-hidden="true" />
				</div>
				<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
					<SkillCard
						v-for="skill in group[1]"
						:key="`${skill.category}-${skill.name}`"
						v-bind="skill"
						:selected="isSelected(skill)"
						@toggle="emit('toggleSkill', skill)"
					/>
				</div>
			</div>
		</template>

		<!-- Flat filtered / sorted view — animated grid -->
		<template v-else>
			<div
				ref="gridRef"
				class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
			>
				<SkillCard
					v-for="skill in filtered"
					:key="`${skill.category}-${skill.name}`"
					v-bind="skill"
					:selected="isSelected(skill)"
					@toggle="emit('toggleSkill', skill)"
				/>
			</div>
		</template>
	</div>
</template>
