const express = require("express");

const router = express.Router();

const authController = require("../controller/authController");

router.get("/login", authController.login);
router.get("/signup",authController.signup);

module.exports = router;