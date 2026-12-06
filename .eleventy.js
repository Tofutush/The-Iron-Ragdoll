import { EleventyHtmlBasePlugin, EleventyRenderPlugin } from '@11ty/eleventy';
import eleventyNavigationPlugin from '@11ty/eleventy-navigation';
import eleventyTOCPlugin from '@uncenter/eleventy-plugin-toc';
import { execFileSync } from 'child_process';
import beautify from 'js-beautify';
import markdownIt from 'markdown-it';
import markdownItAnchor from "markdown-it-anchor";
import markdownItExternalLinks from 'markdown-it-external-links';
import markdownItFootnote from "markdown-it-footnote";
import markdownItMark from 'markdown-it-mark';
import markdownItObsidianCallouts from "markdown-it-obsidian-callouts";
import markdownitTableWrap from 'markdown-it-table-wrap';
import chPlugin from './_plugins/ch.js';
import funPlugin from './_plugins/fun.js';
import galleryPlugin from './_plugins/gallery.js';
import imagePlugin from './_plugins/image.js';
import langPlugin from './_plugins/lang.js';
import { eleventyLucideIconsPlugin, iconSVGString } from './_plugins/lucideicons.js';
import navPlugin from './_plugins/nav.js';
import relPlugin from './_plugins/rel.js';
import storyPlugin from './_plugins/story.js';
import utilPlugin from './_plugins/utils.js';
import worldPlugin from './_plugins/world.js';

const letters = {
	"ا": "a",
	"ە": "e",
	"ې": "ee",
	"ى": "i",
	"و": "o",
	"ۇ": "u",
	"ب": "b",
	"پ": "p",
	"د": "d",
	"ت": "t",
	"ك": "k",
	"گ": "g",
	"ف": "f",
	"ڤ": "v",
	"ھ": "h",
	"م": "m",
	"ن": "n",
	"ي": "y",
	"ۋ": "w",
	"ل": "l",
	"ز": "z",
	"څ": "c",
	"س": "s",
	"ج": "zh",
	"چ": "ch",
	"ش": "sh",
	"ر": "r",
	"ژ": "j",
	"ق": "q",
	"خ": "x",
	"ث": "th",
	"ذ": "dh"
};

export default function (eleventyConfig) {
	eleventyConfig.setQuietMode(true);
	// Serve passthrough files (css/js/fonts/bg) directly from source during
	// `--serve`, so editing them reloads without a full build.
	eleventyConfig.setServerPassthroughCopyBehavior("passthrough");
	const slug = s => s.toString().trim().toLowerCase()
		.replaceAll(' ', '-')
		.replace(/[^\w\p{Script=Han}-]/gu, c => letters[c] ?? '')
		.replace(/[-]+/g, '-');
	// dir=auto
	const addDirAuto = md => {
		const defaultRender = md.renderer.renderToken.bind(md.renderer);
		md.renderer.renderToken = function (tokens, idx, options) {
			const token = tokens[idx];
			if (token.nesting === 1 && token.block == true) { // opening tags only
				token.attrSet("dir", "auto");
			}
			return defaultRender(tokens, idx, options);
		};
	}

	const mdIt = markdownIt({
		html: true,
		breaks: true,
		linkify: true
	})
		.use(addDirAuto)
		.use(markdownItMark)
		.use(markdownItFootnote)
		.use(markdownitTableWrap)
		.use(markdownItObsidianCallouts)
		.use(markdownItAnchor, { slugify: slug })
		.use(markdownItExternalLinks, { externalTarget: '_blank' });
	mdIt.renderer.rules.footnote_anchor = (tokens, idx, options, env, slf) => {
		const n = Number(tokens[idx].meta.id + 1).toString();
		let prefix = '';
		let id = '';
		if (typeof env.docId === 'string') id = `-${env.docId}-`;
		else id = prefix + n;
		if (tokens[idx].meta.subId > 0) id += `:${tokens[idx].meta.subId}`;
		return ` <a href="#fnref${id}" class="footnote-backref">${iconSVGString('move-up', { size: 18 })}</a>`;
	}
	eleventyConfig.setLibrary("md", mdIt);
	eleventyConfig.addPlugin(EleventyHtmlBasePlugin);
	eleventyConfig.addPlugin(EleventyRenderPlugin);
	eleventyConfig.addPlugin(eleventyNavigationPlugin);
	eleventyConfig.addPlugin(eleventyLucideIconsPlugin);
	eleventyConfig.addPlugin(eleventyTOCPlugin, {
		wrapper: function (toc) {
			// wrapper around the generated TOC
			// (i deleted the nav)
			return `${toc}`;
		},
	});
	eleventyConfig.addPlugin(galleryPlugin);
	eleventyConfig.addPlugin(utilPlugin);
	eleventyConfig.addPlugin(chPlugin);
	eleventyConfig.addPlugin(navPlugin);
	eleventyConfig.addPlugin(relPlugin);
	eleventyConfig.addPlugin(imagePlugin);
	eleventyConfig.addPlugin(storyPlugin);
	eleventyConfig.addPlugin(worldPlugin);
	eleventyConfig.addPlugin(funPlugin);
	eleventyConfig.addPlugin(langPlugin);
	// copies
	eleventyConfig.addPassthroughCopy('img/bg');
	eleventyConfig.addPassthroughCopy('css');
	eleventyConfig.addPassthroughCopy('js');
	eleventyConfig.addPassthroughCopy('icon.ico');
	eleventyConfig.addPassthroughCopy('fonts');
	eleventyConfig.addPassthroughCopy('robots.txt');
	eleventyConfig.addPassthroughCopy('tofutush-public.asc');
	// filters
	eleventyConfig.addFilter('slug', slug);
	eleventyConfig.addFilter('getFooterImg', function (arr, name) {
		return arr[Array.from(name).reduce((sum, i) => sum + i.charCodeAt(0), 0) % arr.length];
	});
	eleventyConfig.addFilter('isArray', function (arg) {
		return Array.isArray(arg);
	});
	eleventyConfig.addFilter('beautify', function (content) {
		return beautify.js(content, {
			indent_size: 2,
			preserve_newlines: false
		});
	})
	eleventyConfig.addTransform("htmlmin", async function (content) {
		if ((this.page.outputPath || "").endsWith(".html")) {
			let beautified = beautify.html(content, {
				indent_size: 2,
				preserve_newlines: false
			});
			return beautified;
		}
		// If not an HTML output, return content as-is
		return content;
	});
	// drafts
	eleventyConfig.addPreprocessor("drafts", "*", (data, content) => {
		if (data.draft && process.env.ELEVENTY_RUN_MODE === "build") {
			return false;
		}
	});
	// pagefind
	eleventyConfig.on('eleventy.after', () => {
		execFileSync(process.execPath, [
			'node_modules/pagefind/lib/runner/bin.cjs',
			'--site', '_site',
			'--glob', '**/*.html'
		]);
	});
	return {
		dir: {
			input: 'tir',
			includes: '../_includes',
			layouts: '../_layouts',
			data: '../_data'
		},
		passthroughFileCopy: true
	};
};
