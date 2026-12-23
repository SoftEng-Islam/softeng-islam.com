<script setup lang="ts">
import { profileImages } from "~/data/profileImages";

const { t } = useI18n();
const { owner } = useAppConfig();

const configRows = computed(() => [
	{ key: "user.name", value: owner.name },
	{ key: "user.email", value: owner.email, href: `mailto:${owner.email}` },
	{ key: "user.location", value: owner.location },
	{ key: "user.languages", value: owner.languages.join(" · ") },
	{ key: "user.availability", value: t("about.facts.availability") },
]);

const linkIcons: Record<string, string> = {
	github: "simple-icons:github",
	website: "lucide:globe",
	linkedin: "simple-icons:linkedin",
	x: "simple-icons:x",
	youtube: "simple-icons:youtube",
	facebook: "simple-icons:facebook",
};

const socialLinks = computed(() =>
	Object.entries(owner.links)
		.filter(([, href]) => href)
		.map(([key, href]) => ({
			key,
			href,
			icon: linkIcons[key] ?? "lucide:link",
		})),
);
</script>

<template>
	<aside class="flex flex-col gap-6">
		<img
			:src="profileImages.about"
			:alt="t('resume.photoAlt')"
			width="800"
			height="1000"
			class="aspect-[4/5] w-full max-w-[220px] self-center rounded-3xl object-cover ring-1 ring-primary/20 sm:self-start"
		/>

		<!-- `git config --list` card -->
		<div class="overflow-hidden rounded-2xl border bg-card shadow-sm">
			<p
				class="border-b border-border/70 bg-muted/40 px-4 py-2.5 font-mono text-xs text-muted-foreground"
				dir="ltr"
			>
				<span class="text-emerald-600 dark:text-emerald-400">$</span>
				{{ t("about.sidebar.prompt") }}
			</p>
			<dl class="space-y-2 px-4 py-4 font-mono text-xs" dir="ltr">
				<div
					v-for="row in configRows"
					:key="row.key"
					class="flex items-baseline justify-between gap-4"
				>
					<dt class="shrink-0 text-muted-foreground">{{ row.key }}</dt>
					<dd class="text-end font-medium text-foreground">
						<a
							v-if="row.href"
							:href="row.href"
							class="break-all text-primary hover:underline"
							>{{ row.value }}</a
						>
						<template v-else>{{ row.value }}</template>
					</dd>
				</div>
			</dl>
			<div
				v-if="socialLinks.length"
				class="flex flex-wrap gap-2 border-t border-border/70 px-4 py-3"
			>
				<a
					v-for="link in socialLinks"
					:key="link.key"
					:href="link.href"
					target="_blank"
					rel="noopener noreferrer"
					:aria-label="link.key"
					class="inline-flex size-8 items-center justify-center rounded-lg border border-border/70 text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				>
					<Icon :name="link.icon" class="size-4" aria-hidden="true" />
				</a>
			</div>
		</div>
	</aside>
</template>
