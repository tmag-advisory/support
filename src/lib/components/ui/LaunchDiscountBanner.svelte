<script lang="ts">
	import { onMount } from 'svelte';
	import { getLaunchDiscount, type LaunchDiscount } from '$lib/api/platform';
	import { cn } from '$lib/utils';

	interface Props {
		/** `"page"` is a full-width strip; `"inline"` is a compact pill. */
		variant?: 'page' | 'inline';
		class?: string;
	}

	let { variant = 'page', class: className }: Props = $props();

	let discount = $state<LaunchDiscount | null>(null);

	onMount(async () => {
		discount = await getLaunchDiscount();
	});

	let headline = $derived(
		discount?.label && discount.label.trim().length > 0
			? discount.label
			: discount
				? `Launch promo — ${discount.percentage}% off`
				: ''
	);
</script>

{#if discount?.active}
	{#if variant === 'inline'}
		<div
			role="status"
			class={cn(
				'inline-flex items-center gap-2 rounded-full border border-emerald-200/70 bg-emerald-50/90 px-3 py-1.5 text-xs font-semibold text-emerald-800 shadow-sm',
				className
			)}
		>
			<span aria-hidden="true">🏷️</span>
			<span class="leading-none">
				{headline} <span class="font-bold">({discount.percentage}% off)</span>
			</span>
		</div>
	{:else}
		<div
			role="status"
			aria-label="{headline}. {discount.percentage}% off applied automatically."
			class={cn(
				'relative isolate overflow-hidden rounded-2xl border border-emerald-300/60 bg-gradient-to-r from-emerald-500 via-emerald-600 to-amber-500 px-5 py-3.5 text-white shadow-md',
				className
			)}
		>
			<div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
				<div class="flex items-center gap-2.5">
					<span class="text-lg" aria-hidden="true">🎉</span>
					<p class="text-sm font-semibold tracking-wide">{headline}</p>
				</div>
				<p class="text-xs sm:text-sm font-medium text-emerald-50">
					<span class="rounded-full bg-white/15 px-2 py-0.5 text-white">
						{discount.percentage}% off
					</span>
					applied automatically
				</p>
			</div>
		</div>
	{/if}
{/if}
