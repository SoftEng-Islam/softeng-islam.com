<script setup lang="ts">
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "~/components/ui/card";

const { t } = useI18n();
const { support } = useAppConfig();

useSeoMeta({
	title: () => t("support.seoTitle"),
	description: () => t("support.description"),
	ogTitle: () => t("support.seoTitle"),
	ogDescription: () => t("support.description"),
});

const methodIcons: Record<string, string> = {
	paypal: "simple-icons:paypal",
	kofi: "simple-icons:kofi",
	buymeacoffee: "simple-icons:buymeacoffee",
	patreon: "simple-icons:patreon",
	"github-sponsors": "simple-icons:github",
	wise: "simple-icons:wise",
	revolut: "simple-icons:revolut",
	cashapp: "simple-icons:cashapp",
	venmo: "simple-icons:venmo",
	"bank-transfer": "lucide:landmark",
	"vodafone-cash": "simple-icons:vodafone",
	stripe: "simple-icons:stripe",
};

function methodIcon(id: string): string {
	return methodIcons[id] ?? "lucide:wallet";
}

const coinIcons: Record<string, string> = {
	btc: "simple-icons:bitcoin",
	eth: "simple-icons:ethereum",
	usdt: "simple-icons:tether",
	bnb: "simple-icons:bnbchain",
};

function coinIcon(id: string): string {
	return coinIcons[id] ?? "lucide:bitcoin";
}

const copiedId = ref<string | null>(null);

async function copyText(id: string, text: string) {
	try {
		await navigator.clipboard.writeText(text);
		copiedId.value = id;
		setTimeout(() => {
			copiedId.value = null;
		}, 2000);
	} catch {
		// clipboard unavailable
	}
}
</script>

<template>
	<div class="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24">
		<RevealOnScroll>
			<header class="mx-auto max-w-2xl text-center">
				<p
					class="text-sm font-semibold tracking-[0.16em] text-primary uppercase"
				>
					{{ t("support.eyebrow") }}
				</p>
				<h1
					class="mt-3 text-3xl font-bold tracking-tight sm:text-4xl"
				>
					{{ t("support.title") }}
				</h1>
				<p class="mt-4 leading-relaxed text-muted-foreground">
					{{ t("support.description") }}
				</p>
			</header>
		</RevealOnScroll>

		<RevealOnScroll class="mt-12">
			<h2 class="text-xl font-semibold">
				{{ t("support.methodsTitle") }}
			</h2>
			<div class="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
				<Card
					v-for="method in support.methods"
					:key="method.id"
					class="flex h-full flex-col border-border/70 bg-card/80"
				>
					<CardHeader>
						<div class="flex items-center gap-3">
							<span
								class="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"
								aria-hidden="true"
							>
								<Icon :name="methodIcon(method.id)" class="size-5" />
							</span>
							<CardTitle class="text-base">
								{{ method.name }}
							</CardTitle>
						</div>
						<CardDescription>
							{{ method.description }}
						</CardDescription>
					</CardHeader>
					<CardContent class="flex-1">
						<p
							v-if="method.details"
							class="rounded-xl bg-muted px-3 py-2 font-mono text-sm break-all"
						>
							{{ method.details }}
						</p>
					</CardContent>
					<CardFooter>
						<a
							v-if="method.url"
							:href="method.url"
							target="_blank"
							rel="noopener noreferrer"
							class="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
						>
							{{ t("support.continue") }}
							<Icon
								name="lucide:arrow-up-right"
								class="size-4"
								aria-hidden="true"
							/>
						</a>
						<span
							v-else
							class="inline-flex items-center rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground"
						>
							{{ t("support.notActive") }}
						</span>
					</CardFooter>
				</Card>
			</div>
		</RevealOnScroll>

		<RevealOnScroll
			v-if="support.crypto?.length"
			class="mt-12"
		>
			<h2 class="text-xl font-semibold">
				{{ t("support.cryptoTitle") }}
			</h2>
			<p class="mt-2 text-sm text-muted-foreground">
				{{ t("support.cryptoHint") }}
			</p>
			<div class="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
				<Card
					v-for="coin in support.crypto"
					:key="coin.id"
					class="border-border/70 bg-card/80"
				>
					<CardHeader>
						<div class="flex items-center gap-3">
							<span
								class="grid size-10 shrink-0 place-items-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400"
								aria-hidden="true"
							>
								<Icon :name="coinIcon(coin.id)" class="size-5" />
							</span>
							<div>
								<CardTitle class="text-base">
									{{ coin.name }}
								</CardTitle>
								<CardDescription>
									{{ coin.symbol }} · {{ coin.network }}
								</CardDescription>
							</div>
						</div>
					</CardHeader>
					<CardContent>
						<template v-if="coin.address">
							<div class="flex items-center gap-2">
								<code
									class="min-w-0 flex-1 truncate rounded-xl bg-muted px-3 py-2 font-mono text-sm"
								>
									{{ coin.address }}
								</code>
								<button
									type="button"
									class="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border text-muted-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
									:aria-label="
										t('support.copyAddress', {
											name: coin.name,
										})
									"
									@click="copyText(coin.id, coin.address)"
								>
									<Icon
										:name="
											copiedId === coin.id
												? 'lucide:check'
												: 'lucide:copy'
										"
										class="size-4"
										:class="
											copiedId === coin.id
												? 'text-emerald-500'
												: ''
										"
										aria-hidden="true"
									/>
								</button>
							</div>
						</template>
						<span
							v-else
							class="inline-flex items-center rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground"
						>
							{{ t("support.walletComingSoon") }}
						</span>
					</CardContent>
				</Card>
			</div>
		</RevealOnScroll>

		<RevealOnScroll class="mt-12">
			<p
				class="text-center text-xs leading-relaxed text-muted-foreground"
			>
				{{ t("support.privacyNote") }}
			</p>
			<p class="mt-4 text-center text-sm text-muted-foreground">
				{{ t("support.contactPrompt") }}
				<NuxtLink
					to="/contact"
					class="font-medium text-primary hover:underline"
				>
					{{ t("support.getInTouch") }}
				</NuxtLink>
			</p>
		</RevealOnScroll>
	</div>
</template>
