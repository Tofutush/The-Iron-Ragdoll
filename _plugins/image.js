import Image from "@11ty/eleventy-img";
import Sharp from "@11ty/eleventy-img/src/adapters/sharp.js";
import { cpSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "fs";
import gallery from '../_data/gallery.js';

const galleryByName = new Map();
for (const item of gallery) {
	let list = galleryByName.get(item.name);
	if (list) list.push(item);
	else galleryByName.set(item.name, [item]);
}

const METADATA_CACHE_PATH = '.cache/image-metadata.json';
const METADATA_CACHE_VERSION = 2;

function imagePlugin(eleventyConfig) {
	let metadataCache = null;
	let usedKeys = new Set();
	const knownExisting = new Set();
	const pathExists = new Map();
	const versionCache = new Map();

	eleventyConfig.on("eleventy.before", () => {
		usedKeys = new Set();
		knownExisting.clear();
		pathExists.clear();
		versionCache.clear();
	});

	function getMetadataCache() {
		if (metadataCache) return metadataCache;
		try {
			let data = JSON.parse(readFileSync(METADATA_CACHE_PATH, 'utf-8'));
			metadataCache = data.version === METADATA_CACHE_VERSION ? data.entries : {};
		} catch {
			metadataCache = {};
		}
		return metadataCache;
	}

	function sourceVersion(src) {
		if (versionCache.has(src)) return versionCache.get(src);
		let version;
		try {
			let stat = statSync(src);
			version = `${stat.size}:${stat.mtimeMs}`;
		} catch {
			version = null;
		}
		versionCache.set(src, version);
		return version;
	}

	function outputsExist(metadata) {
		for (let format in metadata) {
			let entries = metadata[format];
			if (!Array.isArray(entries)) continue;
			for (let entry of entries) {
				if (!entry.outputPath) return false;
				if (knownExisting.has(entry.outputPath)) continue;
				if (!existsSync(entry.outputPath)) return false;
				knownExisting.add(entry.outputPath);
			}
		}
		return true;
	}

	function restoreMetadata(entry) {
		if (entry.eleventyImage) {
			Object.defineProperty(entry.metadata, 'eleventyImage', {
				value: entry.eleventyImage,
				writable: false,
				enumerable: false,
				configurable: false
			});
		}
		return entry.metadata;
	}

	async function getCachedMetadata(kind, src, options, size, format, animate) {
		let version = sourceVersion(src);
		if (version === null) return await Image(src, options);

		let key = [kind, src, size, format || 'webp', animate ? 1 : 0, version].join('\0');
		let cache = getMetadataCache();
		let cached = cache[key];
		if (cached && outputsExist(cached.metadata)) {
			usedKeys.add(key);
			return restoreMetadata(cached);
		}

		let metadata = await Image(src, options);
		cache[key] = { metadata, eleventyImage: metadata.eleventyImage };
		usedKeys.add(key);
		return metadata;
	}

	// img takes any: obj, name, or path (without 'img/')
	eleventyConfig.addShortcode('image', async function (img, size, alt0, className, fallback, animate) {
		let { src, alt } = getImgSrc(img, fallback);
		return await getImg(src, size, alt0 || alt, className, animate);
	});
	// outputs urls, not html
	eleventyConfig.addShortcode('imageUrl', async function (img, size, outputType = 'webp', fallback, animate) {
		let metadata = await getMetadata(getImgSrc(img, fallback).src, size, outputType, animate);
		return metadata[outputType || 'webp'][0].url;
	});
	// githubusercontent link
	eleventyConfig.addShortcode('imageRaw', async function (img) {
		return `https://raw.githubusercontent.com/Tofutush/The-Iron-Ragdoll/refs/heads/main/${getImgSrc(img).src}`;
	});
	// for character icons, double fallback from profile - thumb - placeholder
	eleventyConfig.addShortcode('getProfileOrThumb', async function (name, size) {
		return await getImg(getImgSrc(`${name.toLowerCase()} profile`, `${name.toLowerCase()} thumb`).src, size, name);
	});
	// image cropping, only used in gallery thumbnails
	// so no fallback or url for now and must be square, even though i still added useless options like format animate and classname
	// just leaving problems for future me yay!
	eleventyConfig.addShortcode('imageThumb', async function (img, size, alt0, format, animate, className) {
		let { src, alt } = getImgSrc(img);
		// get metadata, replacing that function
		let options = {
			widths: [size],
			formats: [format || 'webp'],
			outputDir: './.cache/img/thumb/',
			urlPath: '/img/thumb/',
			transform: (sharp) => {
				sharp.resize({
					width: size,
					height: size,
					position: Sharp.strategy.entropy
				});
			}
		};
		if (animate && src.substring(src.length - 3) === 'gif') options.sharpOptions = { animated: true, };
		let metadata = await getCachedMetadata('thumb', src, options, size, format, animate);
		// generate html
		let imageAttributes = {
			alt: alt0 || alt,
			title: alt0 || alt,
			loading: 'lazy',
			decoding: 'async'
		}
		if (className) imageAttributes.class = className;
		return Image.generateHTML(metadata, imageAttributes).replace(/>$/, "/>");
	});
	// returns str string
	function getImgSrc(main, fallback) {
		if (typeof main === 'object') return { src: getSrcFromObj(main), alt: main.name };
		if (typeof main === 'string') {
			let list = galleryByName.get(main) || [];
			if (list.length === 1) return { src: getSrcFromObj(list[0]), alt: list[0].name };
			if (list.length > 1) throw new Error(`multiple imgs named ${main} found!`);
			// name not found, try path
			if (exists('img/' + main)) return { src: 'img/' + main, alt: '' };
		}
		// main not found, try fallback
		if (fallback) {
			if (typeof fallback === Object) return { src: getSrcFromObj(fallback), alt: fallback.name };
			if (typeof fallback === 'string') {
				let list = galleryByName.get(fallback) || [];
				if (list.length === 1) return { src: getSrcFromObj(list[0]), alt: list[0].name };
				if (list.length > 1) throw new Error(`multiple imgs named ${fallback} found!`);
				// name not found, try path
				if (exists('img/' + fallback)) return { src: 'img/' + fallback, alt: '' };
			}
		}
		return { src: 'img/bg/placeholder.png', alt: '' };
	}
	function exists(path) {
		if (!pathExists.has(path)) pathExists.set(path, existsSync(path));
		return pathExists.get(path);
	}
	// returns string from gallery imgs.json obj
	function getSrcFromObj(obj) {
		if (obj.author) return `img/others art/${obj.name}.${obj.type || 'png'}`;
		return `img/gallery/${obj.date.substring(0, 4)}/${obj.name}.${obj.type || 'png'}`;
	}
	// calls the image processor
	async function getMetadata(src, size, format, animate) {
		let options = {
			widths: [size],
			formats: [format || 'webp'],
			outputDir: './.cache/img/'
		};
		if (animate && src.substring(src.length - 3) === 'gif') options.sharpOptions = { animated: true, };
		return await getCachedMetadata('image', src, options, size, format, animate);
	}
	// returns the html
	async function getImg(src, size, alt, className, animate) {
		let metadata = await getMetadata(src, size, 0, animate);
		let imageAttributes = {
			alt: alt,
			title: alt,
			loading: "lazy",
			decoding: "async",
		};
		if (className) imageAttributes.class = className;
		return Image.generateHTML(metadata, imageAttributes).replace(/>$/, "/>");
	}
	// copy over to both
	eleventyConfig.on("eleventy.after", () => {
		let cache = getMetadataCache();
		// Incremental builds only render changed pages, so don't prune entries
		// that simply weren't touched by this build.
		if (process.env.ELEVENTY_RUN_MODE !== 'serve' && process.env.ELEVENTY_RUN_MODE !== 'watch') {
			for (let key in cache) {
				if (!usedKeys.has(key)) delete cache[key];
			}
		}
		try {
			mkdirSync('.cache', { recursive: true });
			writeFileSync(METADATA_CACHE_PATH, JSON.stringify({ version: METADATA_CACHE_VERSION, entries: cache }));
		} catch { }
		// Generated filenames are content-hashed, so existing destination files
		// already have the same contents and do not need to be copied again.
		cpSync(".cache/img/", "_site/img/", { recursive: true, force: false });
	});
}

export default imagePlugin;
