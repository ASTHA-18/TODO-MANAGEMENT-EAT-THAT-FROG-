// purpose of this file i sthe user gets the todo by subtitle he decides as here there is no id that has integer maintaine din the db we gotta search either by subtitle i fthat todo existed
// or i think by priority and the alphabet,i dont know if i am thinking right
// but if a user wants to see a particular todo they would see it through priority number or alphabet
//thinkinh the forntend we would create would have list o fall todos an dwhen we click on one it searches it by pririty number i dont knwo i guess this is how it is 


const Todo=require("../models/Todo.js");

 const gettodobyid=async function(req,res){
try{
//mujhe chahiye id jo user ne bheja hai in the url
const {id}=req.params;
const todoo =await Todo.findById(id);
//  ID sahi thi, par us ID ka todo hai hi nahi
// (maan lo kisi ne delete kar diya tha)

// Mongoose error nahi deta. Wo chupchaap null de deta hai.

// Matlab tumhara catch nahi chalega. Code aage badh jayega aur null client ko bhej dega, wo bhi 200 ke saath — jhooth bol diya.

// → Isliye khud check karna padega: "null hai kya?" → 404 bhejo
if(!todoo){
    return res.status(404).json({
        success:false,
        message:"Todo not found"
    });
}
res.status(200).json({
    success:true,
    data:todoo,
    message:`Todo ${id} fetched successfully`
})


//mujhe uss id ko select krke mongo db main find krna hai todo
//aur client ko response share krdena hai
}
catch(err){
    //jo error hai usey catch krna hai yha 
    //aur user ko send krna hai
    if(err.name==="CastError"){
        return res.status(400).json({
            success:false,
            message:"Invalid ID format"
        });
    }
    else
// Jaise koi /todos/abc hit kar de.

// abc ObjectId ban hi nahi sakta (ObjectId 24 character ka hex hota hai). Mongoose error throw karega — CastError.

// → Ye catch me jayega. Par ye client ki galti hai, server ki nahi. Toh 400 theek hai, 500 nahi.
    {
        res.status(500).json({
            success:false,
            message:err.message
        });
    }
}

}

module.exports={gettodobyid};