import 'dotenv/config'
import connectToDatabase from "./db.js"
import { startServer } from './server.js'



const main = async () => {
  await connectToDatabase(process.env.NODE_ENV === "test" ? process.env.TEST_MONGODB_URI : process.env.MONGODB_URI)
  await startServer(process.env.PORT)
}

main()