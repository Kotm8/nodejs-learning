const args = process.argv.slice(2,);
if (args.length === 0) {
	console.log("No search terms provided");
	process.exit(0);
}
const searchPerson = (name) => fetch(`https://www.swapi.tech/api/people/?expanded=true&name=${encodeURIComponent(name)}`)
	.then(res => res.json())
	.then(res => {
		if (res.result.length === 0) {
			console.log(`"${name}" not found`)
		}
		return res.result;
	})
	.then((data) => {
		return data
	})
	.catch(err => {
		console.error(`Error fetching '${name}':`, err.message);
		return [];
	});


Promise.all(args.map(searchPerson))
	.then(data => data.flat())
	.then(unfilteredData => {
		if (unfilteredData.length === 0) {
			console.log("found nothing");
			process.exit(0);
		}
		let seen = new Set();
		let filteredData = []
		unfilteredData.forEach(person => {
			if (!seen.has(person.properties.name)) {
				seen.add(person.properties.name);
				filteredData.push(person);
			}
		});
		return filteredData
	})
	.then(people => {
		console.log(`Total results: ${people.length}`);
		let names = people.map(person => person.properties.name).sort((a, b) => a.localeCompare(b))
		console.log(`All: ${names.join(", ")}.`)
		let min = {};
		let max = {};
		min.height = people[0].properties.height;
		min.name = people[0].properties.name;
		max.height = people[0].properties.height;
		max.name = people[0].properties.name;
		people.forEach(person => {
			if (Number(min.height) > Number(person.properties.height)) {
				min.height = person.properties.height;
				min.name = person.properties.name;
			}
			if (Number(max.height) < Number(person.properties.height)) {
				max.height = person.properties.height;
				max.name = person.properties.name;
			}
		}
		);
		console.log(`Min height: ${min.name}, ${min.height} cm.`)
		console.log(`Max height: ${max.name}, ${max.height} cm.`)
	})

