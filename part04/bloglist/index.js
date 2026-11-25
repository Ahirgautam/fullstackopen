import mongoose from 'mongoose'
import app from './app.js'
import { PORT, MONGODB_URI } from './utils/config.js'

mongoose.set('strictQuery', false)
mongoose.connect(MONGODB_URI, { family: 4 })
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`)
        })
    })
    .catch((error) => {
        console.error('Failed to connect to MongoDB:', error.message)
    })