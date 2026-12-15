import mongoose from "mongoose";

const connectToDatabase = async (uri) => {
    console.log('Connecting to database')
    try {
        await mongoose.connect(uri)
        console.log("Connected to database")
    }
    catch (err) {
        console.log(err.message)
        process.exit(1)
    }
}

export default connectToDatabase