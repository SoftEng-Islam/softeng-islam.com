<script setup lang="ts">
import type { SkillItem } from "~/components/skills/SkillsGrid.vue";
import type { FilterOption } from "~/components/skills/SkillsFilter.vue";

const { t, locale } = useI18n();
const localePath = useLocalePath();

useSeoMeta({
	title: () => t("skillsPage.seo.title"),
	description: () => t("skillsPage.seo.description"),
	ogTitle: () => t("skillsPage.seo.title"),
	ogDescription: () => t("skillsPage.seo.description"),
});

// ── Map YAML stem/order → filter key ────────────────────────
const stemToFilter: Record<string, string> = {
	"1": "frontend",
	"2": "data",
	"3": "design",
	"4": "tools",
	"5": "backend",
	"6": "devops",
	"7": "testing",
	"8": "ai",
};

// ── Skill notes (not in YAML, localized across en/ar/fr) ────
const notes: Record<string, Record<string, string>> = {
	en: {
		"frontend:Vue 3": "Component composition, Composables, SSR and SSG via Nuxt",
		"frontend:Nuxt": "Full-stack apps, content sites, API routes, Nuxt Content",
		"frontend:TypeScript": "Strict mode, generics, Zod schemas, full type coverage",
		"frontend:Tailwind CSS": "Utility-first, custom design systems, v4 @theme blocks",
		"frontend:shadcn-vue": "Customised component library on top of Reka UI",
		"frontend:Pinia": "State management, composable stores, SSR hydration",
		"tools:Git": "Conventional commits, branching strategy, monorepos",
		"tools:NixOS": "Flake-based config, reproducible desktops with Hyprland",
		"tools:Shell scripting": "Bash/Zsh automation scripts, dotfile management",
		"tools:Linux": "Daily driver for 8+ years, system administration",
		"backend:Node.js": "REST APIs, server-side rendering, CLI tooling",
		"design:Figma": "Component libraries, auto-layout, design tokens",
		"devops:GitHub Actions": "CI/CD pipelines, automated testing and deploys",
		"devops:Vercel": "Edge deployments, preview URLs, environment config",
	},
	ar: {
		"frontend:Vue 3": "تركيب المكوّنات والـ Composables والـ SSR عبر Nuxt",
		"frontend:Nuxt": "تطبيقات متكاملة ومواقع محتوى ومسارات API",
		"frontend:TypeScript": "الوضع الصارم والأنواع العامة ومخططات Zod",
		"frontend:Tailwind CSS": "نظام أدوات مساعدة وأنظمة تصميم مخصصة",
		"frontend:shadcn-vue": "مكتبة مكوّنات مخصصة فوق Reka UI",
		"frontend:Pinia": "إدارة الحالة والمخازن القابلة للتركيب",
		"tools:Git": "كوميتات منتظمة واستراتيجية تفريع وـ Monorepo",
		"tools:NixOS": "إعداد قائم على Flake وسطح مكتب Hyprland قابل للاستنساخ",
		"tools:Shell scripting": "سكريبتات أتمتة Bash/Zsh وإدارة الـ Dotfiles",
		"tools:Linux": "نظام عمل يومي لأكثر من 8 سنوات",
		"backend:Node.js": "REST APIs وعرض من طرف الخادم وأدوات CLI",
		"design:Figma": "مكتبات مكوّنات وتخطيط تلقائي ورموز تصميم",
		"devops:GitHub Actions": "خطوط CI/CD واختبار آلي ونشر تلقائي",
		"devops:Vercel": "نشر Edge وروابط معاينة وإعداد بيئات",
	},
	fr: {
		"frontend:Vue 3": "Composition de composants, Composables, SSR et SSG via Nuxt",
		"frontend:Nuxt": "Apps full-stack, sites de contenu, routes API, Nuxt Content",
		"frontend:TypeScript": "Mode strict, génériques, schémas Zod, typage complet",
		"frontend:Tailwind CSS": "Utility-first, design systems sur mesure, blocs @theme v4",
		"frontend:shadcn-vue": "Bibliothèque de composants personnalisée sur Reka UI",
		"frontend:Pinia": "Gestion d'état, stores composables et hydratation SSR",
		"tools:Git": "Commits conventionnels, stratégies de branches et monorepos",
		"tools:NixOS": "Configuration par Flakes, bureaux Hyprland reproductibles",
		"tools:Shell scripting": "Scripts d'automatisation Bash/Zsh et gestion des dotfiles",
		"tools:Linux": "Environnement quotidien depuis plus de 8 ans",
		"backend:Node.js": "API REST, rendu serveur et outils CLI",
		"design:Figma": "Bibliothèques de composants, auto-layout et design tokens",
		"devops:GitHub Actions": "Pipelines CI/CD, tests et déploiements automatisés",
		"devops:Vercel": "Déploiements Edge, aperçus PR et gestion d'environnements",
	},
};

