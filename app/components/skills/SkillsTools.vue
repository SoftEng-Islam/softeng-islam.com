<script setup lang="ts">
const { t } = useI18n();

const paused = ref(false);

// Daily tools — intentionally not from content collection (these are environment/workflow tools, not skills)
const rowOne = [
	{ name: "Neovim", icon: "simple-icons:neovim" },
	{ name: "Zed", icon: "simple-icons:zedindustries" },
	{ name: "Kitty", icon: "simple-icons:kitty" },
	{ name: "Git", icon: "simple-icons:git" },
	{ name: "GitHub", icon: "simple-icons:github" },
	{ name: "pnpm", icon: "simple-icons:pnpm" },
	{ name: "Nix", icon: "simple-icons:nixos" },
];

const rowTwo = [
	{ name: "devenv", icon: "simple-icons:nixos" },
	{ name: "direnv", icon: "material-symbols:terminal" },
	{ name: "Figma", icon: "simple-icons:figma" },
	{ name: "Hyprland", icon: "material-symbols:window" },
	{ name: "Cloudflare", icon: "simple-icons:cloudflare" },
	{ name: "Vercel", icon: "simple-icons:vercel" },
	{ name: "Postman", icon: "simple-icons:postman" },
];
</script>

<template>
	<section class="mt-16 border-t border-border/60 pt-10" aria-labelledby="skills-tools-heading">
		<RevealOnScroll>
			<div class="mb-6 flex flex-wrap items-center justify-between gap-3">
				<h2 id="skills-tools-heading" class="text-lg font-bold tracking-tight text-foreground">
					{{ t("skillsPage.tools.heading") }}
				</h2>

				<button
					type="button"
					class="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary/45 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
					:aria-pressed="paused"
					@click="paused = !paused"
				>
					<Icon :name="paused ? 'lucide:play' : 'lucide:pause'" class="size-3.5" aria-hidden="true" />
					{{ paused ? t("skillsPage.tools.play") : t("skillsPage.tools.pause") }}
				</button>
			</div>
		</RevealOnScroll>

		<div class="space-y-3 overflow-hidden" :class="{ 'skills-marquee--paused': paused }">
			<NuxtMarquee
				:pause-on-hover="true"
				:play="!paused"
				:gradient="false"
				direction="left"
				class="[--duration:34s]"
			>
				<div
					v-for="tool in rowOne"
					:key="tool.name"
					class="mx-2.5 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
				>
					<Icon :name="tool.icon" class="size-4 shrink-0 text-primary" aria-hidden="true" />
					{{ tool.name }}
				</div>
			</NuxtMarquee>

			<NuxtMarquee
				:pause-on-hover="true"
				:play="!paused"
				:gradient="false"
				direction="right"
				class="[--duration:38s]"
			>
				<div
					v-for="tool in rowTwo"
					:key="tool.name"
					class="mx-2.5 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
				>
					<Icon :name="tool.icon" class="size-4 shrink-0 text-primary" aria-hidden="true" />
					{{ tool.name }}
				</div>
			</NuxtMarquee>
		</div>
	</section>
</template>

<style scoped>
.skills-marquee--paused :deep(.animate-marquee),
.skills-marquee--paused :deep([class*="marquee"]) {
	animation-play-state: paused !important;
}
</style>
