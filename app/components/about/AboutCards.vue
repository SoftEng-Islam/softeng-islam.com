<script setup lang="ts">
const { t, locale } = useI18n();
const localePath = useLocalePath();

// ─── Map card: Cairo coords + live Cairo clock + visitor distance via IP lookup ───
const CAIRO = { lat: 30.0444, lon: 31.2357 };
const MAP_SRC =
	"https://www.openstreetmap.org/export/embed.html?bbox=31.05%2C29.92%2C31.42%2C30.18&layer=mapnik&marker=30.0444%2C31.2357";

const distanceKm = ref<number | null>(null);
const mapState = ref<"loading" | "done" | "error">("loading");
const locationView = ref<"radar" | "map">("radar");
const cairoTime = ref("");

function updateCairoTime() {
	try {
		cairoTime.value = new Intl.DateTimeFormat(locale.value, {
			timeZone: "Africa/Cairo",
			hour: "2-digit",
			minute: "2-digit",
			second: "2-digit",
		}).format(new Date());
	} catch {
		cairoTime.value = "";
	}
}

function haversineKm(aLat: number, aLon: number, bLat: number, bLon: number): number {
	const R = 6371;
	const dLat = ((bLat - aLat) * Math.PI) / 180;
	const dLon = ((bLon - aLon) * Math.PI) / 180;
	const s =
		Math.sin(dLat / 2) ** 2 +
		Math.cos((aLat * Math.PI) / 180) *
			Math.cos((bLat * Math.PI) / 180) *
			Math.sin(dLon / 2) ** 2;
	return 2 * R * Math.asin(Math.sqrt(s));
}

const mapText = computed(() => {
	if (mapState.value === "done" && distanceKm.value !== null) {
		return t("about.cards.map.distance", { km: distanceKm.value });
	}
	return t(`about.cards.map.${mapState.value}`);
});

// ─── PC fan interactive mode ───
const turboFans = ref(false);

let clockInterval: ReturnType<typeof setInterval> | null = null;

onMounted(async () => {
	updateCairoTime();
	clockInterval = setInterval(updateCairoTime, 1000);

	try {
		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), 5000);
		const res = await fetch("https://ipwho.is/", { signal: controller.signal });
		clearTimeout(timer);
		const data = await res.json();
		if (data?.success && typeof data.latitude === "number" && typeof data.longitude === "number") {
			distanceKm.value = Math.round(
				haversineKm(CAIRO.lat, CAIRO.lon, data.latitude, data.longitude),
			);
			mapState.value = "done";
		} else {
			mapState.value = "error";
		}
	} catch {
		mapState.value = "error";
	}
});

onBeforeUnmount(() => {
	if (clockInterval) clearInterval(clockInterval);
});
</script>

