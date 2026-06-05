<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { Editor, type ChainedCommands } from '@tiptap/core';
	import StarterKit from '@tiptap/starter-kit';
	import Image from '@tiptap/extension-image';
	import Placeholder from '@tiptap/extension-placeholder';
	import {
		Bold,
		Italic,
		Underline,
		Strikethrough,
		Heading2,
		Heading3,
		List,
		ListOrdered,
		Quote,
		Code2,
		Link2,
		ImagePlus,
		Minus,
		Undo2,
		Redo2,
		Loader2
	} from 'lucide-svelte';
	import { cn } from '$lib/utils';

	interface Props {
		value: string;
		onChange: (html: string) => void;
		onUploadImage: (file: File) => Promise<{ url: string }>;
		placeholder?: string;
	}

	let { value, onChange, onUploadImage, placeholder = 'Write the article…' }: Props = $props();

	let element: HTMLDivElement;
	let fileInput: HTMLInputElement;
	let editor: Editor | undefined;
	let ready = $state(false);
	let uploading = $state(false);

	let active = $state({
		bold: false,
		italic: false,
		underline: false,
		strike: false,
		h2: false,
		h3: false,
		bulletList: false,
		orderedList: false,
		blockquote: false,
		codeBlock: false,
		link: false,
		canUndo: false,
		canRedo: false
	});

	function refreshActive() {
		if (!editor) return;
		active = {
			bold: editor.isActive('bold'),
			italic: editor.isActive('italic'),
			underline: editor.isActive('underline'),
			strike: editor.isActive('strike'),
			h2: editor.isActive('heading', { level: 2 }),
			h3: editor.isActive('heading', { level: 3 }),
			bulletList: editor.isActive('bulletList'),
			orderedList: editor.isActive('orderedList'),
			blockquote: editor.isActive('blockquote'),
			codeBlock: editor.isActive('codeBlock'),
			link: editor.isActive('link'),
			canUndo: editor.can().undo(),
			canRedo: editor.can().redo()
		};
	}

	function run(command: (chain: ChainedCommands) => ChainedCommands) {
		if (!editor) return;
		command(editor.chain().focus()).run();
	}

	function toggleLink() {
		if (!editor) return;
		if (editor.isActive('link')) {
			editor.chain().focus().unsetLink().run();
			return;
		}
		const url = window.prompt('Link URL');
		if (!url || !url.trim()) return;
		editor.chain().focus().extendMarkRange('link').setLink({ href: url.trim() }).run();
	}

	async function handleFile(event: Event) {
		const input = event.target as HTMLInputElement;
		const file = input.files?.[0];
		input.value = '';
		if (!file || !editor) return;
		uploading = true;
		try {
			const { url } = await onUploadImage(file);
			editor.chain().focus().setImage({ src: url, alt: file.name }).run();
		} catch {
			// Upload errors are surfaced via the caller's toast/feedback.
		} finally {
			uploading = false;
		}
	}

	onMount(() => {
		editor = new Editor({
			element,
			extensions: [
				StarterKit.configure({
					heading: { levels: [2, 3] },
					link: {
						openOnClick: false,
						autolink: true,
						HTMLAttributes: { rel: 'noopener noreferrer nofollow', target: '_blank' }
					}
				}),
				Image.configure({ inline: false, HTMLAttributes: { class: 'rounded-xl' } }),
				Placeholder.configure({ placeholder })
			],
			content: value || '',
			editorProps: {
				attributes: { class: 'blog-editor-content min-h-[340px] focus:outline-none px-4 py-4' }
			},
			onTransaction: () => refreshActive(),
			onUpdate: ({ editor }) => onChange(editor.getHTML())
		});
		ready = true;
		refreshActive();
	});

	onDestroy(() => {
		editor?.destroy();
	});

	const btnClass = (isActive = false) =>
		cn(
			'p-2 rounded-lg text-muted hover:bg-background hover:text-heading transition-colors disabled:opacity-40 disabled:hover:bg-transparent',
			isActive && 'bg-accent/10 text-accent hover:bg-accent/10 hover:text-accent'
		);
