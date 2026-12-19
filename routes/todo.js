const express = require('express');
const router=express.Router();
//import controller
const {createTodo}=require("../controllers/Createtodo.js");
const {Gettodo}=require("../controllers/Gettodo.js");
const {gettodobyid}=require("../controllers/gettodobyid.js");
const {updatebyid}=require("../controllers/updatebyid.js");
const {deleteById}=require("../controllers/Deletebyid.js");
const {updatesome}=require("../controllers/updatesome.js")

//define the API routes
router.post("/createtodo",createTodo);//kis path ko kiss conntrolle rke saath map krna chate hai
router.get("/getalltodos",Gettodo);
router.get("/:id", gettodobyid);
router.delete("/:id", deleteById);
router.put("/:id",updatebyid);
router.patch("/:id",updatesome);

module.exports=router;