<template>
	<section :aria-label="t('about.cards.eyebrow')">
		<div class="mb-5 flex items-center justify-between gap-4">
			<p class="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
				00 / {{ t("about.cards.eyebrow") }}
			</p>
			<span class="h-px flex-1 bg-border/60" aria-hidden="true" />
		</div>

		<RevealOnScroll>
			<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
				<!-- Card 1 (2 cols): Cairo Radar / Map & Live Time -->
				<article class="about-bento-card about-bento-card--tint-1 flex flex-col sm:col-span-2 lg:col-span-2">
					<div class="flex flex-wrap items-center justify-between gap-3">
						<div class="flex items-center gap-2.5">
							<span class="about-bento-icon" aria-hidden="true">
								<Icon name="lucide:map-pin" class="size-4" />
							</span>
							<h2 class="text-sm font-bold text-foreground">
								{{ t("about.cards.map.title") }}
							</h2>
						</div>

						<div class="flex flex-wrap items-center gap-2">
							<span
								v-if="cairoTime"
								class="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/60 px-2.5 py-1 font-mono text-[11px] text-muted-foreground"
							>
								<Icon name="lucide:clock-3" class="size-3 text-primary" aria-hidden="true" />
								<span>{{ t("about.header.cairoTime") }}:</span>
								<strong class="text-foreground">{{ cairoTime }}</strong>
							</span>

							<div
								class="inline-flex rounded-full border border-border/70 bg-background/70 p-0.5"
								role="group"
								:aria-label="t('about.cards.map.title')"
							>
								<button
									type="button"
									class="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
									:class="locationView === 'radar'
										? 'bg-primary text-primary-foreground'
										: 'text-muted-foreground hover:text-foreground'"
									:aria-pressed="locationView === 'radar'"
									@click="locationView = 'radar'"
								>
									{{ t("about.cards.map.viewRadar") }}
								</button>
								<button
									type="button"
									class="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
									:class="locationView === 'map'
										? 'bg-primary text-primary-foreground'
										: 'text-muted-foreground hover:text-foreground'"
									:aria-pressed="locationView === 'map'"
									@click="locationView = 'map'"
								>
									{{ t("about.cards.map.viewMap") }}
								</button>
							</div>
						</div>
					</div>

					<div class="mt-4 overflow-hidden rounded-xl border border-border/70 bg-background/60">
						<!-- Custom Cairo Radar (default: fast, theme-native, works offline/CSP-safe) -->
						<div
							v-if="locationView === 'radar'"
							class="about-radar relative flex h-44 items-center justify-center overflow-hidden px-4"
						>
							<span class="about-radar__ring about-radar__ring--1" aria-hidden="true" />
							<span class="about-radar__ring about-radar__ring--2" aria-hidden="true" />
							<span class="about-radar__ring about-radar__ring--3" aria-hidden="true" />
							<span class="about-radar__sweep" aria-hidden="true" />

							<div class="relative z-10 flex flex-col items-center text-center">
								<span class="about-radar__pin">
									<Icon name="lucide:compass" class="size-5 text-primary" aria-hidden="true" />
								</span>
								<p class="mt-2.5 font-mono text-xs font-bold tracking-wider text-foreground" dir="ltr">
									30.0444° N, 31.2357° E
								</p>
								<p class="mt-0.5 text-xs text-muted-foreground">
									{{ t("about.facts.location") }}
								</p>
							</div>
						</div>

						<!-- Interactive OpenStreetMap Embed -->
						<iframe
							v-else
							:src="MAP_SRC"
							class="h-44 w-full dark:invert-[0.92] dark:hue-rotate-180 dark:contrast-90"
							loading="lazy"
							referrerpolicy="no-referrer-when-downgrade"
							:title="t('about.cards.map.title')"
						/>
					</div>

					<p class="mt-3.5 text-sm leading-relaxed text-muted-foreground">
						{{ mapText }}
					</p>
				</article>

				<!-- Card 2 (1 col): Vitals & Height (merged cleanly) -->
				<article class="about-bento-card about-bento-card--tint-2 flex flex-col justify-between">
					<div>
						<div class="flex items-center gap-2.5">
							<span class="about-bento-icon" aria-hidden="true">
								<Icon name="lucide:heart-pulse" class="size-4" />
							</span>
							<h2 class="text-sm font-bold text-foreground">
								{{ t("about.cards.vitals.title") }}
							</h2>
						</div>

						<dl class="mt-4 divide-y divide-border/60 text-sm">
							<div class="flex items-baseline justify-between gap-4 py-2.5 first:pt-0">
								<dt class="shrink-0 text-muted-foreground">{{ t("about.cards.vitals.genderLabel") }}</dt>
								<dd class="text-end font-semibold text-foreground">{{ t("about.cards.vitals.genderValue") }}</dd>
							</div>
							<div class="flex items-baseline justify-between gap-4 py-2.5">
								<dt class="shrink-0 text-muted-foreground">{{ t("about.cards.vitals.ageLabel") }}</dt>
								<dd class="font-mono text-xs font-semibold text-primary">{{ t("about.cards.vitals.ageValue") }}</dd>
							</div>
							<div class="flex items-baseline justify-between gap-4 py-2.5">
								<dt class="shrink-0 text-muted-foreground">{{ t("about.cards.height.title") }}</dt>
								<dd class="text-end font-medium text-foreground">{{ t("about.cards.height.body") }}</dd>
							</div>
							<div class="flex items-baseline justify-between gap-4 pt-2.5">
								<dt class="shrink-0 text-muted-foreground">{{ t("about.cards.vitals.statusLabel") }}</dt>
								<dd class="text-end font-medium text-foreground">{{ t("about.cards.vitals.statusValue") }}</dd>
							</div>
						</dl>
					</div>

					<span class="about-bento-bar mt-4" aria-hidden="true" />
				</article>

				<!-- Card 3 (1 col): nixxin Spotlight -->
				<article class="about-bento-card about-bento-card--tint-3 flex flex-col justify-between">
					<div>
						<div class="flex items-center justify-between gap-2">
							<div class="flex items-center gap-2.5">
								<span class="about-bento-icon" aria-hidden="true">
									<Icon name="lucide:terminal" class="size-4" />
								</span>
								<h2 class="text-sm font-bold text-foreground">
									{{ t("about.cards.nixxin.title") }}
								</h2>
							</div>
							<span class="rounded-full bg-primary/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-primary">
								NixOS
							</span>
						</div>

						<p class="mt-3.5 text-sm leading-relaxed text-muted-foreground">
							{{ t("about.cards.nixxin.body") }}
						</p>
					</div>

					<div class="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3.5">
						<div class="flex flex-wrap gap-1.5" dir="ltr">
							<span class="about-chip">Flakes</span>
							<span class="about-chip">Hyprland</span>
						</div>
						<NuxtLink
							:to="localePath('/projects')"
							class="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
						>
							{{ t("about.cards.nixxin.viewProjects") }}
							<Icon name="lucide:arrow-up-right" class="size-3.5" aria-hidden="true" />
						</NuxtLink>
					</div>
				</article>

				<!-- Card 4 (1 col): Claim to Fame -->
				<article class="about-bento-card about-bento-card--tint-1 flex flex-col justify-between">
					<div>
						<div class="flex items-center gap-2.5">
							<span class="about-bento-icon" aria-hidden="true">
								<Icon name="lucide:trophy" class="size-4" />
							</span>
							<h2 class="text-sm font-bold text-foreground">
								{{ t("about.cards.famous.title") }}
							</h2>
						</div>

						<p class="mt-3.5 text-sm leading-relaxed text-muted-foreground">
							{{ t("about.cards.famous.body") }}
						</p>
					</div>

					<span class="about-bento-bar mt-4" aria-hidden="true" />
				</article>

				<!-- Card 5 (1 col): PC Status + Side Quests (interactive RGB fan toggle) -->
				<article
					class="about-bento-card flex flex-col justify-between"
					:class="turboFans ? 'about-bento-card--rgb' : 'about-bento-card--tint-2'"
				>
					<div>
						<div class="flex items-center justify-between gap-2">
							<div class="flex items-center gap-2.5">
								<span class="about-bento-icon" aria-hidden="true">
									<Icon
										name="lucide:fan"
										class="size-4"
										:class="turboFans ? 'about-pc-fan--turbo' : 'about-pc-fan'"
									/>
								</span>
								<h2 class="text-sm font-bold text-foreground">
									{{ t("about.cards.pc.title") }}
								</h2>
							</div>
							<button
								type="button"
								:aria-pressed="turboFans"
								:title="t('about.cards.pc.fanSpeed')"
								class="inline-flex items-center gap-1 rounded-full border border-border/70 bg-background/60 px-2.5 py-0.5 font-mono text-[11px] font-semibold transition-colors hover:border-primary/45 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
								:class="turboFans ? 'border-primary/50 text-primary' : 'text-muted-foreground'"
								@click="turboFans = !turboFans"
							>
								<Icon name="lucide:sparkles" class="size-3" aria-hidden="true" />
								{{ turboFans ? t("about.cards.pc.turbo") : t("about.cards.pc.chill") }}
							</button>
						</div>

						<p class="mt-3 text-sm leading-relaxed text-muted-foreground">
							{{ t("about.cards.pc.body") }}
						</p>
					</div>

					<div class="mt-4 border-t border-border/60 pt-3.5">
						<p class="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
							{{ t("about.cards.interests.title") }}
						</p>
						<ul class="flex flex-wrap gap-1.5">
							<li class="about-chip">
								<Icon name="lucide:cat" class="size-3 text-primary" aria-hidden="true" />
								{{ t("about.cards.interests.cat") }}
							</li>
							<li class="about-chip">
								<Icon name="lucide:wand-sparkles" class="size-3 text-primary" aria-hidden="true" />
								{{ t("about.cards.interests.hp") }}
							</li>
							<li class="about-chip">
								<Icon name="lucide:palette" class="size-3 text-primary" aria-hidden="true" />
								{{ t("about.cards.interests.purple") }}
							</li>
						</ul>
					</div>
				</article>
			</div>
		</RevealOnScroll>
	</section>
