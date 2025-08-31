const fs = require("fs");
const crypto = require("crypto");

const argPATH = process.argv[process.argv.length - 1];

let fileData;
try {
	fileData = fs.readFileSync(argPATH);
} catch (err) {
	console.error("Error reading source file:", err.message);
	process.exit(100);
}

let hashFileData;
try {
	hashFileData = fs.readFileSync(argPATH + ".sha256", "utf8").trim();
} catch (err) {
	console.error("Error reading .sha256 file:", err.message);
	process.exit(101);
}

const hash = crypto.createHash("sha256").update(fileData).digest("hex");


if (hash !== hashFileData) {
	console.error("Hash mismatch!");
	process.exit(102);
}

console.log("Hash OK!");