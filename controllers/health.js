const health= function(req,res){
res.status(200).json({
    success:true,
    message:"node process chal rhi hai pal"
})

}

//export mt bholna
module.exports=health;