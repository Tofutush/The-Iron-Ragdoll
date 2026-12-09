const terminal = document.getElementById("terminal");
const outputDiv = terminal.querySelector("#output");
const promptDiv = terminal.querySelector("#prompt");
const inputDiv = terminal.querySelector("#input");

console.log('%care you here to cheat? well yeah, i wouldve done the same lol.', 'font-size: 36px');

// didnt wanna put this so high but damn declaration hoisting didnt work the way i thought they did...
// you still got the challenge of obtaining these contents in the terminal yourself tho
// oh and since youre here heres a bug of sorts i think i will consider a feature: due to the way this whole thing is written, if you pipe an output to a command thats not meant to be used as a pipe (filter is the only pipe command here... none of the other commands are meant to be pipes), the previous pipes all just get fucking ignored. you can try it with `i characters sparky | i gallery sparky-ref` — the output is exactly the same as just `i gallery sparky-ref`.
// messages must be named after filenames & all filenames unique independent of path
const messages = {
	'message.redacted': `From: Intern
To: ||Mentor||
I hope ||this message finds you well and that|| I did not put it in the wrong directory.
I have did as you said and ||redacted all the files on here. This message will be redacted after I post it too.|| Old files have been moved to /etc/archive. I will also uninstall classify, though to my knowledge the manual entry has a cache. I will look into clearing that.
I understand that this machine will be used by civilians in the future, so ||I have ensured that the watchdog process|| cannot be killed, although I cannot ||figure out how to hide it from the ||ps|| aux ||command||. Is it possible to change the name of the binary, or|| hide the username of the starter of ||the process?|| People might try to log in ||with a special username, such as "mss," "root," or "tofutush"|| and gain elevated permissions if no proper security measures are in place.
Sincerely,
Your apprentice.`,
	'01.log': `12/03: Installed ||Classify||, ||database system||, and ||watchdog process||.
-- ||Biscuit||`,
	'02.log': `12/04: Tested ||vulnerabilities of the database system|| against common patterns. Everything seems safe.
-- ||Biscuit||`,
	'03.log': `12/05: There seems to be ||excess files|| on this machine. I will move them to ||an admin-restricted location|| and ||redact|| them.
-- ||Biscuit||`,
	'04.log': `12/06: Mostly maintenance work. ||Prepping for deployment.||
-- ||Biscuit||`,
	'.cache': `To ||anyone reading this in the future||:
I have ||done nothing|| wrong, ||have I?|| They told me ||any classified files are already wiped from the machine|| before they handed it to me. I ||immediately redacted|| the files, but ||of course|| upon ||seeing the filenames|| my first instinct is to ||see what's in them||, right? ||Why should they|| punish me ||for their own mistake||?
I ||stored this file with a name that's|| likely to get overlooked. To ||anyone reading this||, please remember ||I existed. I really did exist, even if all records show otherwise||.
-- ||Biscuit||`,
	'.history': `||get-bragging-rights||
||get-bragging-rights p@ssw0rd||
||get-bragging-rights "open sesame"||
||fuck i give up||`
};

let pwd = '~';
let classifyInstalled = false;
let fileSystem = {
	"~": {
		files: [
			{ name: ".secret", folder: true, hidden: true },
			{ name: ".stsh_history", hidden: true, content: () => hist.join('\n') },
			{ name: "README.md", content: `Welcome to the TIROS database! Type \`help\` to get started!` }
		]
	},
	"~/.secret": {
		files: [
			{ name: "message.redacted", content: getMessage('message.redacted', true) }
		]
	},
	"/": {
		files: [
			{ name: "home", folder: true },
			{ name: 'etc', folder: true }
		]
	},
	"/home": {
		files: [
			{ name: "mss", folder: true }
		]
	},
	'/etc': {
		files: [
			{ name: "archive", folder: true },
			{ name: "logs", folder: true }
		]
	},
	"/etc/archive": {
		perm: false,
		files: [
			{ name: '.history', content: getMessage('.history', true) }
		]
	},
	'/etc/logs': {
		files: [
			{ name: '.cache', hidden: true, content: getMessage('.cache', true) },
			{ name: '01.log', content: getMessage('01.log', true) },
			{ name: '02.log', content: getMessage('02.log', true) },
			{ name: '03.log', content: getMessage('03.log', true) },
			{ name: '04.log', content: getMessage('04.log', true) }
		]
	}
}

