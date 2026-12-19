const mongoose =require("mongoose");
require('dotenv').config()//jo bhi env ke andar define kiya hoga voh saara load hojayega ape process object ke andar
//to make  a connection between our application and database
//agar mujhe db url ko feed in process env ke anddar then we need to install dotevnv library
//ab yeh function promise RETURN krta hai,taki server.js isko await kr ske
//async function hamesha promise return krta hai
//error ko yha catch nhi kr rhe - upar throw hone do,exit ka faisla server.js lega
//reason: config ka kaam connect krna hai,app ko zinda rakhna ya marna uska kaam nhi
  const dbconnect=async()=>{
    await mongoose.connect(process.env.DATABASE_URL);
    console.log("db connection successful");
  }


module.exports =dbconnect;

//humne ek functon create kiya h jo nodejs application aur database ke beech mai connection ensure krta hai,this makes the connection ensurement 