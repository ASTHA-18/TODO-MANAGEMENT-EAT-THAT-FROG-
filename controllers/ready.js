//here we dont need model schema so not iporting todo

//here i would be creatinga fucntionfro health check by any hosting platform?i guess liek render or kubernetes if work are erong you cna make me corrcet
const mongoose =require ("mongoose");
const ready=function (req,res){
  if(mongoose.connection.readyState===1){
    res.status(200).json({
// success:"db connected hai"
success:true
    });
  }

  else{
    if(mongoose.connection.readyState===0){
    return res.status(503).json({
success:false,
message:"disconnected"
    })}

     if(mongoose.connection.readyState===2){
    return res.status(503).json({
success:false,
message:"connecting"
    })}

     if(mongoose.connection.readyState===3){
    return res.status(503).json({
success:false,
message:"disconnecting"
    })}
    //i thught covering all the numbers mongoose readystate 
    // many send is ocvered os nonneed of else but hre if its out of this range thenwe need to handle it through else statement
    else{
          return res.status(503).json({
success:false,
message:"some error"
    })
    }
}
  }


  module.exports=ready;