let username;
let firstLine = true;
let hist = [];
let histIdx = 0;

// todo: filter head tail number? sorting? autocomplete?

// need to reverse this
data.gallery.reverse();
// maps
const characterMap = new Map(data.chs.map(ch => [ch.name.toLowerCase(), ch]));
const storyMap = new Map(data.stories.map(story => [story.id, story]));
const worldMap = new Map(data.world.map(world => [world.id, world]));
const galleryMap = new Map(data.gallery.map(gallery => [gallery.id, gallery]));
const relRows = data.rel.map(rel => ({
	characters: [rel.ch[0][0], rel.ch[1][0]],
	type: [rel.ch[0][1] || '', rel.ch[1][1] || ''],
	description: rel.desc || ''
}));

async function enterInput() {
	let input = inputDiv.value;

	if (firstLine) {
		firstLine = false;
		username = cleanName(input, 'guest');
		if (username === 'tofutush' || username === 'root') username = 'very-funny';
		if (username !== 'mss') { // dont store mss to avoid dupes
			let pastNames = localStorage.getItem('usernames');
			localStorage.setItem('usernames', pastNames ? pastNames + ',' + username : username);
		}
		promptDiv.innerHTML = `${username}@tiros:${pwd}$ `;
		outputDiv.innerHTML = ` ________  ______  _______            ______    ______
/        |/      |/       \\          /      \\  /      \\
████████/ ██████/ ███████  |        /██████  |/██████  |
   ██ |     ██ |  ██ |__██ | ______ ██ |  ██ |██ \\__██/
   ██ |     ██ |  ██    ██< /      |██ |  ██ |██      \\
   ██ |     ██ |  ███████  |██████/ ██ |  ██ | ██████  |
   ██ |    _██ |_ ██ |  ██ |        ██ \\__██ |/  \\__██ |
   ██ |   / ██   |██ |  ██ |        ██    ██/ ██    ██/
   ██/    ██████/ ██/   ██/          ██████/   ██████/

Hello, ${username}! ${username === 'mss' ? "What would you like to do today?" : "Type \"help\" to get started!"}
`;
	} else {
		if (hist.length == 0 || hist[hist.length - 1] !== input) hist.push(input);
		histIdx = hist.length;
		outputDiv.innerHTML += `<span class="colored">${username}@tiros:${pwd}$ </span>`;
		if (input.trim() === '') return '';
		let parsed = parseCommand(input.toLowerCase());
		// special clear command
		if (parsed[0][0] === 'clear') outputDiv.innerHTML = '';
		else {
			let output = await handleInput(parsed);
			if (!output.endsWith('\n')) output += '\n';
			outputDiv.append(`${input}\n${output}`);
			promptDiv.innerHTML = `${username}@tiros:${pwd}$ `;
		}
	}

	terminal.scrollTop = terminal.scrollHeight;
	inputDiv.value = '';
	inputDiv.focus();
}

// prompt navigation
inputDiv.addEventListener("keydown", event => {
	if (event.key == "Enter") {
		event.preventDefault();
		enterInput();
	} else if (event.key == 'ArrowUp') {
		event.preventDefault();
		if (hist.length == 0) return;
		histIdx -= 1;
		if (histIdx >= 0 && histIdx < hist.length)
			inputDiv.value = hist[histIdx];
		else
			histIdx = Math.min(Math.max(histIdx, 0), hist.length);
	} else if (event.key == 'ArrowDown') {
		event.preventDefault();
		histIdx += 1;
		if (histIdx >= 0 && histIdx < hist.length)
			inputDiv.value = hist[histIdx];
		else
			histIdx = Math.min(Math.max(histIdx, 0), hist.length);
		if (histIdx >= hist.length) inputDiv.value = '';
	}
});

