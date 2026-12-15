import mongoose from "mongoose"

const schema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        minLength: 5
    },
    born: {
        type: Number,
    }
})

export default mongoose.model('Author', schema)