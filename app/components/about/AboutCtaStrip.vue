<script setup lang="ts">
const { t } = useI18n();
const localePath = useLocalePath();
</script>

<template>
	<div class="mt-16 border-t border-border/60 pt-10">
		<RevealOnScroll>
			<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				<div>
					<p class="font-mono text-xs text-muted-foreground" dir="ltr">
						<span class="text-emerald-600 dark:text-emerald-400">$</span>
						{{ t("about.cta.command") }}
					</p>
					<p class="mt-2 text-sm text-muted-foreground">
						{{ t("about.cta.text") }}
					</p>
				</div>
				<NuxtLink
					:to="localePath('/contact')"
					class="home-button home-button--primary shrink-0"
				>
					<Icon name="lucide:git-pull-request" class="size-4" aria-hidden="true" />
					{{ t("about.cta.link") }}
				</NuxtLink>
			</div>
		</RevealOnScroll>
	</div>
</template>
