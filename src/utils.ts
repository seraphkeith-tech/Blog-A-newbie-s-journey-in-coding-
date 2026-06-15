/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * A highly robust, lightweight Markdown to HTML compilation function.
 * Compiles headings, code snips, lists, bold notes, bullet lines, and line blocks.
 * Designed to provide beautiful outputs for Keith's articles and cooperative writing.
 */
export function compileMarkdownToHtml(markdown: string): string {
  if (!markdown) return '';

  let html = markdown
    // Escape HTML special chars to prevent XSS
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Code blocks: ```language ... ```
  html = html.replace(/```(?:[a-zA-Z0-9.\-+]+)?\n([\s\S]*?)\n```/g, (_, code) => {
    return `<pre class="bg-gray-950 text-emerald-400 p-4 rounded-xl font-mono text-xs overflow-x-auto border border-gray-800 my-4 shadow-inner">${code}</pre>`;
  });

  // Inline code: `code`
  html = html.replace(/`([^`]+)`/g, '<code class="bg-gray-100 text-gray-950 font-mono text-xs px-1.5 py-0.5 rounded border border-gray-200">$1</code>');

  // Headings: ### Title
  html = html.replace(/^### (.*?)$/gm, '<h4 class="text-lg font-bold text-gray-900 mt-6 mb-2 tracking-tight">$1</h4>');
  // Headings: ## Title
  html = html.replace(/^## (.*?)$/gm, '<h3 class="text-xl font-bold text-gray-900 mt-8 mb-3 tracking-tight border-b border-gray-100 pb-1">$1</h3>');
  // Headings: # Title
  html = html.replace(/^# (.*?)$/gm, '<h2 class="text-2xl font-extrabold text-gray-900 mt-10 mb-4 tracking-tight">$1</h2>');

  // Horizontal rules: ---
  html = html.replace(/^---$/gm, '<hr class="border-gray-100 my-8" />');

  // Blockquotes: > quote
  html = html.replace(/^&gt; (.*?)$/gm, '<blockquote class="border-l-4 border-emerald-500 pl-4 py-1 italic bg-emerald-50/30 text-gray-700 my-4 rounded-r-lg">$1</blockquote>');

  // Bullet points: * item
  html = html.replace(/^\* (.*?)$/gm, '<li class="list-disc ml-6 mt-1 text-gray-700 leading-relaxed">$1</li>');

  // Double paragraphs block resolver
  const blocks = html.split(/\n\n+/);
  const formattedBlocks = blocks.map(block => {
    const trimmed = block.trim();
    if (!trimmed) return '';
    // If it's already wrapped in structural tags, leave it
    if (trimmed.startsWith('<pre') || trimmed.startsWith('<h') || trimmed.startsWith('<hr') || trimmed.startsWith('<blockquote') || trimmed.startsWith('<li')) {
      return trimmed;
    }
    // Else, wrap in a paragraph tag
    return `<p class="text-sm text-gray-600 leading-relaxed my-4">${trimmed.replace(/\n/g, '<br />')}</p>`;
  });

  html = formattedBlocks.filter(Boolean).join('\n');

  // Bold decoration: **text**
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-bold text-gray-900">$1</strong>');
  
  // Italic decoration: *text*
  html = html.replace(/\*([^*]+)\*/g, '<em class="italic text-gray-800">$1</em>');

  return html;
}

/**
 * Generates an elegant and memorable display name.
 */
export function generateRandomName(): string {
  const adjs = ['Creative', 'Skilled', 'Tech', 'Aspiring', 'Agile', 'Code', 'Cloud', 'Logic', 'Smart', 'Systems'];
  const nouns = ['Pioneer', 'Builder', 'Architect', 'Hustler', 'Developer', 'Coder', 'Navigator', 'Scholar', 'Craftsman'];
  const adj = adjs[Math.floor(Math.random() * adjs.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  return `${adj} ${noun} ${Math.floor(Math.random() * 90 + 10)}`;
}

/**
 * Random display color.
 */
export function generateRandomColor(): string {
  const colors = [
    '#059669', // Emerald
    '#2563eb', // Blue
    '#d97706', // Amber
    '#7c3aed', // Purple
    '#db2777', // Pink
    '#0284c7', // Sky
    '#84cc16', // Lime
    '#ea580c', // Orange
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}
