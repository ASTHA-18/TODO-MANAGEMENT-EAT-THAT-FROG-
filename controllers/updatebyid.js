const todo=require("../models/Todo.js");

const updatebyid = async function(req,res){


    
try{
//yha id lenge  user se ki konsa edit krna hai
const {id}=req.params;//URL me jo hai → req.params.Body me jo bhejte ho → req.body.Id URL me hai (/todos/68f3a1), isliye:
//upar vaali line ko aise bhi likh skte hai const id=req.params.id; → dono same hai
const {title ,subtitle,priorityClass,prioritynumber,description}=req.body;
if(!title || !subtitle || !priorityClass || !prioritynumber || !description){
    return res.status(400).json({
        success:false,  
        messgae:"All fields are required with proper info ,make sure you did not fill up with undefined or null or nothing"
    });
}
const idd=await todo.findByIdAndUpdate(id,{
    
    title:title,
    subtitle:subtitle,
    priorityClass:priorityClass, 
    prioritynumber:prioritynumber,
    description:description
},{runValidators:true,new:true});//runValidators:true → yha validation rules ko run krne ke liye ,new:true → updated document ko return krne ke liye

if(!idd)//yha agar null aya id toh error bhejege kyuki mongoose null pe error nhi deta
{return res.json({
    success:false,
    message:"TODO NHI MILA ,YA TOH DELETE HO CHUKA HAI YA TOH ID GALAT HAI"
})}

//agar update krne ke liye id mili toh success message and done
res.status(200).json({
    success:true,
    message:"TODO UPDATED SUCCESFULLY",
    data:idd
})
}
catch(err){
//agar nhi toh error message bhejenge
if(err.name==="CastError"){
    return res.status(400).json({
        success:false,
        message:"Invalid ID format"
    });}
    else{
        return res.status(500).json({
            success:false,
            message:err.message
        });
    }
        }
}

module.exports={updatebyid};