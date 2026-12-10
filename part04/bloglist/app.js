import express from 'express'
import BlogRouter from './routers/blog.router.js'
import userRouter from './routers/user.router.js'
import middleware from './utils/middleware.js'
import authRouter from './routers/auth.router.js'

const app = express()

app.use(express.json())
app.use(middleware.requestLogger)
app.use(middleware.tokenExtractor)
app.use(middleware.userExtractor)
app.use('/api/blogs', BlogRouter)
app.use('/api/users', userRouter)
app.use('/api/auth', authRouter)
app.use(middleware.unknownEndpoint)
app.use(middleware.errorHandler)
export default app
