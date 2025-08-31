const express = require("express");
const nunjucks = require("nunjucks");
const app = express();

const DB = {
	users: [{ _id: nanoid(), username: "admin", password: "admin", books: 0 }]
}

nunjucks.configure("views", {
	autoescape: true,
	express: app,
})
app.set("view engine", "njk");

app.get("/", (req, res) => {
	res.render("index");
})

const port = process.env.Port || 3000;

app.listen(port, () => {
	console.log(`Listening on gttp:localhost:${port}`);
})