</template>

<style scoped>
.about-bento-card {
	position: relative;
	overflow: hidden;
	border: 1px solid var(--border);
	border-radius: 1.35rem;
	padding: 1.35rem;
	background: var(--card);
	box-shadow: 0 12px 30px rgb(0 0 0 / 5%);
	transition:
		transform 240ms cubic-bezier(0.2, 0.8, 0.2, 1),
		border-color 240ms ease,
		box-shadow 240ms ease;
}

.about-bento-card--tint-1 {
	background:
		radial-gradient(
			ellipse at 100% 0%,
			color-mix(in srgb, var(--primary) 11%, transparent),
			transparent 60%
		),
		var(--card);
}

.about-bento-card--tint-2 {
	background:
		radial-gradient(
			ellipse at 100% 0%,
			color-mix(in srgb, var(--amb-2) 90%, transparent),
			transparent 60%
		),
		var(--card);
}

.about-bento-card--tint-3 {
	background:
		radial-gradient(
			ellipse at 100% 0%,
			color-mix(in srgb, var(--amb-3) 95%, transparent),
			transparent 60%
		),
		var(--card);
}

.about-bento-card--rgb {
	border-color: color-mix(in srgb, var(--chart-2) 45%, var(--border));
	background:
		radial-gradient(
			ellipse at 95% 5%,
			color-mix(in srgb, var(--chart-2) 18%, transparent),
			transparent 50%
		),
		radial-gradient(
			ellipse at 10% 95%,
			color-mix(in srgb, var(--chart-5) 16%, transparent),
			transparent 50%
		),
		var(--card);
}

