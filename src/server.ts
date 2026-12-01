import app from "./app";
import { config } from "./config";
import { initDB } from "./db";

const main = async () =>{
    try{
        await initDB()

app.listen(config.port,()=>{
    console.log(`server is running on ${config.port}`)
})

    }catch(error){
        console.error(error)
        process.exit(1)
    }
}
if (!process.env.VERCEL) {
    main();
}