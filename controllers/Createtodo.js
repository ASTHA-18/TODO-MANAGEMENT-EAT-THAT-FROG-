
const Todo = require("../models/Todo.js");
//if i want to make an todo object and insert
//  in db so we must know schema of the todo
//  so it stays in model so we gotta import
//  it in here

//agar hum controlle rtak aaye hai,toh voh kisi route
// se mapped hoga,humne uss route/path ko hit kiya 
// hai tabhi hum aaye hai controller tak
//jis bhi route tak yha pohchoge uske liye route handler likhna pdega
//jese button pe click krna ek event hota hai ,us evene tko handl ekrne ke liye
//hum event handler likhte hai vese hi route handler hota hai route ko handle krne ke liye jab uspe hit hoga


//har path kisi controller se mapped hoga
//get ka alag controller hoga ,post ka alg
//route handler definition

// this is a controller file so we will write 
// the logic to create a new todo object and
//  save it in db
//schema is the contract that defines teh shape of  a todo,data type ,validation rules and defaults
//we created a function create todo

//todo type ka object bnao aur usko db main insert kro

exports.createTodo =async(req,res)=>{
    //logic to create a new todo
  try{  //extract title,subtitle.. ,..,description form req body
    const {title,subtitle,priorityClass,prioritynumber,description}=req.body;
    //create a new todo object using the model and
    //  insert it in db
    if(!req.body.title || !req.body.subtitle || !req.body.priorityClass || !req.body.prioritynumber || !req.body.description){
        return res.status(400).json({
            success:false,
            message:"All fields are required"
        });
    }
    if(prioritynumber<1 || prioritynumber>80){
        return res.status(400).json({
            success:false,      
      message:"Priority number must be between 1 and 80"
        });
    }
    const response=await Todo.create({
        title:title,
        subtitle:subtitle,
        priorityClass:priorityClass,
        prioritynumber:prioritynumber,
        description:description
    });
    //send a json response with a  successful flag
 res.status(201).json({
    success:true,
    data:response,
    message:"Todo created successfully"
});
}

  catch(err){
    if(err.name==="castError"){
        return res.status(400).json({
            success:false,      
      message:"Invalid ID format"
        });
    }
  console.error({
      name: err.name,
      message: err.message,
      code:err.code,
      stack: err.stack,
      path: req.originalUrl,
      method: req.method,
    });
    

    res.status(500).json({
      success: false,
      message: err.message || "Error while creating todo",
        })

}}