inputDiv.focus();

const commands = [
	// actual stuff you use
	{
		name: ['help'],
		execute: $ => {
			return `Welcome to TIROS, the ultimate database for all things TIR!
Here are the database commands available to you:
	- tables: list the tables inside the database
	- inspect (alias i): inspect a record
	- open: open the page of a record, if it exists
	- set: configuration
	- manual (alias man): check the documentation of a command or filter
Use "man <command>" to learn more about a specific command.
Navigation tips: Use up arrow to edit your previous command. You can keep going up or down through your history like that!
TIROS is a custom build of Ubuntu. As a non-admin, you only have read permissions.`;
		}
	},
	{
		name: ['set'],
		execute: $ => {
			if ($[1] === 'username') {
				if (!$[2]) return 'Error: no username specified.';
				let name = cleanName($[2], 'guest');
				if (name === 'mss' && username !== 'mss') return 'Error: cannot elevate to administrator after logging in as non-admin.';
				if (name === 'tofutush') return '倒　反　天　罡　？　？　？';
				if (name === 'root') return 'Not funny.';
				username = name || username;
			} else if ($[1] === 'theme') {
				if (!$[2]) return 'Error: no color specified. Color can be a hex code or a character name.';
				if ($[2][0] === '#') {
					if ($[2].length === 4 || $[2].length === 7) terminal.style.setProperty('--color', $[2]);
					else return 'Error: Malformed hex code.';
					return;
				}
				let ch = data.chs.find(c => c.name.toLowerCase() === $[2]);
				if (ch) terminal.style.setProperty('--color', ch.color);
				else return `Error: Character not found.`;
			}
		}
	},
	{
		name: ['tables'],
		execute: $ => {
			if (!$[1]) return `The database contains the following tables:
- characters
- relationships
- stories
- timeline
- world
- gallery
Use tables [name] to learn more about a specific table!`;
			if ($[1] === 'characters') return `The characters in TIR!
Columns inside the table:
- url *
- name *
- chinese-name
- bauhinian-name
- full-name
- nickname
- color *
- description
- soul
- birth
- death
- nationality
- power
- tags
- quote
- about
- trivia
- note (design notes)
- palette

Columns marked with a * are guaranteed to be present on every record.`;
			if ($[1] === 'relationships') return `The relationships of the characters!
Columns inside the table:
- characters *
- type
- description

Columns marked with a * are guaranteed to be present on every record.`;
			if ($[1] === 'stories') return `The stories that take place!
Columns inside the table:
- id *
- url *
- title *
- description *
- time
- characters *
- tags

Columns marked with a * are guaranteed to be present on every record.`;
			if ($[1] === 'timeline') return `The events that take place!
Columns inside the table:
- label *
- time *
- characters

Columns marked with a * are guaranteed to be present on every record.`;
			if ($[1] === 'world') return `Information about the world of TIR!
Columns inside the table:
- id *
- url *
- title *
- description
- categories

Columns marked with a * are guaranteed to be present on every record.`;
			if ($[1] === 'gallery') return `Pictures!
Columns inside the table:
- id *
- date *
- url *
- characters
- author
- authorUrl
- kind
- comment

Columns marked with a * are guaranteed to be present on every record.`
			return `Error: table not found.`;
		}
	},
	{
		name: ['inspect', 'i'],
		execute: async $ => {
			if (!$[1]) return `What table do you want to inspect? (Hint: you can use the tables command to see what tables there are!)`;
			let table = $[1];
			let record = $[2];
			let prop = $[3];
			if (table === 'characters') {
				// level 0, return all characters
				if (!record) return data.chs.map(c => c.name.toLowerCase()).join('\n');
				// level 1, return all props the ch has
				if (record === '*') return inspectWildcard('characters', data.chs, prop);
				let ch = characterMap.get(record);
				if (!ch) return `Error: character "${record}" not found.`;
				if (!prop) return ch.about || 'No about has been written for this character.';
				// level 2, return value of prop
				if (prop === '*') return printObj(ch);
				if (!hasValue(ch[prop])) return `Error: property "${prop}" does not exist on record.`;
				return printValue(ch[prop]);
			}
			if (table === 'relationships') {
				// l0, all rels
				if (!record) return relRows.map(r => r.characters.map(c => c.toLowerCase()).join('-')).join('\n');
				// l1
				if (record !== '*') return `Error: relationships table cannot be viewed individually. Try \`i relationships * * | f character a | f character b\` to see the relationship between two specific characters!`;
				return inspectWildcard('relationships', relRows, prop);
			}
			if (table === 'stories') {
				// l0, all stories
				if (!record) return data.stories.map(s => s.id).join('\n');
				// l1, fetch content
				if (record === '*') return inspectWildcard('stories', data.stories, prop);
				let story = storyMap.get(record);
				if (!story) return `Error: story "${record}" not found.`;
				if (!prop) return await fetchContent(story.url);
				// l2, prop
				if (prop === '*') return printObj(story);
				if (!hasValue(story[prop])) return `Error: property "${prop}" does not exist on record.`;
				return printValue(story[prop]);
			}
			if (table === 'timeline') {
				// level 0, return all events
				if (!record) return data.tl.map(e => e.label).join('\n');
				// level 1, must wildcard
				if (record !== '*') return `Error: timeline table cannot be viewed individually. Try \`i timeline * label\` as an example.`;
				return inspectWildcard('timeline', data.tl, prop);
			}
			if (table === 'world') {
				// l0, all world
				if (!record) return data.world.map(w => w.id).join('\n');
				// l1, fetch content
				if (record === '*') return inspectWildcard('world', data.world, prop);
				let world = worldMap.get(record);
				if (!world) return `Error: world record "${record}" not found.`;
				if (!prop) return await fetchContent(world.url);
				// l2, prop
				if (prop === '*') return printObj(world);
				if (!hasValue(world[prop])) return `Error: property "${prop}" does not exist on record.`;
				return printValue(world[prop]);
			}
			if (table === 'gallery') {
				// level 0, return all imgs
				if (!record) return data.gallery.map(i => i.id).join('\n');
				// level 1, return all props the img has
				if (record === '*') return inspectWildcard('gallery', data.gallery, prop);
				let img = galleryMap.get(record);
				if (!img) return `Error: image "${record}" not found.`;
				if (!prop) return printObj(img);
				// level 2, return value of prop
				if (prop === '*') return printObj(img);
				if (!hasValue(img[prop])) return `Error: property "${prop}" does not exist on record.`;
				return printValue(img[prop]);
			}
			return `Error: table ${$[1]} not found.`;
		}
	},
	{
		name: ['filter', 'f'],
		execute: ($, previous) => {
			if (!(previous instanceof Filterer))
				return `Error: filter requires a piped inspect with a wildcard record. Example: inspect characters * | filter tag coastline`;
			return previous.filter($.slice(1));
		}
	},
	{
		name: ['open'],
		execute: $ => {
			if (!$[2]) return `Error: record must be specified.`;
			if ($[1] === 'characters') {
				let ch = characterMap.get($[2]);
				if (!ch) return `Error: character "${$[2]}" not found.`;
				window.open(ch.url);
				return 'Success.';
			}
			if ($[1] === 'stories') {
				let story = storyMap.get($[2]);
				if (!story) return `Error: story "${$[2]}" not found.`;
				window.open(story.url);
				return 'Success.'
			}
			if ($[1] === 'world') {
				let world = worldMap.get($[2]);
				if (!world) return `Error: world record "${$[2]}" not found.`;
				window.open(world.url);
				return 'Success.'
			}
			if ($[1] === 'gallery') {
				let gallery = galleryMap.get($[2]);
				if (!gallery) return `Error: image "${$[2]}" not found.`;
				window.open(gallery.url);
				return 'Success.'
			}
			return `Error: only characters, stories, and world tables allowed.`;
		}
	},
	{
		name: ['man', 'manual'],
		execute: $ => {
			if (!$[1]) return `What manual page do you want?
For example, try 'man man'.`;
			if ($[1] === 'help') return `HELP: get help.
	Usage: help
Outputs instructions on how to use the TIROS database system.`;
			if ($[1] === 'man') return `MAN: check manual.
	Usage: man <command>
Outputs the manual entry of that command. Arguments wrapped in <> are required, while those in [] are optional. "..." inside the argument name means it accepts an arbitrary number of values.
	Example: man tables`;
			if ($[1] === 'set') return `SET: configurations.
	Usage: set <config> <value>
Sets <config> to <value>.
Available configuration options:
- username: Changes your username and home directory.
- theme: Changes the theme color of your terminal. Accepted values are either hex codes or character names.
	Example: set theme sparky; set theme #0cf; set username sparky`;
			if ($[1] === 'tables') return `TABLES: list tables in database.
	Usage: tables [name]
When used without arguments, outputs the list of tables within the database. With used with an argument, outputs the columns within the table.
	Example: tables characters`;
			if ($[1] === 'i' || $[1] === 'inspect') return `INSPECT: inspect a record.
	Usage: inspect <table> [record/*] [property/*]
Retrieve the list of entries of a table, or the value of a property.
When used with only a table, it outputs a list of all the records in the table. Then you can look through that list and pick what interests you, and add the name of tha record to the command to learn more about it! After that, you can also retrieve a specific property of that record.
Examples: i characters
		  i characters sparky
		  i characters sparky color
Use a wildcard on the record argument to list every record in a table (e.g. \`i characters *\`, \`i stories *\`). This is meant to be combined with the filter pipe and cannot be used on its own. Use \`man filter\` to learn more.
Use a wildcard on the property argument (e.g. \`i characters sparky *\`) to list all properties at once. You may see an "[object]" printed sometimes, and that means you'll have to inspect that property specifically to see its contents.`;
			if ($[1] === 'f' || $[1] === 'filter') return `FILTER: filter records by conditions.
	Usage: inspect <table> * [property/*] | filter <property> [value] [-x/--exclude] [-s/--search]
This is a pipe-only command and only works when the first command in the chain, inspect, has a wildcard in the records argument. Otherwise, there'd be nothing to filter!
If no [value] is provided, the filter command will then filter for all records that have the <property>. If [value] is provided, it will filter for all records where the <property> is or includes the value. Examples:
- i characters * | filter nationality bauhinian
- i characters * | filter tag coastline
The --exclude flag will remove all matching records from the final result. The --search flag will match anything that includes the value; otherwise the matching would be exact.
If the inspect command has a property chosen, that command will perform an implicit filter for all records that contain the property. For example, this will filter for characters with no full name, but has a nickname, and output that nickname only.
- i characters * nickname | filter full-name -x`;
			if ($[1] === 'open') return `OPEN: open the corresponding website page for a record.
	Usage: open <table> <record>
The only tables that can do this are characters, stories, world, and gallery.
	Example: open character sparky`;
			if ($[1] === 'classify') return `CLASSIFY: your Swiss-Army Knife for all your secret needs.
	Usage: classify <mode> <filename> [output]
Classify features two modes: redact and unredact. Redact mode uses our advanced AI to know exactly what parts of the file should be redacted. Unredact mode merely reverses the redaction.
If no output filename is specified, default filenames inferred from the input filename will be used.
	Examples: classify redact secretfile.txt
			  classify unredact redactedfile.secret${classifyInstalled ? '' : `

Note: Classify is temporarily uninstalled from your machine, though this manual page was cached. Use apt install classify to reinstall it.`}`;
			if ($[1] === 'cd') return `CD: change directory.
	Usage: cd [directory]
If no directory is provided, you will be taken to your home directory.`;
			if ($[1] === 'ls') return `LS: list contents of the current working directory.
	Usage: ls [-a]
This command can only list the contents of the current working directory. To view contents of another directory, switch into it first!
The -a flag will show hidden files and directories.`;
			if ($[1] === 'cat') return `CAT: concatenate.
	Usage: cat <filename>
That was a lie. cat can only display the contents of one file. In the current directory, no less. All other arguments will be ignored.`;
			return `No manual entry for ${$[1]}.`;
		}
	},
	// linux natives
	{
		name: ['rm'],
		execute: $ => {
			if ($[1] == '-rf' && $[2] == '/') {
				terminal.remove();
				return;
			}
			return `${$.join(' ')}: Permission denied.`
		}
	},
	{
		name: ['exit', 'logout'],
		execute: $ => {
			return `Sorry, browser restrictions prevent me from closing the tab! To exit, you will need to close it yourself.`;
		}
	},
	{
		name: ['echo'],
		execute: $ => {
			return `${$.slice(1).join(' ')}`;
		}
	},
	{
		name: ['sudo'],
		execute: $ => {
			if (username !== 'mss') return 'You do not have sudo permissions. This incident has been reported to the Ministry of State Security of the Republic of Bauhinia.';
			return 'You are already in sudo mode by default. No further action needs to be taken.';
		}
	},
	{
		name: ['kill'],
		execute: $ => {
			if ($[1] === '274') return 'kill: Permission denied. This incident has been reported to the Ministry of State Security of the Republic of Bauhinia.';
			return "kill: Permission denied"
		}
	},
	{
		name: ['pwd'],
		execute: $ => {
			return tildeToPath();
		}
	},
	{
		name: ['ps'],
		execute: $ => {
			if ($[1] === 'aux')
				return `USER         PID   TTY   CMD
root           1   ?     /sbin/init
root           2   ?     /init
root         189   ?     /usr/lib/systemd/systemd-logind
mss          274   ?     mss-watchdog
${username.slice(0, 9).padEnd(9, ' ')}    573   ?     /usr/lib/systemd/systemd --user
${username.slice(0, 9).padEnd(9, ' ')}   1023   pts/1 stsh
${username.slice(0, 9).padEnd(9, ' ')}   1084   pts/1 ps aux`;
			if (!$[1])
				return `USER         PID   TTY   CMD
${username.slice(0, 9).padEnd(9, ' ')}   1023   pts/1 stsh
${username.slice(0, 9).padEnd(9, ' ')}   1084   pts/1 ps`;
		}
	},
	{
		name: ['apt'],
		execute: $ => {
			if (username !== 'mss') return `apt: Permission denied.`;
			if ($[1] !== 'install') return `Unknown command. Available commands:
- install`;
			if (!$[2]) return `Please specify a package name.`;
			if ($[2] !== 'classify') return `Error: package "${$[2]}" not found.`;
			classifyInstalled = true;
			return `Package successfully installed.`;
		}
	},
	{
		name: ['cd'],
		execute: $ => {
			if (!$[1]) {
				pwd = '~';
				return;
			};
			let current = tildeToPath();
			let newPath = new URL($[1], `file://${current === '/' ? '' : current}/`)
				.pathname
				.replace(`/home/${username}`, '~')
				.replace(/(?<!^)\/$/, ''); // remove trailing slash
			// special: /home
			if (newPath.startsWith('/home/') && newPath !== '/home/mss') return `That was just a little easter eggs thing; you can't actually go in there. Sorry!`;
			if (!fileSystem[newPath]) return `cd: ${newPath}: No such file or directory.`;
			if (fileSystem[newPath].perm === false && username !== 'mss') return `cd: ${newPath}: Permission denied.`;
			pwd = newPath;
		}
	},
	{
		name: ['ls'],
		execute: $ => {
			let output = '';
			if ($[1] && $[1] !== '-a') return `Error: ls only accepts one flag. Check the manual for more!`;
			// special: /home
			if (pwd === '/home') {
				let pastNames = localStorage.getItem('usernames');
				let nameSet = new Set(pastNames ? pastNames.split(',').concat([username]) : [username]);
				nameSet.delete('mss');
				nameSet = [...nameSet];
				return `mss/\n${nameSet.join('/\n')}/`;
			}
			// folders
			output += fileSystem[pwd].files
				.filter(f => f.folder && ($[1] === '-a' || !f.hidden))
				.map(f => f.name + '/\n') // this to add trailing slash folder indicator; and newline instead of join for convenience leading into files section
				.join('');
			// then files
			output += fileSystem[pwd].files
				.filter(f => !f.folder && ($[1] === '-a' || !f.hidden))
				.map(f => f.name).join('\n');
			return output;
		}
	},
	{
		name: ['cat'],
		execute: $ => {
			if (!$[1]) return `What file would you like to view?`;
			let file = fileSystem[pwd].files.find(f => f.name.toLowerCase() === $[1]);
			if (!file) return `cat: ${$[1]}: No such file or directory.`;
			if (file.folder) return `cat: ${$[1]}: Is a directory.`;
			if (typeof file.content === 'function') return file.content();
			return file.content;
		}
	},
	{
		name: ['classify'],
		execute: $ => {
			if (!$[1]) return `Please specify an action: redact or unredact?`;
			if (!$[2]) return `Please specify an input file name!`;
			let file = fileSystem[pwd].files.find(f => f.name.toLowerCase() === $[2]);
			if (!file) return `Error: file "${$[2]}" not found.`;
			if ($[1] === 'redact') return `Error: insufficient balance. Please contact your administrator and purchase more tokens.`;
			if ($[1] === 'unredact') {
				let filename = $[3] ? cleanName($[3], $[2] + '.unredacted') : $[2] + '.unredacted';
				let message;
				try {
					message = getMessage($[2], false);
				} catch (e) {
					return `Error: file is not redacted in the first place!`;
				}
				let existing = fileSystem[pwd].files.find(f => f.name === filename);
				if (existing) existing.content = message;
				else fileSystem[pwd].files.push({ name: filename, content: message });

			}
		}
	}
];

