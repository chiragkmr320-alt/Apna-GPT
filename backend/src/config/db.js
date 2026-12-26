import mongoose from "mongoose"
import config from "./config.js"

export  async function ConnectToDB(){
    const URL = config.MONGO_URL
    if(!URL){
        throw new Error("url is not present")
    }
    await mongoose.connect(URL);
    console.log("conneted to the database")
}

