import { GraphQLError } from 'graphql'
import Author from './models/author.js'
import Book from './models/book.js'
import User from './models/user.js'
import jwt from 'jsonwebtoken'
import { PubSub } from 'graphql-subscriptions'

const pubsub = new PubSub()
const BOOK_ADDED = 'BOOK_ADDED'

const databaseError = (err, action, invalidArgs) => {
    const isUserInputError =
        err?.name === 'ValidationError' ||
        err?.name === 'CastError' ||
        err?.code === 11000

    return new GraphQLError(`${action} failed: ${err.message}`, {
        extensions: {
            code: isUserInputError ? 'BAD_USER_INPUT' : 'INTERNAL_SERVER_ERROR',
            ...(isUserInputError ? { invalidArgs } : {})
        }
    })
}

export const resolvers = {
    Author: {
        id: (author) => author._id.toString(),
    },
    Book: {
        id: (book) => book._id.toString(),
    },
    User: {
        id: (user) => user._id.toString(),
    },
    Subscription: {
        bookAdded: {
            subscribe: () => pubsub.asyncIterableIterator(BOOK_ADDED),
        },
    },
    Query: {
        authorCount: async () => {
            const count = await Author.countDocuments({})
            return count
        },
        bookCount: async () => {
            const count = await Book.countDocuments({})
            return count
        },
        allBooks: async (root, args) => {
            if (args.author) {
                const author = await Author.findOne({ name: args.author })
                if (!author) {
                    return []
                }
                return Book.find({ author: author._id }).populate('author')
            }
            if (args.genre) {
                return Book.find({ genres: args.genre }).populate('author')
            }
            return Book.find({}).populate('author')
        },
        allAuthors: async () => {
            const [authors, bookCounts] = await Promise.all([
                Author.find({}),
                Book.aggregate([
                    { $group: { _id: '$author', bookCount: { $sum: 1 } } }
                ])
            ])

            const countsByAuthor = new Map(
                bookCounts.map(({ _id, bookCount }) => [_id.toString(), bookCount])
            )

            return authors.map(author => ({
                ...author.toObject(),
                bookCount: countsByAuthor.get(author._id.toString()) ?? 0
            }))
        },
        me: async (root, args, context) => {
            return context.currentUser
        }
    },
    Mutation: {
        _resetDatabase: async (root, args) => {
            if (process.env.NODE_ENV !== 'test') {
                throw new GraphQLError('_resetDatabase is only available in test mode')
            }
            await Author.deleteMany({})
            await Book.deleteMany({})
            await User.deleteMany({})
            return true
        },
        addBook: async (root, args, context) => {
            if (!context.currentUser) {
                throw new GraphQLError('Not authenticated', {
                    extensions: { code: 'UNAUTHENTICATED' }
                })
            }
            try {
                const duplicate = await Book.exists({ title: args.title })
                if (duplicate) {
                    throw new GraphQLError('Book title already exists', {
                        extensions: { code: 'BAD_USER_INPUT' }
                    })
                }
                let author = await Author.findOne({ name: args.author })
                if (!author) {
                    author = await Author.create({ name: args.author })
                }

                const book = new Book({
                    title: args.title,
                    published: args.published,
                    author: author._id,
                    genres: args.genres
                })
                await book.save()
                await book.populate('author')
                await pubsub.publish(BOOK_ADDED, { bookAdded: book })
                return book
            }
            catch (err) {
                if (err instanceof GraphQLError) {
                    throw err
                }
                throw databaseError(err, 'Saving book', args.author)
            }
        },
        editAuthor: async (root, args, context) => {
            if (!context.currentUser) {
                throw new GraphQLError('Not authenticated', {
                    extensions: { code: 'UNAUTHENTICATED' }
                })
            }
            try {
                const author = await Author.findOne({ name: args.name })

                if (!author) {
                    return null
                }
                author.born = args.setBornTo
                await author.save()
                return {
                    ...author.toObject(),
                    bookCount: await Book.countDocuments({ author: author._id })
                }
            }
            catch (err) {
                if (err instanceof GraphQLError) {
                    throw err
                }
                throw databaseError(err, 'Saving author', args.name)
            }
        },
        createUser: async (root, args) => {
            try {
                const existingUser = await User.findOne({ username: args.username })
                if (existingUser) {
                    throw new GraphQLError('Username already exists', {
                        extensions: { code: 'BAD_USER_INPUT' }
                    })
                }
                const user = new User({
                    username: args.username,
                    favoriteGenre: args.favoriteGenre
                })
                await user.save()
                return user
            }
            catch (error) {
                if (error instanceof GraphQLError) {
                    throw error
                }
                throw databaseError(error, 'Creating the user failed', args.username)
            }
        },
        login: async (root, args) => {
            try {
                const user = await User.findOne({ username: args.username })
                if (!user || args.password !== 'secret') {
                    throw new GraphQLError('wrong credentials', {
                        extensions: {
                            code: 'BAD_USER_INPUT'
                        }
                    })
                }
                const userForToken = {
                    username: user.username,
                    id: user._id
                }
                return { value: jwt.sign(userForToken, process.env.JWT_SECRET) }
            }
            catch (error) {
                if (error instanceof GraphQLError) {
                    throw error
                }
                throw databaseError(error, 'login faild', args.username)
            }
        }
    },
}