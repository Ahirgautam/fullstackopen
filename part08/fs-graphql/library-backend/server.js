import { typeDefs } from "./schema.js"
import { resolvers } from "./resolvers.js"
import { ApolloServer } from "@apollo/server"
import { startStandaloneServer } from "@apollo/server/standalone"
import jwt from "jsonwebtoken"
import User from "./models/user.js"

const getUserFromAuthHeader = async (auth) => {
    if (!auth || !auth.startsWith('Bearer ')) {
        return null
    }

    let decodedToken
    try {
        decodedToken = jwt.verify(auth.substring(7), process.env.JWT_SECRET)
    }
    catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            return null
        }
        throw error
    }

    if (typeof decodedToken !== 'object' || !decodedToken.id) {
        return null
    }

    return User.findById(decodedToken.id)
}
export const startServer = (port) => {
    const server = new ApolloServer({
        typeDefs,
        resolvers,
    })
    startStandaloneServer(server, {
        listen: { port },
        context: async ({ req }) => {
            const auth = req.headers.authorization
            const currentUser = await getUserFromAuthHeader(auth)
            return { currentUser }
        }
    }).then(({ url }) => {
        console.log(`Server ready at ${url}`)
    })
}