async function handleInput(parsed) {
	let previous;
	for (let z = 0; z < parsed.length; z++) {
		let curr = parsed[z];
		let command = commands.find(c => c.name.includes(curr[0]));
		if (!command) return `${curr[0]}: command not found.`
		// command & args ($) & previous input (piped)
		previous = await command.execute(curr, previous);
	}
	if (previous instanceof Filterer) return previous.output();
	return previous || '';
}

function parseCommand(line) {
	let pipes = [];
	let parts = line.trim().toLowerCase().split('|');
	for (let z = 0; z < parts.length; z++)
		pipes.push(parts[z].trim().split(' ').filter(Boolean));
	return pipes.filter(Boolean);
}
// if quotes detected, say "no i dont parse quotes who do you think i am"

function printObj(obj) {
	let result = '';
	for (let key of Object.keys(obj)) {
		result += key + ': ';
		if (Array.isArray(obj[key])) result += obj[key].join(', ');
		else if (typeof obj[key] === 'object') result += '[object]';
		else result += obj[key];
		result += '\n';
	}
	return result;
}

function hasValue(value) {
	if (value === undefined || value === null || value === '') return false;
	if (Array.isArray(value)) return value.length > 0 && !value.every(v => !v);
	if (typeof value === 'object') return Object.keys(value).length > 0;
	return true;
}

