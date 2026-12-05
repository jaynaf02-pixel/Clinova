import mongoose from "mongoose"
import { DB_NAME } from "../constant.js"

const connectDB = async () => {
    try {
        console.log("URL loaded:", !!process.env.MONGODB_URL);

        console.log(
            "URL starts correctly:",
            process.env.MONGODB_URL?.startsWith("mongodb://") ||
            process.env.MONGODB_URL?.startsWith("mongodb+srv://")
        );
        const connectionInstance = await mongoose.connect(`${process.env.MONGODB_URL}/${DB_NAME}`)
        console.log(`\n MONGODB connected !! DB HOST:${connectionInstance.connection.host}`)
    } catch (error) {
        console.log("MONGODB connection error", error)
        process.exit(1)

    }
}
export default connectDB