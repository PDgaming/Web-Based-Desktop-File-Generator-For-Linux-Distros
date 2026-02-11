<script lang="ts">
	import type { DesktopFileFormat } from './types';
	import Icon from '@iconify/svelte';

	let input: DesktopFileFormat = $state({
		Name: '',
		GenericName: '',
		Comment: '',
		Version: '',
		Path: '',
		Exec: '',
		Icon: '',
		Terminal: false,
		Type: 'Application'
	});
	let TypeError: string = $state('');
	let IconError: string = $state('');
	let copied = $state(false);

	$effect(() => {
		if (input.Icon?.endsWith('.png') || input.Icon?.endsWith('.svg') || input.Icon == '') {
			IconError = '';
		} else {
			IconError = 'Icon must be a .png or .svg file';
		}

		if (
			input.Type === 'Application' ||
			input.Type === 'Link' ||
			input.Type === 'Directory' ||
			input.Type == ''
		) {
			TypeError = '';
		} else {
			TypeError = "Type must be one of 'Application', 'Link', or 'Directory'";
		}
	});

	function copyToClipboard() {
		// 1. Initialize with the [Desktop Entry] header
		const lines = ['[Desktop Entry]'];

		// 2. Serialize object entries
		for (const [key, value] of Object.entries(input)) {
			// Skip empty strings or undefined to keep the file clean
			if (value === '' || value === undefined) continue;

			// Linux .desktop files expect 'true'/'false' (lowercase)
			const formattedValue = typeof value === 'boolean' ? String(value) : value;

			lines.push(`${key}=${formattedValue}`);
		}

		// 3. Join with newlines and copy
		const finalString = lines.join('\n');

		navigator.clipboard
			.writeText(finalString)
			.then(() => {
				// 4. Visual Feedback
				copied = true;
				setTimeout(() => (copied = false), 2000);
			})
			.catch((err) => {
				console.error('Failed to copy: ', err);
			});
	}
</script>

<div class="main flex flex-col">
	<header class="flex justify-center bg-base-300 p-5 text-white">
		<h1 class="text-3xl font-bold">Desktop Entry File Generator</h1>
	</header>

	<main class="body flex flex-col gap-3 p-3">
		<div class="functionality flex gap-3">
			<div
				class="flex h-auto w-full flex-col gap-1 rounded-2xl border-5 border-base-300 bg-base-200 p-3 text-xl"
			>
				{#each Object.keys(input) as key (key)}
					{#if key == 'Name' || key == 'GenericName' || key == 'Comment' || key == 'Version' || key == 'Path' || key == 'Exec'}
						<span class="font-bold">{key.replace(/([a-z])([A-Z])/, '$1 $2')}:</span>
						<input type="text" bind:value={input[key]} class="input" />
					{:else if key == 'Icon'}
						<span class="font-bold">{key}:</span>
						<div class="icon">
							<input type="text" bind:value={input[key]} class="input" />
							{#if IconError}
								<span class="textarea-sm text-red-500">{IconError}</span>
							{/if}
						</div>
					{:else if key == 'Terminal'}
						<div class="terminal">
							<span class="font-bold">Terminal:</span>
							<input type="checkbox" bind:checked={input.Terminal} class="toggle toggle-md" />
						</div>
					{:else if key == 'Type'}
						<span class="font-bold">{key}:</span>
						<div class="icon flex gap-3">
							<input type="text" bind:value={input[key]} class="input" />
							{#if TypeError}
								<span class="textarea-sm text-red-500">{TypeError}</span>
							{/if}
						</div>
					{/if}
				{/each}
			</div>

			<div class="output h-auto w-full rounded-2xl border-5 border-base-300 bg-base-200">
				<div class="mockup-code h-full text-xl">
					<pre data-prefix="1"><code>[Desktop Entry]</code></pre>
					{#each Object.entries(input) as [key, value], i (key)}
						<pre data-prefix={i + 1}><code>{key}={value}</code></pre>
					{/each}
					<div class="copy-btn absolute bottom-0 w-full p-1">
						<hr />
						<button
							onclick={copyToClipboard}
							class="btn p-2 btn-ghost btn-sm"
							disabled={TypeError !== '' || IconError !== ''}
						>
							{#if copied}
								<Icon icon="mdi:check" class="text-success" />
								<span>Copied!</span>
							{:else}
								<Icon icon="mdi:content-copy" />
								<span>Copy Code</span>
							{/if}
						</button>
					</div>
				</div>
			</div>
		</div>

		<section
			class="instruction flex flex-col gap-3 rounded-2xl border-5 border-base-300 bg-base-200 p-3"
		>
			<div class="what">
				<h3 class="text-2xl font-bold underline">What is a .desktop file?</h3>
				<p>
					On Linux, a .desktop file is a small configuration script that tells your desktop
					environment (like GNOME, KDE, or XFCE) how to handle a program. Without one, your app
					won't appear in your Application Launcher or Dock.
				</p>
			</div>
			<div class="how">
				<h3 class="text-2xl font-bold underline">How to Use This Generator</h3>
				<ul class="list">
					<li class="list-row">
						<span class="font-bold underline">Fill the Fields:</span>Enter the app name, the path to
						the executable file.
					</li>
					<li class="list-row">
						<span class="font-bold underline">Copy:</span> Copy the generated code and paste it into a
						new file.
					</li>
					<li class="list-row">
						<span class="font-bold underline">Save and Move the File:</span> To make the app visible to
						your system, save the file to the following directory: ~/.local/share/applications/
					</li>
					<li class="list-row">
						<span class="font-bold underline">Make it Executable:</span> Open your terminal and run: chmod
						+x ~/.local/share/applications/your-file-name.desktop
					</li>
				</ul>
			</div>
			<div class="tips">
				<h3 class="text-2xl font-bold underline">Pro Tips for Success</h3>
				<ul class="list">
					<li class="list-row">
						<span class="font-bold underline">Absolute Paths:</span> Always use full paths (e.g., /home/user/apps/my-app)
						rather than relative paths (e.g., ./my-app).
					</li>
					<li class="list-row">
						<span class="font-bold underline">The Icon:</span> For the best look, use a .png or .svg file.
						Most system icons are 48×48 or 64×64 pixels.
					</li>
					<li class="list-row">
						<span class="font-bold underline">Terminal Apps:</span> If you are making a shortcut for a
						CLI tool, be sure to check the "Terminal" option.
					</li>
				</ul>
			</div>
		</section>
	</main>
</div>
