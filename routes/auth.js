const express = require("express");

const router = express.Router();

const authController = require("../controller/authController");

//login
router.get("/login", authController.login);
router.post("/login", authController.loginPost);

//signup
router.get("/signup",authController.signup);
router.post("/signup", authController.signupPost);

//logout
router.get("/logout", authController.logout);

module.exports = router;