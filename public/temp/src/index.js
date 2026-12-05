import dotenv from "dotenv";
import connectDB from "./db/db.js";

dotenv.config({
    path: "./public/temp/.env"
});

console.log("URL loaded:", !!process.env.MONGODB_URL);

connectDB();