import express from 'express'
import BlogRouter from './routers/blog.router.js'

const app = express()

app.use(express.json())
app.use('/api/blogs', BlogRouter)

export default app
