<script setup lang="ts">
import { cn } from "cn";

const { t } = useI18n();

export interface FilterOption {
	key: string;
	labelKey: string;
	count: number;
}

defineProps<{
	options: FilterOption[];
	modelValue: string;
	searchQuery: string;
	sortBy: "default" | "level";
}>();

const emit = defineEmits<{
	"update:modelValue": [value: string];
	"update:searchQuery": [value: string];
	"update:sortBy": [value: "default" | "level"];
}>();
</script>

<template>
	<div
		class="sticky top-16 z-30 -mx-5 mb-8 border-b border-border/60 bg-background/90 px-5 py-3 backdrop-blur supports-backdrop-filter:bg-background/75 sm:-mx-8 sm:px-8"
		role="toolbar"
		:aria-label="t('skillsPage.filter.all')"
	>
		<div class="flex flex-col gap-3">
			<!-- Category pills -->
			<div class="flex gap-2 overflow-x-auto pb-0.5">
				<button
					v-for="opt in options"
					:key="opt.key"
					type="button"
					:aria-pressed="modelValue === opt.key"
					:class="cn(
						'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
						modelValue === opt.key
							? 'border-primary bg-primary text-primary-foreground'
							: 'border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground'
					)"
					@click="emit('update:modelValue', opt.key)"
				>
					{{ t(`skillsPage.filter.${opt.labelKey}`) }}
					<span
						:class="cn(
							'rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none',
							modelValue === opt.key
								? 'bg-primary-foreground/20 text-primary-foreground'
								: 'bg-muted text-muted-foreground'
						)"
						aria-hidden="true"
					>{{ opt.count }}</span>
				</button>
			</div>

			<!-- Search + Sort controls -->
			<div class="flex flex-wrap items-center gap-2.5">
				<div class="flex h-9 min-w-[14rem] flex-1 items-center gap-2 rounded-xl border border-border bg-card px-3 text-muted-foreground focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20">
					<Icon name="lucide:search" class="size-3.5 shrink-0" aria-hidden="true" />
					<input
						:value="searchQuery"
						type="search"
						:placeholder="t('skillsPage.filter.searchPlaceholder')"
						:aria-label="t('skillsPage.filter.searchPlaceholder')"
						class="w-full min-w-0 bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground/75"
						@input="emit('update:searchQuery', ($event.target as HTMLInputElement).value)"
					/>
					<button
						v-if="searchQuery"
						type="button"
						:aria-label="t('skillsPage.filter.clearSearch')"
						class="text-muted-foreground hover:text-foreground"
						@click="emit('update:searchQuery', '')"
					>
						<Icon name="lucide:x" class="size-3.5" aria-hidden="true" />
					</button>
				</div>

				<div class="inline-flex rounded-xl border border-border bg-card p-0.5">
					<button
						type="button"
						class="rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors"
						:class="sortBy === 'default' ? 'bg-accent text-foreground' : 'text-muted-foreground hover:text-foreground'"
						:aria-pressed="sortBy === 'default'"
						@click="emit('update:sortBy', 'default')"
					>
						{{ t("skillsPage.filter.sortDefault") }}
					</button>
					<button
						type="button"
						class="rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors"
						:class="sortBy === 'level' ? 'bg-accent text-foreground' : 'text-muted-foreground hover:text-foreground'"
						:aria-pressed="sortBy === 'level'"
						@click="emit('update:sortBy', 'level')"
					>
						{{ t("skillsPage.filter.sortLevel") }}
					</button>
				</div>
			</div>
		</div>
	</div>
</template>