function includesValue(value, target, search) {
	target = target.toLowerCase();
	if (search) {
		if (Array.isArray(value))
			return value.some(item => item.toLowerCase().includes(target));
		if (value && typeof value === 'object')
			return Object.entries(value).some(([key, val]) =>
				key.toLowerCase().includes(target) || val.toLowerCase().includes(target)
			);
		return value.toLowerCase().includes(target);
	}
	if (Array.isArray(value))
		return value.some(item => item.toLowerCase() === target);
	if (value && typeof value === 'object')
		return Object.entries(value).some(([key, val]) =>
			key.toLowerCase() === target || val.toLowerCase() === target
		);
	return value.toLowerCase() === target;
}

function printValue(value) {
	if (Array.isArray(value)) return value.join(', ');
	if (value && typeof value === 'object') return printObj(value);
	return String(value);
}

function inspectWildcard(table, rows, prop) {
	if (!prop) return new Filterer(table, rows, null);
	if (prop === '*') return new Filterer(table, rows, '*');
	let filtered = rows.filter(row => hasValue(row[prop]));
	if (!filtered.length) return `Error: property "${prop}" does not exist on any ${table} record.`;
	return new Filterer(table, filtered, prop);
}

async function fetchContent(url) {
	try {
		let response = await fetch(url);
		if (!response.ok) throw new Error`HTTP error ${response.status}`;
		let parser = new DOMParser();
		let dom = parser.parseFromString(await response.text(), 'text/html');
		return Array.from(dom.querySelector('main').querySelectorAll('p')).map(p => p.innerText).join('\n\n');
	} catch (e) {
		return e.toString();
	}
}

