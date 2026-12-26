import app from "./app.js";
import config from "./config/config.js";
import {ConnectToDB} from "./config/db.js"

const PORT = config.PORT

async function startServer(){
    try {
        await ConnectToDB()
        app.listen(PORT, ()=>{
    console.log(`server get Stated at ${PORT}`)
})
    } catch (error) {
        console.error("faild to connect the data base");
         console.error(error);  
        process.exit(1); 
    }
}

startServer()
