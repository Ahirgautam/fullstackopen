import mongoose from "mongoose"

const schema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        minLength: 3,
        unique: true
    },
    published: {
        type: Number,
        required: true,
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Author",
        required: true
    },
    genres: [String]
})

export default mongoose.model('Book', schema)