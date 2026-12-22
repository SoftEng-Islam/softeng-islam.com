<script setup lang="ts">
import { joinURL, withLeadingSlash, withTrailingSlash } from "ufo";

const props = defineProps<{
	src?: string;
	alt?: string;
	width?: string | number;
	height?: string | number;
}>();

const runtimeConfig = useRuntimeConfig();

// Serve SVGs directly so @nuxt/image (IPX/Sharp) does not attempt to rasterize them
// and does not double-prefix app.baseURL onto Markdown /img/* paths.
const isSvg = computed(() => {
	const cleanPath = (props.src ?? "").split(/[?#]/)[0]?.toLowerCase() ?? "";
	return cleanPath.endsWith(".svg");
});

const directSrc = computed(() => {
	if (!props.src) return "";
	if (props.src.startsWith("/") && !props.src.startsWith("//")) {
		const base = withLeadingSlash(withTrailingSlash(runtimeConfig.app.baseURL));
		if (base !== "/" && !props.src.startsWith(base)) {
			return joinURL(base, props.src);
		}
	}
	return props.src;
});
</script>

<template>
	<img
		v-if="isSvg"
		:src="directSrc"
		:alt="props.alt"
		:width="props.width"
		:height="props.height"
	>
	<NuxtImg
		v-else
		:src="props.src"
		:alt="props.alt"
		:width="props.width"
		:height="props.height"
	/>
</template>
