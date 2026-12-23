<script setup lang="ts">
import { cn } from "cn";
import { skillDots, skillLevelKey } from "~/composables/useSkillLevel";

const { t } = useI18n();

const props = withDefaults(
	defineProps<{
		name: string;
		icon?: string;
		level: number;
		learning?: boolean;
		note?: string;
		featured?: boolean;
		selected?: boolean;
		selectable?: boolean;
	}>(),
	{
		icon: undefined,
		learning: false,
		note: undefined,
		featured: false,
		selected: false,
		selectable: true,
	},
);

const emit = defineEmits<{
	toggle: [];
}>();

const dots = computed(() => skillDots(props.level, props.learning));
const levelKey = computed(() => skillLevelKey(props.level, props.learning));
</script>

<template>
	<component
		:is="selectable ? 'button' : 'div'"
		:type="selectable ? 'button' : undefined"
		:aria-pressed="selectable ? selected : undefined"
		:class="cn(
			'skill-card group relative flex w-full flex-col gap-3 rounded-2xl border p-4 text-start transition-all duration-200',
			'bg-card hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg',
			selectable && 'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
			featured && !selected && 'border-primary/30 bg-primary/5',
			selected && 'border-primary bg-primary/10 ring-1 ring-primary/30 shadow-md'
		)"
		@click="selectable ? emit('toggle') : undefined"
	>
		<!-- Icon + name + selection/XP badge -->
		<div class="flex items-center justify-between gap-2.5">
			<div class="flex min-w-0 items-center gap-3">
				<div
					:class="cn(
						'flex size-9 shrink-0 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-105',
						selected || featured
							? 'border-primary/30 bg-primary/15 text-primary'
							: learning
								? 'border-warning/30 bg-warning/10 text-warning'
								: 'border-border/70 bg-muted/60 text-muted-foreground group-hover:border-primary/30 group-hover:bg-primary/10 group-hover:text-primary'
					)"
					aria-hidden="true"
				>
					<Icon v-if="icon" :name="icon" class="size-5" />
					<span v-else class="text-xs font-bold">{{ name[0] }}</span>
				</div>
				<span class="truncate text-sm font-bold leading-tight text-foreground">
					{{ name }}
				</span>
			</div>

			<div class="flex shrink-0 items-center gap-1.5">
				<span
					class="rounded-md border border-border/60 bg-background/60 px-1.5 py-0.5 font-mono text-[10px] font-bold text-muted-foreground"
					dir="ltr"
				>
					{{ level }}%
				</span>
				<span
					v-if="selectable"
					:class="cn(
						'inline-flex size-5 items-center justify-center rounded-full border text-[10px] transition-all',
						selected
							? 'border-primary bg-primary text-primary-foreground'
							: 'border-border/70 bg-background/60 text-muted-foreground opacity-60 group-hover:border-primary/40 group-hover:text-primary group-hover:opacity-100'
					)"
					aria-hidden="true"
				>
					<Icon :name="selected ? 'lucide:check' : 'lucide:plus'" class="size-3" />
				</span>
			</div>
		</div>

		<!-- XP bar + level dots + label -->
		<div class="space-y-1.5">
			<div class="h-1.5 w-full overflow-hidden rounded-full bg-border/60" aria-hidden="true">
				<span
					:class="cn(
						'block h-full rounded-full transition-all duration-500',
						learning ? 'bg-warning' : 'bg-primary'
					)"
					:style="{ width: `${Math.min(100, Math.max(8, level))}%` }"
				/>
			</div>

			<div class="flex items-center justify-between gap-2">
				<div class="flex items-center gap-2">
					<span class="flex gap-0.5" :aria-label="t(`skillsPage.levels.${levelKey}`)">
						<span
							v-for="d in 4"
							:key="d"
							:class="cn(
								'inline-block size-1.5 rounded-full transition-colors',
								d <= dots
									? (learning ? 'bg-warning' : 'bg-primary')
									: 'bg-border'
							)"
						/>
					</span>
					<span
						:class="cn(
							'text-[11px] font-semibold',
							learning ? 'text-warning' : 'text-muted-foreground'
						)"
					>
						{{ t(`skillsPage.levels.${levelKey}`) }}
					</span>
				</div>
			</div>
		</div>

		<!-- Note -->
		<p v-if="note" class="text-xs leading-relaxed text-muted-foreground">
			{{ note }}
		</p>
	</component>
</template>

<style scoped>
@media (prefers-reduced-motion: reduce) {
	.skill-card {
		transition: none;
		transform: none;
	}
}
</style>
