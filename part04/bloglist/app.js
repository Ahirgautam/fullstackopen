import express from 'express'
import BlogRouter from './routers/blog.router.js'
import userRouter from './routers/user.router.js'
import middleware from './utils/middleware.js'
import authRouter from './routers/auth.router.js'
import testingRouter from './routers/testing.router.js'

const app = express()

app.use(express.json())
app.use(middleware.requestLogger)
app.use(middleware.tokenExtractor)
app.use(middleware.userExtractor)
app.use('/api/blogs', BlogRouter)
app.use('/api/users', userRouter)
app.use('/api/auth', authRouter)
if (process.env.NODE_ENV === 'test') {
    app.use('/api/testing', testingRouter)
}
app.use(middleware.unknownEndpoint)
app.use(middleware.errorHandler)
export default app
