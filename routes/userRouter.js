const express=require('express');
const { isUser } = require("../middleware/auth");
const Controller=require("../controller/userController");

const router=express.Router();

//HOME
router.get("/",Controller.home);

//USER DASHBOARD

router.get("/user_dashboard", isUser, Controller.user_dashboard);

module.exports=router;