const dns = require("node:dns");
const path = require("path");


dns.setDefaultResultOrder("ipv4first");


dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");

// MongoDB session store
const MongoStore = require("connect-mongo").default;

// Routes
const userRouter = require("./routes/userRouter");
const auth = require("./routes/auth");
const recruiterRouter = require("./routes/recruiterRouter");

const app = express();


// =====================================================
// MongoDB URL
// =====================================================

const DBURL ="mongodb+srv://vijaykumbar083_db_user:root@cluster0.ybjn2ch.mongodb.net/Hiring_Plat";


// =====================================================
// Middleware
// =====================================================

app.use(express.urlencoded({ extended: true }));
app.use(express.json());


// =====================================================
// SESSION
// =====================================================

app.use(
    session({
        secret: process.env.SESSION_SECRET || "hireai-secret-key",

        resave: false,

        saveUninitialized: false,

        store: MongoStore.create({
            mongoUrl: DBURL,
            collectionName: "sessions"
        }),

        cookie: {
            maxAge: 60 * 60 * 1000, // 1 hour
            httpOnly: true,
            secure: false
        }
    })
);

// =====================================================
// MAKE SESSION AVAILABLE IN EJS
// =====================================================
app.use((req, res, next) => {

    res.locals.isLoggedIn =
        req.session.isLoggedIn || false;

    res.locals.userName =
        req.session.userName || "";

    res.locals.userType =
        req.session.userType || "";

    next();
});


// =====================================================
// ROUTES
// =====================================================
app.use("/", userRouter);
app.use("/recruiter_dashboard", recruiterRouter);
app.use("/", auth);


// =====================================================
// VIEW ENGINE
// =====================================================

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));


// =====================================================
// MONGODB CONNECTION
// =====================================================
const PORT = 3001;

mongoose
    .connect(DBURL)
    .then(() => {

        console.log("MongoDB Connected Successfully");

        app.listen(PORT, () => {

            console.log(
                `Server Connected: http://localhost:${PORT}`
            );

        });

    })
    .catch((err) => {

        console.log("MongoDB Connection Failed");

        console.log(err.message);

    });