const dns = require("node:dns");

dns.setDefaultResultOrder("ipv4first");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const MongoDBStore = require("connect-mongodb-session")(session);

// Routes
const userRouter = require("./routes/userRouter");
const auth = require("./routes/auth");
const recruiterRouter = require("./routes/recruiterRouter");

const app = express();

const DBURL ="mongodb+srv://vijaykumbar083_db_user:root@cluster0.ybjn2ch.mongodb.net/Hiring_Plat";

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());


// ===============================
// MongoDB Session Store

const store = new MongoDBStore({
    uri: DBURL,
    collection: "sessions"
});

store.on("error", (error) => {
    console.log("Session Store Error:");
    console.log(error);
});

// ===============================
// Session

app.use(session({
    secret: "hireai-secret-key",
    resave: false,
    saveUninitialized: false,

    store: store,

    cookie: {
        maxAge: 1000 * 60 * 60, // 1 hour
        httpOnly: true
    }
}));


// ===============================
// Make session available in EJS
app.use((req, res, next) => {

    res.locals.isLoggedIn = req.session.isLoggedIn || false;
    res.locals.userType = req.session.userType || null;
    res.locals.userId = req.session.userId || null;

    next();
});


// ===============================
// Routes

app.use("/", userRouter);
app.use("/recruiter_dashboard", recruiterRouter);
app.use("/", auth);

// ===============================
// View Engine

app.set("view engine", "ejs");

// ===============================
// MongoDB Connection

const PORT = 3001;
mongoose.connect(DBURL)
    .then(() => {

        console.log("MongoDB Connected Successfully");

        app.listen(PORT, () => {
            console.log(`Server Connected: http://localhost:${PORT}`);
        });

    })
    .catch((err) => {

        console.log("MongoDB Connection Failed");
        console.log(err.message);

    });