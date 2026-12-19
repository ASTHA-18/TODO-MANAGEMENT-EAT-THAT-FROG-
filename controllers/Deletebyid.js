const todo=require("../models/Todo.js");
const deleteById=async function(req,res){
  const id=req.params.id;
  try{
    //mujhe yha se lena hai id aur usko delete krne ke liye se krna hai
    const deleteTodo=await todo.findByIdAndDelete(id);
    if(!deleteTodo){
        return res.json({
            success:false,
            message:"Its already deleted "
        })
    }
    res.json({
        success:true,
        message:"TODO HAS BEEN DELETED SUCCESSFULLY",
        data:deleteTodo

    })


  }
  catch(err){
if(err.name==="CastError"){
    return res.status(400).json({
        success:false,
        message:" ID is wrong or its format is wrong"
    });

}

else{
    return res.status(500).json({
        success:false,
        message:err.message
    });
}
  }
}
  module.exports={deleteById};