<template>
	<div
		class="site-layout flex min-h-screen flex-col bg-background text-foreground"
	>
		<AppHeader />
		<AppBreadcrumb />
		<main class="flex-1">
			<slot />
		</main>
		<AppFooter />
	</div>
</template>
