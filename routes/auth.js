const express = require("express");

const router = express.Router();

const authController = require("../controller/auth/authController");
const forgotPassword = require("../controller/auth/forgotPassword");
const resetPassword = require("../controller/auth/resetPassword");


// =====================================================
// LOGIN
// =====================================================

router.get("/login", authController.login);

router.post("/login", authController.loginPost);


// =====================================================
// SIGNUP
// =====================================================

router.get("/signup", authController.signup);

router.post("/signup", authController.signupPost);


// =====================================================
// LOGOUT
// =====================================================

router.get("/logout", authController.logout);


// =====================================================
// FORGOT PASSWORD
// =====================================================

// Show Forgot Password page
router.get("/forgot_password", (req, res) => {

    res.render("auth/forgot_password", {
        error: null,
        success: null
    });

});


// Process Forgot Password
router.post(
    "/forgot_password",
    forgotPassword.forgotPassword
);


// =====================================================
// RESET PASSWORD
// =====================================================

// Show Reset Password page
router.get(
    "/reset_password/:token",
    resetPassword.resetPasswordPage
);


// Process Reset Password
router.post(
    "/reset_password/:token",
    resetPassword.resetPassword
);


module.exports = router;