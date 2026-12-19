// #i need to get all todos we created 
// #what i need here-
// #a controller with logic where i can fetch form mongo todos i created 
// #and send the response to the client

//my doubt-why to use todo if there i no validation involved
//Todo = us collection ka remote control — batata hai kis collection pe kaam karna hai (todos), aur usi pe .find(), .create() jaise buttons milte hain.


const Todo=require("../models/Todo.js");

const Gettodo=async function(req,res){
    try{
        //fetch the data from mongodb
        const alltodos=await Todo.find();
        //send the response to the client
        res.status(200).json({
            success:true,
            data:alltodos,
            message:"Todos fetched successfully"
        });
    }
    //    res.json(x) teen kaam karta hai
// x ko string banata hai → JSON.stringify
// header lagata hai → Content-Type: application/json
// res.send() ko call karta hai → asli bhejna yahin hota hai
    
    catch(err){
        //send the error response to the client
        res.status(500).json({success:false,
            error: err.message});
    }
}
module.exports={Gettodo};