// ── Fetch and flatten all skill groups ──────────────────────
interface RawSkillItem {
	name: string;
	icon?: string;
	level?: number;
	learning?: boolean;
}
interface RawGroup {
	stem?: string;
	order?: number;
	title?: unknown;
	items?: RawSkillItem[];
}

const { data: allSkills } = await useAsyncData(
	() => `skills-page-${locale.value}`,
	async () => {
		const groups = (await queryCollection("skills").all()) as unknown as RawGroup[];

		const flat: SkillItem[] = [];
		for (const group of groups) {
			const stem = (group.stem ?? "").replace(/^.*?(\d+).*$/, "$1");
			const category = stemToFilter[stem] ?? "tools";
			const lang = locale.value;

			for (const item of group.items ?? []) {
				const noteKey = `${category}:${item.name}`;
				flat.push({
					name: item.name,
					icon: item.icon,
					level: item.level ?? 50,
					learning: item.learning ?? false,
					category,
					note: notes[lang]?.[noteKey] ?? notes.en?.[noteKey],
				});
			}
		}
		return flat;
	},
	{ watch: [locale] },
);

const skills = computed(() => allSkills.value ?? []);

// ── Filter, search & sort state ─────────────────────────────
const filterKeys = ["all", "frontend", "backend", "data", "design", "tools", "devops", "testing", "ai"];

const filterOptions = computed<FilterOption[]>(() =>
	filterKeys
		.map((key) => ({
			key,
			labelKey: key,
			count:
				key === "all"
					? skills.value.length
					: skills.value.filter((s) => s.category === key).length,
		}))
		.filter((o) => o.count > 0),
);

const activeFilter = ref("all");
const searchQuery = ref("");
const sortBy = ref<"default" | "level">("default");
const selectedKeys = ref<string[]>([]);

watch(locale, () => {
	activeFilter.value = "all";
});

function toggleSkill(skill: SkillItem) {
	const key = `${skill.category}:${skill.name}`;
	if (selectedKeys.value.includes(key)) {
		selectedKeys.value = selectedKeys.value.filter((k) => k !== key);
	} else {
		selectedKeys.value = [...selectedKeys.value, key];
	}
}

function selectCategoryFromSpotlight(category: string) {
	activeFilter.value = category;
	document.getElementById("skills-explorer")?.scrollIntoView({ behavior: "smooth" });
}
</script>

