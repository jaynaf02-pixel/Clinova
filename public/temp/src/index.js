import dotenv from "dotenv";
import connectDB from "./db/db.js";
import { app } from "./app.js";

dotenv.config({
    path: "./public/temp/.env"
});

console.log("URL loaded:", !!process.env.MONGODB_URL);

connectDB()
    .then(() => {
        app.on("error", (error) => {
            console.log("ERRR:", error);
            throw error
        })
        app.listen(process.env.PORT || 8000, () => {
            console.log(`Server is running at port:${process.env.PORT}`)
        })
    })
    .catch((err) => {
        console.log("MONGODB connection failed!!", err)
    })