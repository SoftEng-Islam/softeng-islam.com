<script setup lang="ts">
import { profileImages } from "~/data/profileImages";

const { t } = useI18n();
const { owner } = useAppConfig();
const firstName = computed(() => owner.name.split(" ")[0]);

// ─── Map card: Cairo coords + visitor distance via IP lookup ───
const CAIRO = { lat: 30.0444, lon: 31.2357 };
const MAP_SRC =
	"https://www.openstreetmap.org/export/embed.html?bbox=31.05%2C29.92%2C31.42%2C30.18&layer=mapnik&marker=30.0444%2C31.2357";

const distanceKm = ref<number | null>(null);
const mapState = ref<"loading" | "done" | "error">("loading");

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

// ─── Name card: robot voice via SpeechSynthesis ───
const canSpeak = ref(false);

function speak() {
	if (!canSpeak.value) return;
	const utterance = new SpeechSynthesisUtterance(firstName.value);
	utterance.lang = "en-US";
	utterance.rate = 0.85;
	window.speechSynthesis.cancel();
	window.speechSynthesis.speak(utterance);
}

onMounted(async () => {
	canSpeak.value = "speechSynthesis" in window;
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
</script>

<template>
	<section :aria-label="t('about.cards.eyebrow')" class="mb-12">
		<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

			<!-- Hero card -->
			<div
				class="relative overflow-hidden rounded-2xl border bg-card shadow-sm sm:col-span-2 lg:col-span-3"
			>
				<div class="flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
					<img
						:src="profileImages.about"
						:alt="t('resume.photoAlt')"
						width="800"
						height="1000"
						class="aspect-[4/5] w-32 shrink-0 self-center rounded-2xl object-cover ring-1 ring-primary/20 sm:self-start"
					/>
					<div class="min-w-0">
						<p class="font-mono text-xs font-semibold uppercase tracking-widest text-primary">
							@{{ owner.handle }}
						</p>
						<p class="df-gradient-text mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
							{{ owner.name }}
						</p>
						<p class="mt-1 text-sm font-medium text-foreground">{{ owner.title }}</p>
						<p class="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
							{{ t("about.cards.hero.context") }}
						</p>
						<p class="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
							<span class="home-status-dot" aria-hidden="true" />
							<span class="font-medium text-foreground">{{ t("about.cards.hero.nowLabel") }}</span>
							{{ t("about.cards.hero.now") }}
						</p>
					</div>
				</div>
			</div>

			<!-- Map card -->
			<div class="flex flex-col rounded-2xl border bg-card p-5 shadow-sm">
				<p class="flex items-center gap-2 text-sm font-semibold text-foreground">
					<Icon name="lucide:map-pin" class="size-4 text-primary" aria-hidden="true" />
					{{ t("about.cards.map.title") }}
				</p>
				<div class="mt-3 overflow-hidden rounded-xl border border-border/70">
					<iframe
						:src="MAP_SRC"
						class="h-44 w-full"
						loading="lazy"
						referrerpolicy="no-referrer-when-downgrade"
						:title="t('about.cards.map.title')"
					/>
				</div>
				<p class="mt-3 text-sm leading-relaxed text-muted-foreground">
					{{ mapText }}
				</p>
			</div>

			<!-- Vitals card -->
			<div class="rounded-2xl border bg-card p-5 shadow-sm">
				<p class="flex items-center gap-2 text-sm font-semibold text-foreground">
					<Icon name="lucide:heart-pulse" class="size-4 text-primary" aria-hidden="true" />
					{{ t("about.cards.vitals.title") }}
				</p>
				<dl class="mt-3 flex flex-col gap-2 text-sm">
					<div class="flex items-baseline justify-between gap-4">
						<dt class="text-muted-foreground">{{ t("about.cards.vitals.genderLabel") }}</dt>
						<dd class="font-medium text-foreground">{{ t("about.cards.vitals.genderValue") }}</dd>
					</div>
					<div class="flex items-baseline justify-between gap-4">
						<dt class="text-muted-foreground">{{ t("about.cards.vitals.ageLabel") }}</dt>
						<dd class="font-medium text-foreground">{{ t("about.cards.vitals.ageValue") }}</dd>
					</div>
					<div class="flex items-baseline justify-between gap-4">
						<dt class="text-muted-foreground">{{ t("about.cards.vitals.statusLabel") }}</dt>
						<dd class="font-medium text-foreground">{{ t("about.cards.vitals.statusValue") }}</dd>
					</div>
				</dl>
			</div>

			<!-- Name card -->
			<div class="flex flex-col rounded-2xl border bg-card p-5 shadow-sm">
				<p class="flex items-center gap-2 text-sm font-semibold text-foreground">
					<Icon name="lucide:bot" class="size-4 text-primary" aria-hidden="true" />
					{{ t("about.cards.name.label") }}
				</p>
				<p class="df-gradient-text mt-3 text-3xl font-extrabold tracking-tight">
					{{ firstName }}
				</p>
				<button
					type="button"
					:disabled="!canSpeak"
					class="mt-4 inline-flex w-fit items-center gap-2 rounded-full border border-border/70 px-3.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
					@click="speak"
				>
					<Icon name="lucide:audio-lines" class="size-3.5" aria-hidden="true" />
					{{ canSpeak ? t("about.cards.name.button") : t("about.cards.name.unsupported") }}
				</button>
			</div>

			<!-- nixxin card -->
			<div class="rounded-2xl border bg-card p-5 shadow-sm">
				<p class="flex items-center gap-2 text-sm font-semibold text-foreground">
					<Icon name="lucide:terminal" class="size-4 text-primary" aria-hidden="true" />
					nixxin
				</p>
				<p class="mt-3 text-sm leading-relaxed text-muted-foreground">
					{{ t("about.cards.nixxin.body") }}
				</p>
			</div>

			<!-- Height card -->
			<div class="rounded-2xl border bg-card p-5 shadow-sm">
				<p class="flex items-center gap-2 text-sm font-semibold text-foreground">
					<Icon name="lucide:ruler" class="size-4 text-primary" aria-hidden="true" />
					{{ t("about.cards.height.title") }}
				</p>
				<p class="mt-3 text-sm leading-relaxed text-muted-foreground">
					{{ t("about.cards.height.body") }}
				</p>
			</div>

			<!-- Famous stuff card -->
			<div class="rounded-2xl border bg-card p-5 shadow-sm sm:col-span-2 lg:col-span-1">
				<p class="flex items-center gap-2 text-sm font-semibold text-foreground">
					<Icon name="lucide:trophy" class="size-4 text-primary" aria-hidden="true" />
					{{ t("about.cards.famous.title") }}
				</p>
				<p class="mt-3 text-sm leading-relaxed text-muted-foreground">
					{{ t("about.cards.famous.body") }}
				</p>
			</div>

			<!-- PC card -->
			<div class="rounded-2xl border bg-card p-5 shadow-sm">
				<p class="flex items-center gap-2 text-sm font-semibold text-foreground">
					<Icon name="lucide:fan" class="about-pc-fan size-4 text-primary" aria-hidden="true" />
					{{ t("about.cards.pc.title") }}
				</p>
				<p class="mt-3 text-sm leading-relaxed text-muted-foreground">
					{{ t("about.cards.pc.body") }}
				</p>
			</div>

			<!-- Interests card -->
			<div class="rounded-2xl border bg-card p-5 shadow-sm">
				<p class="flex items-center gap-2 text-sm font-semibold text-foreground">
					<Icon name="lucide:cat" class="size-4 text-primary" aria-hidden="true" />
					{{ t("about.cards.interests.title") }}
				</p>
				<ul class="mt-3 flex flex-wrap gap-2">
					<li class="inline-flex items-center gap-1.5 rounded-full border border-border/70 px-3 py-1 text-xs font-medium text-muted-foreground">
						<Icon name="lucide:cat" class="size-3.5 text-primary" aria-hidden="true" />
						{{ t("about.cards.interests.cat") }}
					</li>
					<li class="inline-flex items-center gap-1.5 rounded-full border border-border/70 px-3 py-1 text-xs font-medium text-muted-foreground">
						<Icon name="lucide:wand-sparkles" class="size-3.5 text-primary" aria-hidden="true" />
						{{ t("about.cards.interests.hp") }}
					</li>
					<li class="inline-flex items-center gap-1.5 rounded-full border border-border/70 px-3 py-1 text-xs font-medium text-muted-foreground">
						<Icon name="lucide:palette" class="size-3.5 text-primary" aria-hidden="true" />
						{{ t("about.cards.interests.purple") }}
					</li>
				</ul>
			</div>

		</div>
	</section>
</template>

<style scoped>
.about-pc-fan {
	animation: about-fan-spin 5s linear infinite;
	transform-origin: center;
}

@keyframes about-fan-spin {
	to {
		transform: rotate(360deg);
	}
}

@media (prefers-reduced-motion: reduce) {
	.about-pc-fan {
		animation: none;
	}
}
</style>
