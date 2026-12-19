// //humne yha kya chahie
// hume yha ek health controller chahiye
const express= require("express");
const ready=require ("../controllers/ready.js");

// hume router bhi lena hai 
const router=express.Router();


router.get("/ready",ready);
module.exports=router;