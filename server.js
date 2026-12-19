const express=require("express");
const app=express();


//load config from env filea
//Calling require("dotenv").config() at the start of your app reads that .env file and
//  copies those values into Node's process.env so the rest of your code can access them.
require("dotenv").config();

const port=process.env.PORT || 3000;

//middleware to parse json request body
try{
    app.use(express.json());
} catch (error) {
    return res.status(400).json({
        success:false,
        message:"Invalid JSON format"
    });
}

//import routes for todo api
const todoRoutes=require("./routes/todo.js");
//now we gotta mount the routes
//here we in our server.js file we are mounting the
//  routes for todo api
//it does the versioning work ,how?
app.use("/api/v1/todos",todoRoutes);

//all the routes defined in todoRoutes will be 
// prefixed with /api/v1/todos
//for checking readiness
const readyroute=require("./routes/ready.js");
app.use("/",readyroute);

//for checking liveliness
const healthroute=require("./routes/health.js");
app.use("/",healthroute);
//connect to db
const dbconnect=require("./config/db.js");

//default route
app.get("/",(req,res)=>{
    res.send(`<h1 style="color: blue;">Welcome, that's my todo application</h1>`);
});

//pehle db connect hoga,tabhi server listen krega
//CommonJS mai top-level await nhi chalta,isliye async function bnaya aur usko call kiya
const startServer=async()=>{
    try{
        await dbconnect();//yha ruk jayega jab tak connection settle nhi hota
        app.listen(port,()=>{
            console.log(`Server is running on port ${port}`);
        });
    }
    catch(err){
        console.error("error aagyaa ouyeee:", err.message);
        process.exit(1);//db nhi mila toh server start hi mt kro,traffic lena hi mt
    }
};

startServer();
