import app from "./app";
import { config } from "./config";

const main = async () =>{
    try{

app.listen(config.port,()=>{
    console.log(`server is running on ${config.port}`)
})

    }catch(error){
        console.error(error)
        process.exit(1)
    }
}
main()