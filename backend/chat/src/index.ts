import express from 'express'
import dotenv from 'dotenv'
import connectDB from './config/db.js'
import chatRoutes from './routes/chatRoute.js'
dotenv.config()

connectDB()

const app = express()
app.use(express.json())

app.use("/api/v1", chatRoutes)
const port = process.env.PORT || 3003

app.listen(port, () => {
    console.log(`Chat server running on Port ${port}`)
})