.about-bento-card:hover {
	transform: translateY(-4px);
	border-color: color-mix(in srgb, var(--primary) 34%, var(--border));
	box-shadow: 0 20px 40px rgb(0 0 0 / 10%);
}

.about-bento-icon {
	display: grid;
	width: 2.15rem;
	aspect-ratio: 1;
	flex: 0 0 auto;
	place-items: center;
	border: 1px solid color-mix(in srgb, var(--primary) 24%, var(--border));
	border-radius: 0.7rem;
	background: color-mix(in srgb, var(--primary) 9%, var(--card));
	color: var(--primary);
	transition: transform 260ms ease;
}

.about-bento-card:hover .about-bento-icon {
	transform: rotate(-6deg) scale(1.05);
}

.about-bento-bar {
	display: block;
	width: 2.25rem;
	height: 2px;
	border-radius: 999px;
	background: linear-gradient(90deg, var(--primary), transparent);
	transition: width 260ms ease;
}

.about-bento-card:hover .about-bento-bar {
	width: 4.5rem;
}

.about-chip {
	display: inline-flex;
	align-items: center;
	gap: 0.35rem;
	border: 1px solid color-mix(in srgb, var(--border) 80%, transparent);
	border-radius: 999px;
	padding: 0.25rem 0.6rem;
	background: color-mix(in srgb, var(--background) 55%, transparent);
	color: var(--muted-foreground);
	font-size: 0.7rem;
	font-weight: 600;
}

/* Radar graphic */
.about-radar {
	background:
		linear-gradient(
			to right,
			color-mix(in srgb, var(--border) 35%, transparent) 1px,
			transparent 1px
		),
		linear-gradient(
			to bottom,
			color-mix(in srgb, var(--border) 35%, transparent) 1px,
			transparent 1px
		),
		radial-gradient(
			circle at center,
			color-mix(in srgb, var(--primary) 10%, transparent),
			transparent 70%
		);
	background-size: 28px 28px, 28px 28px, 100% 100%;
}

.about-radar__ring {
	position: absolute;
	border: 1px solid color-mix(in srgb, var(--primary) 24%, transparent);
	border-radius: 50%;
	aspect-ratio: 1;
	pointer-events: none;
}

.about-radar__ring--1 {
	width: 6.5rem;
}

.about-radar__ring--2 {
	width: 11.5rem;
	border-style: dashed;
	opacity: 0.7;
}

.about-radar__ring--3 {
	width: 16.5rem;
	opacity: 0.4;
}

.about-radar__sweep {
	position: absolute;
	width: 16.5rem;
	aspect-ratio: 1;
	border-radius: 50%;
	background: conic-gradient(
		from 0deg,
		color-mix(in srgb, var(--primary) 18%, transparent) 0deg,
		transparent 55deg,
		transparent 360deg
	);
	animation: about-fan-spin 7s linear infinite;
	pointer-events: none;
}

.about-radar__pin {
	display: grid;
	width: 2.6rem;
	aspect-ratio: 1;
	place-items: center;
	border: 1px solid color-mix(in srgb, var(--primary) 40%, transparent);
	border-radius: 50%;
	background: var(--card);
	box-shadow: 0 0 0 0.35rem color-mix(in srgb, var(--primary) 12%, transparent);
}

.about-pc-fan {
	animation: about-fan-spin 4.5s linear infinite;
	transform-origin: center;
}

.about-pc-fan--turbo {
	animation: about-fan-spin 0.65s linear infinite;
	transform-origin: center;
}

@keyframes about-fan-spin {
	to {
		transform: rotate(360deg);
	}
}

@media (prefers-reduced-motion: reduce) {
	.about-bento-card,
	.about-bento-icon,
	.about-bento-bar {
		transition: none;
		transform: none;
	}

	.about-pc-fan,
	.about-pc-fan--turbo,
	.about-radar__sweep {
		animation: none;
	}
}
</style>
