<script setup lang="ts">
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Alert,
	AlertDescription,
} from "@/components/ui/alert";

const localePath = useLocalePath();
const error = ref<string | null>(null);
const success = ref(false);
const pending = ref(false);

const form = reactive({
	username: "",
	password: "",
});

async function submitForm() {
	error.value = null;
	success.value = false;

	if (!form.username && !form.password) {
		error.value = "You must specify a Username and Password!";
		return;
	}
	if (!form.username) {
		error.value = "You must specify a Username!";
		return;
	}
	if (!form.password) {
		error.value = "You must specify a Password!";
		return;
	}

	pending.value = true;
	try {
		const result = await $fetch.raw("/api/auth/register", {
			method: "POST",
			body: {
				username: form.username,
				password: form.password,
			},
			async onResponseError({ response }) {
				if (response.status === 400 || response.status === 409) {
					error.value = response._data?.message;
				}
			},
		});

		if (!result.ok) {
			error.value ??= "Something went wrong while registering";
			return;
		}

		success.value = true;
		form.username = "";
		form.password = "";
	} catch {
		error.value ??= "Something went wrong while registering";
	} finally {
		pending.value = false;
	}
}
</script>

<template>
	<div
		class="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12"
	>
		<Card class="w-full max-w-sm">
			<CardHeader class="items-center text-center">
				<div
					class="mb-2 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary"
				>
					<Icon name="lucide:user-plus" class="size-6" />
				</div>
				<CardTitle class="text-2xl">Create an account</CardTitle>
				<CardDescription>
					Sign up to get started
				</CardDescription>
			</CardHeader>

			<CardContent>
				<form
					class="flex flex-col gap-4"
					@submit.prevent="submitForm"
				>
					<Alert
						v-if="error"
						variant="destructive"
						class="py-3"
					>
						<Icon name="lucide:circle-alert" class="size-4" />
						<AlertDescription>{{ error }}</AlertDescription>
					</Alert>
					<Alert
						v-else-if="success"
						class="border-primary/40 bg-primary/5 py-3 text-primary [&>svg]:text-primary"
					>
						<Icon name="lucide:circle-check" class="size-4" />
						<AlertDescription>
							Account created successfully. You can now sign in.
						</AlertDescription>
					</Alert>

					<div class="flex flex-col gap-2">
						<Label for="username">Username</Label>
						<div class="relative">
							<Icon
								name="lucide:user"
								class="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
							/>
							<Input
								id="username"
								v-model="form.username"
								type="text"
								placeholder="Choose a username"
								class="ps-9"
								autocomplete="username"
								:disabled="pending"
							/>
						</div>
					</div>

					<div class="flex flex-col gap-2">
						<Label for="password">Password</Label>
						<div class="relative">
							<Icon
								name="lucide:key-round"
								class="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
							/>
							<Input
								id="password"
								v-model="form.password"
								type="password"
								placeholder="Create a password"
								class="ps-9"
								autocomplete="new-password"
								:disabled="pending"
							/>
						</div>
						<p class="text-xs text-muted-foreground">
							Must be at least 6 characters.
						</p>
					</div>

					<Button
						type="submit"
						class="mt-2 w-full"
						:disabled="pending"
					>
						<Icon
							v-if="pending"
							name="lucide:loader-circle"
							class="size-4 animate-spin"
						/>
						<Icon
							v-else
							name="lucide:user-plus"
							class="size-4"
						/>
						{{ pending ? "Creating account…" : "Create account" }}
					</Button>
				</form>
			</CardContent>

			<CardFooter class="justify-center">
				<p class="text-sm text-muted-foreground">
					Already have an account?
					<Button variant="link" class="h-auto px-1" as-child>
						<NuxtLink :to="localePath('/login')">
							Sign in
						</NuxtLink>
					</Button>
				</p>
			</CardFooter>
		</Card>
	</div>
</template>
