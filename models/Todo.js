const mongoose = require("mongoose");  
//what do we wanna keep in a todo object,this model will be used b  controller 

//t tells MongoDB how a single document inside your todos collection should look (what fields it has, what data types they are, and validation rules).
//distribution of your data is a schema

//mongoose.Schema is a blueprint (or structure definition) in Mongoose that defines what fields a document
//  in MongoDB should have, what data types they should be, and what rules or validation they must follow.

//MongoDB itself is schema-less (it lets you save almost any JSON-like object),
//  so mongoose.Schema gives your app structure, consistency, and validation before saving data.
//schema defines the shape of the todo,the data types,validation rules and defaults.
const todoSchema = new mongoose.Schema(
    {
        title:{
            type:String,
            required:true,
            maxlength:100,
        },
        subtitle:{
            type:String,
            maxlength:100},

        description:{
            type:String,
            required:true,
            maxlength:1000
        },
        priorityClass:{
            type:String,
            required:true,
            enum:["A","B","C","D","E"],
            default:"A",
    },
        prioritynumber:{
            type: Number,
            required: true,
             min: [1, "Prio rity number must be at least 1"],
            max: [80, "Priority number cannot exceed 80"],
            default: 1,
             validate: {//a array list for validation logic refer the md file
            validator: Number.isInteger,
             message: "Priority number must be a whole number MAN",
  }}
        ,
        createdAt:{
            type:Date,
            required:true,
            default:Date.now
            
        },
        updatedAt:{
            type:Date,
            required:true,
            default:Date.now//in case nhi de paa rha hai value toh yeh add krde
        }},{strict:"throw",timestamps:true})//strict:true → agar schema me define nhi hai toh db me add hi mt krna)
//exported the model so that we can use it in controller
// The Action Interface: Binds that blueprint to MongoDB and exposes query/write methods like Todo.create(...), Todo.find(...), and Todo.findByIdAndUpdate(...).
//Date.now vs Date.now(): Passing Date.now (function reference) runs dynamically per new document, whereas Date.now() evaluates once when the module loads and freezes the timestamp
module.exports=mongoose.model("Todo",todoSchema);
// Internally, Mongoose keeps a registry (mongoose.models) of models 
// you've compiled so it knows what models exist in your app—that's why
//Mongoose.model
// a lookup table / index inside Mongoose that 
// maps a model name (like "Todo" or "User") to its compiled Model:
