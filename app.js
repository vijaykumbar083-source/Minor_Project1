const dns = require("node:dns");

dns.setDefaultResultOrder("ipv4first");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const express=require('express');


const app=express();


const PORT=3001;

app.listen(PORT,()=>{
    console.log(`Server Connected: http://localhost:${PORT}`);
});



