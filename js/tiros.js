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
		outputDiv.append(`${input}\n${handleInput(input)}`);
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
TIROS is a custom build of Ubuntu. As a non-admin, you only have read permissions.
`;
		}
	},
	{
		name: ['set'],
		execute: $ => {
			if ($[1] === 'username') {
				if (!$[2]) return 'Error: no username specified.\n';
				let name = $[2].trim()
					.replaceAll(' ', '-')
					.replace(/[^a-zA-Z0-9\-]/g, '')
					.replace(/[-]+/g, '-')
					.substring(0, 40);
				if ($[2] === 'mss' && username !== 'mss') return 'Error: cannot elevate to administrator after logging in as non-admin.\n';
				if ($[2] === 'tofutush') return '倒　反　天　罡　？　？　？\n';
				username = name || username;
			} else if ($[1] === 'theme') {
				if (!$[2]) return 'Error: no color specified. Color can be a hex code or a character name.\n';
				if ($[2][0] === '#') {
					if ($[2].length === 4 || $[2].length === 7) terminal.style.setProperty('--color', $[2]);
					else return 'Error: Malformed hex code.\n';
					return;
				}
				let ch = data.chs.find(c => c.name.toLowerCase() === $[2]);
				if (ch) terminal.style.setProperty('--color', ch.color);
				else return `Error: Character not found.\n`;
			}
		}
	},
	{
		name: ['man'],
		execute: $ => {
			if (!$[1]) return `What manual page do you want?
For example, try 'man man'.
`;
			if ($[1] === 'help') return `HELP: get help.
	Usage: help
Outputs instructions on how to use the TIROS database system.
`;
			if ($[1] === 'man') return `MAN: check manual.
	Usage: man <command>
Outputs the manual entry of that command. Arguments wrapped in <> are required, while those in [] are optional.
	Example: man tables
`;
			if ($[1] === 'tables') return `TABLES: list tables in database
	Usage: tables [name]
When used without arguments, outputs the list of tables within the database. With used with an argument, outputs the columns within the table.
	Example: table characters
`;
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
			return `${$.join(' ')}: Permission denied.\n`
		}
	},
	{
		name: ['exit', 'logout'],
		execute: $ => {
			return `Sorry, browser restrictions prevent me from closing the tab! To exit, you will need to close it yourself.\n`;
		}
	},
	{
		name: ['echo'],
		execute: $ => {
			return `${$.slice(1).join(' ')}\n`;
		}
	},
	{
		name: ['sudo'],
		execute: $ => {
			if (username !== 'mss') return 'You do not have sudo permissions. This incident has been reported to the Ministry of State Security of the Republic of Bauhinia.\n';
			return 'You are already in sudo mode by default. No further action needs to be taken.\n';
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
		if (!command) return `${curr[0]}: command not found.\n`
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
