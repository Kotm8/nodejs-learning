require('dotenv').config();
const express = require("express");
const bodyParser = require("body-parser");
const cookieParser = require("cookie-parser")
const { nanoid } = require("nanoid");
const nunjucks = require("nunjucks");
const app = express();
const bcrypt = require('bcrypt');

const DB = {
	users: [{ _id: nanoid(), username: "admin", password: bcrypt.hashSync("admin", 10) }],
	sessions: {}
};

const findUserByUsername = async username =>
	DB.users.find(u => u.username === username);

const findUserBySessionId = async sessionId => {
	const userId = DB.sessions[sessionId];
	if (!userId) {
		return;
	}
	return DB.users.find(u => u._id === userId);
};

const createSession = async userId => {
	const sessionId = nanoid();
	DB.sessions[sessionId] = userId;
	return sessionId;
}

const deleteSession = async sessionId => {
	delete DB.sessions[sessionId];
}

nunjucks.configure("views", {
	autoescape: true,
	express: app,
});
app.use(cookieParser(process.env.COOKIE_SECRET));
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.set("view engine", "njk");

const auth = () => async (req, res, next) => {
	if (!req.signedCookies['sessionId']) {
		return next();
	}
	const user = await findUserBySessionId(req.signedCookies['sessionId']);
	req.user = user;
	req.sessionId = req.signedCookies['sessionId'];
	next();
}

app.get("/", auth(), (req, res) => {
	res.render("index", {
		user: req.user,
		authError: req.query.authError === 'true'
	});
});

app.post('/login', bodyParser.urlencoded({ extended: false }), async (req, res) => {
	const { username, password } = req.body;
	const user = await findUserByUsername(username);
	if (!user || !(await bcrypt.compare(password, user.password))) {
		return res.redirect('/?authError=true');
	}
	const sessionId = await createSession(user._id);
	res.cookie('sessionId', sessionId, { httpOnly: true, signed: true }).redirect("/")
});

app.post("/signup", bodyParser.urlencoded({ extended: false }), async (req, res) => {
	const { username, password } = req.body;

	if (!username || !password) {
		return res.status(400).send("Username and password are required");
	}

	const existingUser = await findUserByUsername(username);
	if (existingUser) {
		return res.status(400).send("User already exists");
	}

	const hashedPassword = await bcrypt.hash(password, 10);
	const newUser = { _id: nanoid(), username, password: hashedPassword, books: 0 };
	DB.users.push(newUser);

	const sessionId = await createSession(newUser._id);
	res.cookie("sessionId", sessionId, { httpOnly: true, signed: true }).redirect("/");
});

app.post("/logout", auth(), async (req, res) => {
	if (req.sessionId) {
		await deleteSession(req.sessionId);
		res.clearCookie("sessionId");
	}
	res.redirect("/");
});

const port = process.env.Port || 3000;

app.listen(port, () => {
	console.log(`Listening on http:localhost:${port}`);
});