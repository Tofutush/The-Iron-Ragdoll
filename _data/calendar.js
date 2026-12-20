import characters from './characters.json' with {type: 'json'};
import daysJson from './holidays.json' with {type: 'json'};

let days = JSON.parse(JSON.stringify(daysJson));

// tf is this godawful code kid can future you fix it
for (let z = 0; z < characters.length; z++) {
	if (characters[z].attr?.Birth) {
		let monthDay = characters[z].attr.Birth.substring(5);
		let obj = {
			image: `${characters[z].name.toLowerCase()} thumb`,
			alt: `${characters[z].name}'s birthday`,
			url: `/characters/${characters[z].name.toLowerCase()}/`
		}
		if (days[monthDay]?.days instanceof Array) {
			days[monthDay].days.push(obj);
		}
		else if (days[monthDay] instanceof Object) {
			days[monthDay].days = [obj];
		} else {
			days[monthDay] = { days: [obj] };
		}
	}
}
const year = [
	['Jan', 31, 'Plum'],
	['Feb', 28, 'Powder'],
	['Mar', 31, 'Cotton'],
	['Apr', 30, 'Hibiscus'],
	['May', 31, 'Phoenix'],
	['Jun', 30, 'Lotus'],
	['Jul', 31, 'Lily'],
	['Aug', 31, 'Egg'],
	['Sep', 30, 'Orchid'],
	['Oct', 31, 'Bougainvillea'],
	['Nov', 30, 'Chrysanthemum'],
	['Dec', 31, 'Bauhinia']
];
let dates = [];
for (let z = 0; z < 12; z++) {
	let month = {
		name: year[z][0],
		days: [],
		bhname: year[z][2]
	};
	// actual month
	for (let x = 0; x < year[z][1]; x++) {
		let monthDay = `${(z + 1).toString().padStart(2, '0')}-${(x + 1).toString().padStart(2, '0')}`;
		month.days.push({
			type: 'date',
			date: x + 1,
			bdays: days[monthDay]
		});
	}
	dates.push(month);
}

export default dates;