</script>

<div
	class="border border-border-light rounded-xl bg-background overflow-hidden focus-within:ring-2 focus-within:ring-accent/20 focus-within:border-accent/40 transition-colors"
>
	<div class="flex flex-wrap items-center gap-0.5 border-b border-border-light bg-white px-2 py-1.5">
		{#if ready}
			<button type="button" title="Bold" onclick={() => run((c) => c.toggleBold())} class={btnClass(active.bold)}>
				<Bold class="w-4 h-4" />
			</button>
			<button type="button" title="Italic" onclick={() => run((c) => c.toggleItalic())} class={btnClass(active.italic)}>
				<Italic class="w-4 h-4" />
			</button>
			<button type="button" title="Underline" onclick={() => run((c) => c.toggleUnderline())} class={btnClass(active.underline)}>
				<Underline class="w-4 h-4" />
			</button>
			<button type="button" title="Strikethrough" onclick={() => run((c) => c.toggleStrike())} class={btnClass(active.strike)}>
				<Strikethrough class="w-4 h-4" />
			</button>
			<span class="w-px h-5 bg-border-light mx-1"></span>
			<button type="button" title="Heading 2" onclick={() => run((c) => c.toggleHeading({ level: 2 }))} class={btnClass(active.h2)}>
				<Heading2 class="w-4 h-4" />
			</button>
			<button type="button" title="Heading 3" onclick={() => run((c) => c.toggleHeading({ level: 3 }))} class={btnClass(active.h3)}>
				<Heading3 class="w-4 h-4" />
			</button>
			<span class="w-px h-5 bg-border-light mx-1"></span>
			<button type="button" title="Bullet list" onclick={() => run((c) => c.toggleBulletList())} class={btnClass(active.bulletList)}>
				<List class="w-4 h-4" />
			</button>
			<button type="button" title="Numbered list" onclick={() => run((c) => c.toggleOrderedList())} class={btnClass(active.orderedList)}>
				<ListOrdered class="w-4 h-4" />
			</button>
			<button type="button" title="Quote" onclick={() => run((c) => c.toggleBlockquote())} class={btnClass(active.blockquote)}>
				<Quote class="w-4 h-4" />
			</button>
			<button type="button" title="Code block" onclick={() => run((c) => c.toggleCodeBlock())} class={btnClass(active.codeBlock)}>
				<Code2 class="w-4 h-4" />
			</button>
			<span class="w-px h-5 bg-border-light mx-1"></span>
			<button type="button" title="Link" onclick={toggleLink} class={btnClass(active.link)}>
				<Link2 class="w-4 h-4" />
			</button>
			<button type="button" title="Insert image" onclick={() => fileInput.click()} disabled={uploading} class={btnClass()}>
				{#if uploading}
					<Loader2 class="w-4 h-4 animate-spin" />
				{:else}
					<ImagePlus class="w-4 h-4" />
				{/if}
			</button>
			<button type="button" title="Divider" onclick={() => run((c) => c.setHorizontalRule())} class={btnClass()}>
				<Minus class="w-4 h-4" />
			</button>
			<span class="w-px h-5 bg-border-light mx-1"></span>
			<button type="button" title="Undo" onclick={() => run((c) => c.undo())} disabled={!active.canUndo} class={btnClass()}>
				<Undo2 class="w-4 h-4" />
			</button>
			<button type="button" title="Redo" onclick={() => run((c) => c.redo())} disabled={!active.canRedo} class={btnClass()}>
				<Redo2 class="w-4 h-4" />
			</button>
		{/if}
	</div>
	<div bind:this={element}></div>
	<input bind:this={fileInput} type="file" accept="image/*" class="hidden" onchange={handleFile} />
</div>
