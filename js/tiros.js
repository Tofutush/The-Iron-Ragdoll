const terminal = document.getElementById("terminal");
const outputDiv = terminal.querySelector("#output");
const promptDiv = terminal.querySelector("#prompt");
const inputDiv = terminal.querySelector("#input");

let pwd = '~';

let username;
let firstLine = true;
let hist = [];
let histIdx = 0;

function enterInput() {
	let input = inputDiv.value;

	if (firstLine) {
		firstLine = false;
		username = input.trim()
			.replaceAll(' ', '-')
			.replace(/[^a-zA-Z0-9\-]/g, '')
			.replace(/[-]+/g, '-')
			.substring(0, 40) || "guest";
		if (username === 'tofutush') username = 'very-funny';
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

Hello, ${username}! Type "help" to get started!
`;
	} else {
		if (hist.length == 0 || hist[hist.length - 1] !== input) {
			hist.push(input);
			histIdx = hist.length;
		}
		outputDiv.innerHTML += `<span class="colored">${username}@tiros:${pwd}$ </span>`;
		let output = handleInput(input);
		if (!output.endsWith('\n')) output += '\n';
		outputDiv.append(`${input}\n${output}`);
		promptDiv.innerHTML = `${username}@tiros:${pwd}$ `;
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
	- query (alias q): list the contents inside a given table, filtering them as you wish.
	- inspect (alias i): inspect a record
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
				let name = $[2].trim()
					.replaceAll(' ', '-')
					.replace(/[^a-zA-Z0-9\-]/g, '')
					.replace(/[-]+/g, '-')
					.substring(0, 40);
				if ($[2] === 'mss' && username !== 'mss') return 'Error: cannot elevate to administrator after logging in as non-admin.';
				if ($[2] === 'tofutush') return '倒　反　天　罡　？　？　？';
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
- relationship (relationship type)
- desc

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
			return `Error: table not found.`;
		}
	},
	{
		name: ['inspect', 'i'],
		execute: $ => {
			if (!$[1]) return `What table do you want to inspect? (Hint: you can use the tables command to see what tables there are!)`;
			if ($[1] === 'characters') {
				// level 0, return all characters
				if (!$[2]) return data.chs.map(c => c.name.toLowerCase()).join('\n') + '';
				let ch = data.chs.find(c => c.name.toLowerCase() === $[2]);
				if (!ch) return `Error: characters not found.`;
				// level 1, return all props the ch has
				if (!$[3]) return Object.keys(ch).join('\n') + '';
				let prop = ch[$[3]];
				if (!prop) return `Error: property does not exist on record.`;
				// level 2, return value of prop, unless palette
				if ($[3] === 'palette') {
					if (!$[4]) return Object.keys(ch.palette).join('\n');
				} else {
					if (Array.isArray(prop)) return prop.join(', ');
					return prop;
				}
				// level 3, only for palette
				// can only be reached if $[4]) has value, so statement redundant
				return prop[$[4]] || `Error: palette entry not found.`;
			}
			return `Error: table not found.`;
		}
	},
	{
		name: ['man'],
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
			if ($[1] === 'tables') return `TABLES: list tables in database
	Usage: tables [name]
When used without arguments, outputs the list of tables within the database. With used with an argument, outputs the columns within the table.
	Example: tables characters`;
			if ($[1] === 'i' || $[1] === 'inspect') return `INSPECT: inspect a record
	Usage: inspect <table> [properties...]
Retrieve the list of entries of a table, properties of an entry, or the value of a property! This may seem complicated, but all you need to do is specify the table you want to access. This command would output a list, and you can pick from that list what you find interesting to examine further!
This command has two types of output: lists, and values. If the output occupies multiple lines, then, well, it's probably a list! In this case, you can narrow further down. A good example is the "palette" property on characters (\`i characters sparky palette\` outputs a list of color names). To get the color values associated with the palette, add one item of the list to the end to make a new command like \`i characters sparky palette scar-inner\`. Then you will be able to see the hex code for Sparky's scar!
Use a wildcard (*) to match all. For example, \`i characters sparky palette *\` will give you all the hex codes immediately. Wildcards cannot be used to make nested lists. So \`i characters * palette\` results in an illegal wildcard, but \`i characters * bauhinian-name\` does not.
	Example: i characters, i stories a-nuke-from-moreland characters`;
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
			return "You don't get to decide who to kill."
		}
	}
];

function handleInput(input) {
	if (input.trim() === '') return '';
	let parsed = parseCommand(input.toLowerCase());
	let previous;
	for (let z = 0; z < parsed.length; z++) {
		let curr = parsed[z];
		let command = commands.find(c => c.name.includes(curr[0]));
		if (!command) return `${curr[0]}: command not found.`
		previous = command.execute(curr, z == parsed.length - 1, previous);
	}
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
