const express=require('express');
const Controller=require("../controller/userController");

const router=express.Router();

// ================= HOME =================
router.get(
    "/",
    Controller.home
);


// ================= USER DASHBOARD =================

router.get(
    "/user_dashboard",
    Controller.user_dashboard
);

module.exports=router;