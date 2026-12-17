import { typeDefs } from "./schema.js"
import { resolvers } from "./resolvers.js"
import { ApolloServer } from "@apollo/server"
import { ApolloServerPluginDrainHttpServer } from "@apollo/server/plugin/drainHttpServer"
import { expressMiddleware } from "@as-integrations/express5"
import { makeExecutableSchema } from "@graphql-tools/schema"
import cors from "cors"
import express from "express"
import { createServer } from "http"
import { useServer } from "graphql-ws/use/ws"
import { WebSocketServer } from "ws"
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
export const startServer = async (port) => {
    const schema = makeExecutableSchema({ typeDefs, resolvers })
    const app = express()
    const httpServer = createServer(app)
    const wsServer = new WebSocketServer({ server: httpServer, path: '/' })
    const wsCleanup = useServer({
        schema,
        context: async (ctx) => {
            const connectionAuthorization = ctx.connectionParams?.authorization
            const authorization = typeof connectionAuthorization === 'string'
                ? connectionAuthorization
                : ctx.extra.request.headers.authorization
            const currentUser = await getUserFromAuthHeader(authorization)
            return { currentUser }
        },
    }, wsServer)

    const server = new ApolloServer({
        schema,
        plugins: [
            ApolloServerPluginDrainHttpServer({ httpServer }),
            {
                async serverWillStart() {
                    return {
                        async drainServer() {
                            await wsCleanup.dispose()
                        },
                    }
                },
            },
        ],
    })

    await server.start()
    app.use(
        '/',
        cors(),
        express.json(),
        expressMiddleware(server, {
            context: async ({ req }) => {
                const currentUser = await getUserFromAuthHeader(req.headers.authorization)
                return { currentUser }
            },
        }),
    )
    await new Promise((resolve, reject) => {
        httpServer.once('error', reject)
        httpServer.listen(port, resolve)
    })
    const address = httpServer.address()
    console.log(`Server ready at http://localhost:${address.port}`)
    return { httpServer, apolloServer: server }
}