function cleanName(name, backup) {
	return name.trim()
		.replaceAll(' ', '-')
		.replace(/[^a-zA-Z0-9\-]/g, '')
		.replace(/[-]+/g, '-')
		.replace(/^-/, '')
		.replace(/-$/, '')
		.substring(0, 30) || backup;
}

function getMessage(name, redacted) {
	if (!messages[name]) throw new Error(`msg ${name} not found`);
	if (redacted) return messages[name].replaceAll(/\|\|[^\|]+\|\|/g, match => '█\u200B'.repeat(match.length));
	else return messages[name].replaceAll('||', '');
}

function tildeToPath() {
	return pwd.replace('~', `/home/${username}`);
}

class Filterer {
	constructor(table, records, prop) {
		this.table = table;
		this.records = records;
		this.prop = prop;
	}

	filter(args) {
		let exclude = false;
		let search = false;
		let realArgs = [];
		for (let arg of args) {
			if (arg === '-x' || arg === '--exclude') exclude = true;
			else if (arg === '-s' || arg === '--search') search = true;
			else realArgs.push(arg);
		}
		let prop = realArgs[0];
		if (!prop) return this;
		let value = realArgs.length > 1 ? realArgs.slice(1).join(' ') : undefined;
		// plurals
		if (prop === 'tag') prop = 'tags';
		if (prop === 'character') prop = 'characters';
		if (prop === 'category') prop = 'categories';
		// tl & gallery special before after
		if ((this.table === 'timeline' || this.table === 'gallery') && (prop === 'before' || prop === 'after')) {
			if (!value) return new Filterer(this.table, this.records, this.prop);
			let target = new Date(value);
			let records = this.records.filter(row => {
				let date = new Date(this.table === 'timeline' ? row.time : row.date);
				let within = prop === 'before' ? date < target : date > target;
				return exclude ? !within : within;
			});
			return new Filterer(this.table, records, this.prop);
		}

		let records = this.records.filter(row => {
			let has = hasValue(row[prop]);
			let match = value === undefined ? has : has && includesValue(row[prop], value, search);
			return exclude ? !match : match;
		});
		return new Filterer(this.table, records, this.prop);
	}

	output() {
		if (this.records.length === 0) return 'No matching records.';
		if (this.prop === '*')
			return this.records.map(row => printObj(row)).join('\n');
		if (this.prop)
			return this.records.map(row => printValue(row[this.prop])).join('\n');
		if (this.table === 'characters')
			return this.records.map(row => row.name.toLowerCase()).join('\n');
		if (this.table === 'stories' || this.table === 'world' || this.table === 'gallery')
			return this.records.map(row => row.id).join('\n');
		if (this.table === 'timeline')
			return this.records.map(row => row.label).join('\n');
		if (this.table === 'relationships')
			return this.records.map(row => row.characters.map(c => c.toLowerCase()).join('-')).join('\n');
	}
}
