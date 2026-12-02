import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import connectDB from './config/db.js'
import { app, server } from './config/socket.js'
import chatRoutes from './routes/chatRoute.js'
dotenv.config()

connectDB()

app.use(cors())
app.use(express.json())

app.use("/api/v1", chatRoutes)
const port = process.env.PORT || 3003

server.listen(port, () => {
    console.log(`Chat server running on Port ${port}`)
})
