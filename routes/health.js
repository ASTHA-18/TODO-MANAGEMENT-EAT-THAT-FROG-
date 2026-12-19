// //humne yha kya chahie
// hume yha ek health controller chahiye
const express= require("express");
const health=require ("../controllers/health.js");

// hume router bhi lena hai 
const router=express.Router();


router.get("/health",health);
module.exports=router;