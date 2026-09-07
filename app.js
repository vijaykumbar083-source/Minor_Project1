const dns = require("node:dns");

dns.setDefaultResultOrder("ipv4first");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const express=require('express');
const mongoose=require('mongoose');

const app=express();
const DBURL="mongodb+srv://vijaykumbar083_db_user:root@cluster0.ybjn2ch.mongodb.net/Hiring_Plat";


const PORT=3001;

// MongoDB Connection
mongoose.connect(DBURL)
    .then(()=>{
        console.log("MongoDB Connected Successfully");

        app.listen(PORT,()=>{
            console.log(`Server Connected: http://localhost:${PORT}`);
    }); 
})
.catch((err)=>{
    console.log("MongoDB Connection Failed");
    console.log(err.message);
})