<template>
	<div class="skills-page">
		<div class="skills-page__backdrop" aria-hidden="true" />

		<div class="mx-auto max-w-6xl px-5 pb-20 pt-10 sm:px-8 lg:pt-14">
			<!-- Hero + Interactive Random Skill Spotlight -->
			<SkillsHeader
				:skills="skills"
				:selected-keys="selectedKeys"
				@toggle-skill="toggleSkill"
				@select-category="selectCategoryFromSpotlight"
			/>

			<!-- Core stack highlight -->
			<SkillsCore
				:items="skills"
				:selected-keys="selectedKeys"
				@toggle-skill="toggleSkill"
			/>

			<!-- Currently exploring -->
			<SkillsLearning
				:items="skills"
				:selected-keys="selectedKeys"
				@toggle-skill="toggleSkill"
			/>

			<!-- Interactive Dream Stack Builder -->
			<SkillsStackBuilder
				v-model:selected-keys="selectedKeys"
				:all-skills="skills"
			/>

			<!-- Sticky filter + search + sort bar -->
			<div id="skills-explorer" class="scroll-mt-20">
				<SkillsFilter
					v-model="activeFilter"
					v-model:search-query="searchQuery"
					v-model:sort-by="sortBy"
					:options="filterOptions"
				/>

				<!-- Skill grid with auto-animate -->
				<RevealOnScroll>
					<SkillsGrid
						:items="skills"
						:active-filter="activeFilter"
						:search-query="searchQuery"
						:sort-by="sortBy"
						:selected-keys="selectedKeys"
						@toggle-skill="toggleSkill"
					/>
				</RevealOnScroll>
			</div>

			<!-- Dual-track daily tools marquee -->
			<SkillsTools />

			<!-- Signature CTA card -->
			<div class="mt-16">
				<RevealOnScroll>
					<div class="skills-cta-card relative overflow-hidden rounded-3xl border border-border p-6 sm:p-8">
						<span class="skills-cta-card__ring" aria-hidden="true" />
						<div class="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
							<p class="max-w-lg text-lg font-semibold leading-snug text-foreground sm:text-xl">
								{{ t("skillsPage.cta.text") }}
							</p>
							<div class="flex flex-wrap items-center gap-3 shrink-0">
								<NuxtLink
									:to="localePath('/contact')"
									class="home-button home-button--primary"
								>
									{{ t("skillsPage.cta.link") }}
									<Icon name="lucide:arrow-right" class="size-4 rtl:rotate-180" aria-hidden="true" />
								</NuxtLink>
								<NuxtLink
									:to="localePath('/projects')"
									class="home-button home-button--secondary"
								>
									{{ t("skillsPage.usage.linkLabel") }}
								</NuxtLink>
							</div>
						</div>
					</div>
				</RevealOnScroll>
			</div>
		</div>
	</div>
</template>

<style scoped>
.skills-page {
	position: relative;
	isolation: isolate;
	overflow-x: clip;
	background:
		radial-gradient(
			ellipse at 85% 6%,
			color-mix(in srgb, var(--primary) 7%, transparent),
			transparent 34rem
		),
		radial-gradient(
			ellipse at 8% 18%,
			var(--amb-1),
			transparent 30rem
		);
}

.skills-page__backdrop {
	position: absolute;
	inset: 0 0 auto 0;
	z-index: -1;
	height: 36rem;
	opacity: 0.25;
	background-image:
		linear-gradient(
			to right,
			color-mix(in srgb, var(--border) 28%, transparent) 1px,
			transparent 1px
		),
		linear-gradient(
			to bottom,
			color-mix(in srgb, var(--border) 28%, transparent) 1px,
			transparent 1px
		);
	background-size: 52px 52px;
	mask-image: radial-gradient(ellipse at 65% 25%, black, transparent 70%);
	pointer-events: none;
}

.skills-cta-card {
	background:
		radial-gradient(
			ellipse at 95% 10%,
			color-mix(in srgb, var(--primary) 14%, transparent),
			transparent 55%
		),
		linear-gradient(
			120deg,
			color-mix(in srgb, var(--card) 90%, var(--primary) 10%),
			var(--card) 65%
		);
	box-shadow: 0 18px 42px rgb(0 0 0 / 7%);
}

.skills-cta-card__ring {
	position: absolute;
	inset-block-start: -7rem;
	inset-inline-end: -5rem;
	width: 17rem;
	aspect-ratio: 1;
	border: 1px dashed color-mix(in srgb, var(--primary) 24%, transparent);
	border-radius: 50%;
	pointer-events: none;
	animation: skills-cta-orbit 48s linear infinite;
}

@keyframes skills-cta-orbit {
	to {
		transform: rotate(1turn);
	}
}

@media (prefers-reduced-motion: reduce) {
	.skills-cta-card__ring {
		animation: none;
	}
}
</style>
