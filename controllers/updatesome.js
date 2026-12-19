const todo = require ("../models/Todo.js");

const updatesome=async function (req,res){

    try{
        //take id
        const idd=req.params.id;
        const {title,subtitle,description,prioritynumber,priorityClass}=req.body;

        
const update=await todo.findByIdAndUpdate(idd,{
    title:title,
    subtitle:subtitle,
    description:description,
    prioritynumber:prioritynumber,
    priorityClass:priorityClass


},{new:true,runValidators:true})//i had used "true"here for truthy its good but if used"false" still it would be counted as truthy

if(!update){
    return res.status(400).json({
        success:false,
        message:"No id exists"
    })
}
res.status(200).json({
    succes:true,
    data:update,
    message:"TODO UPDATE HOGYA"
})
    }
    catch(err){
        if(err.name=="Casterror"){
            res.status(400).json({
success:false,
  
    message:"TODO ID INVALID "
            })
        }
        else{
res.status(500).json({
    success:false,
    message:"Server side issue"
})
    }}
}
module.exports={updatesome};