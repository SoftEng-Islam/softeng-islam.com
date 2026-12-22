// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite";
import { useNuxt } from "nuxt/kit";

const umamiConfigured = Boolean(
	(process.env.NUXT_UMAMI_ID || process.env.NUXT_PUBLIC_UMAMI_ID) &&
	(process.env.NUXT_UMAMI_HOST || process.env.NUXT_PUBLIC_UMAMI_HOST),
);
const configuredSiteUrl = process.env.NUXT_PUBLIC_SITE_URL?.trim();

if (process.env.NODE_ENV === "production" && !configuredSiteUrl) {
	throw new Error(
		"Set NUXT_PUBLIC_SITE_URL to the production HTTPS origin before building.",
	);
}

const siteUrl = configuredSiteUrl
	? new URL(configuredSiteUrl)
	: new URL("http://localhost:3000");

if (
	siteUrl.pathname !== "/" ||
	siteUrl.search ||
	siteUrl.hash ||
	(process.env.NODE_ENV === "production" && siteUrl.protocol !== "https:")
) {
	throw new Error(
		"NUXT_PUBLIC_SITE_URL must be an origin (for example https://portfolio.example).",
	);
}

export default defineNuxtConfig({
	// ─── Core ────────────────────────────────────────────────
	compatibilityDate: "2025-07-15",
	devtools: { enabled: true },

	modules: [
		// Order matters: i18n and SEO (which includes the sitemap) must come before content.
		"@nuxtjs/i18n",
		"@nuxtjs/seo",
		"@nuxt/content",

		// Everything else, alphabetical
		"@comark/nuxt",
		"@formkit/auto-animate/nuxt",
		"@jasy/nuxt",
		"@nuxt/a11y",
		"@nuxt/eslint",
		"@nuxt/fonts",
		"@nuxt/hints",
		"@nuxt/icon",
		"@nuxt/image",
		"@nuxt/ui",
		"@nuxtjs/color-mode",
		"@pinia/nuxt",
		"@vueuse/nuxt",
		"nuxt-calendly",
		"nuxt-easy-lightbox",
		"nuxt-marquee",
		"nuxt-security",
		"nuxt-studio",
		...(umamiConfigured ? ["nuxt-umami"] : []),
		"nuxt-vitalizer",
		"shadcn-nuxt",
	],

	app: {
		baseURL: process.env.NUXT_APP_BASE_URL || "/",
		pageTransition: { name: "page", mode: "out-in" },
	},
	css: ["~/assets/css/main.css", "katex/dist/katex.min.css"],
	routeRules: {
		"/": { prerender: true },
		"/ar": { prerender: true },
	},
	runtimeConfig: {
		databaseUrl: process.env.DATABASE_URL || "./db.sqlite",
		jwtPrivateKey: process.env.JWT_PRIVATE_KEY || "",
		public: {
			support: {
				buyMeACoffeeUrl: "",
				cardCheckoutUrl: "",
				githubSponsorsUrl: "",
				instapayUrl: "",
				koFiUrl: "",
				patreonUrl: "",
			},
		},
	},
	site: {
		url: siteUrl.origin,
		name: "Islam Ahmed",
		description:
			"Freelance web developer and UI/UX designer with 8+ years of experience building accessible Vue and Nuxt products. Based in Greater Cairo, available worldwide.",
		defaultLocale: "en",
		trailingSlash: true,
	},

	// ─── Module options (alphabetical) ───────────────────────
	colorMode: { classSuffix: "", preference: "dark", fallback: "dark" },

	components: {
		dirs: [
			// Recursive scan. Names follow the folder path:
			// home/Hero.vue -> <HomeHero>, app/Navbar.vue -> <AppNavbar>
			{
				path: "~/components",
				pattern: "**/*.{vue,ts,tsx,js,jsx,mts,mjs}",
				pathPrefix: false,
				// shadcn-nuxt registers ui/ itself; prose/ and app/ have their own entries below
				ignore: ["ui/**", "prose/**", "app/**"],
			},
			// app/ components keep the App prefix (<AppBreadcrumb>)
			{
				path: "~/components/app",
				prefix: "App",
			},
			// Override MDC prose components (e.g. ProseImg.vue)
			{
				path: "~/components/prose",
				pathPrefix: false,
				prefix: "",
				global: true,
				priority: 10,
			},
		],
	},

	content: {
		build: {
			markdown: {
				remarkPlugins: { "remark-math": {} },
				rehypePlugins: { "rehype-katex": {} },
				highlight: {
					theme: { default: "github-light", dark: "github-dark" },
					langs: [
						"bash",
						"css",
						"html",
						"json",
						"md",
						"nix",
						"ts",
						"vue",
						"yaml",
					],
				},
			},
		},
	},

	eslint: {
		config: {
			stylistic: false,
		},
	},

	fonts: {
		defaults: {
			styles: ["normal", "italic"],
			subsets: [
				"arabic",
				"cyrillic",
				"cyrillic-ext",
				"greek",
				"greek-ext",
				"latin",
				"latin-ext",
				"vietnamese",
			],
		},
		experimental: {
			processCSSVariables: true,
		},
		families: [
			{ name: "DM Sans", provider: "google" },
			{ name: "IBM Plex Sans Arabic", provider: "google" },
			{ name: "JetBrains Mono", provider: "google" },
			{ name: "Space Grotesk", provider: "google" },
		],
	},

	i18n: {
		defaultLocale: "en",
		strategy: "prefix_except_default",
		locales: [
			{
				code: "ar",
				language: "ar-EG",
				name: "العربية",
				dir: "rtl",
				file: "ar.json",
			},
			{
				code: "en",
				language: "en-US",
				name: "English",
				dir: "ltr",
				file: "en.json",
			},
			{
				code: "fr",
				language: "fr-FR",
				name: "Français",
				dir: "ltr",
				file: "fr.json",
			},
		],
		detectBrowserLanguage: {
			useCookie: true,
			cookieKey: "i18n_redirected",
			redirectOn: "root",
		},
	},

	icon: {
		// Finds icons written as literal names in your components.
		// Icons that come from content/data/*.yml are dynamic, so they load
		// from the server bundle (the default), not from this scan.
		clientBundle: { scan: true },
	},

	ogImage: {
		enabled: false,
		zeroRuntime: true, // Disables dynamic server-side image generation
	},

	robots: { robotsTxt: false },

	security: {
		headers: {
			contentSecurityPolicy: {
				// Nuxt Content uses SQLite WASM for client-side collection queries.
				"script-src": [
					"'self'",
					"https:",
					"'unsafe-inline'",
					"'strict-dynamic'",
					"'nonce-{{nonce}}'",
					"'wasm-unsafe-eval'",
				],
			},
		},
	},

	shadcn: {
		/**
		 * Prefix for all the imported component.
		 * @default "Ui"
		 */
		prefix: "",
		/**
		 * Directory that the component lives in.
		 * Will respect the Nuxt aliases.
		 * @link https://nuxt.com/docs/api/nuxt-config#alias
		 * @default "@/components/ui"
		 */
		componentDir: "@/components/ui",
	},

	sitemap: {
		sources: ["/api/__sitemap__/content"],
	},

	// ─── Build ───────────────────────────────────────────────
	vite: {
		plugins: [tailwindcss()],
		optimizeDeps: {
			include: ["@unhead/schema-org/vue", "rehype-katex", "remark-math"],
		},
		dev: {
			sourcemap: {
				css: false,
			},
		},
	},

	hooks: {
		"modules:done": () => {
			useNuxt().hook("vite:extendConfig", (config) => {
				const optimizeDeps = config.optimizeDeps;
				if (optimizeDeps && Array.isArray(optimizeDeps.include)) {
					optimizeDeps.include = optimizeDeps.include.filter(
						(entry) => !entry.startsWith("@nuxtjs/mdc > "),
					);
				}
			});
		},
		"vite:extendConfig"(config) {
			const include = config.optimizeDeps?.include;
			if (include) {
				config.optimizeDeps!.include = include.filter(
					(d) => !d.startsWith("@nuxtjs/mdc >"),
				);
			}
		},
	},
});
