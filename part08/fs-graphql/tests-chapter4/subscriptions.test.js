const { after, before, test } = require('node:test')
const assert = require('node:assert')
const { createClient } = require('../library-backend/node_modules/graphql-ws')
const WebSocket = require('../library-backend/node_modules/ws')
const { startServer } = require('../library-backend/server')
const {
  setupDatabase,
  teardownDatabase,
  seedDatabase,
  resolvers,
} = require('./test_helper')

let server
let client

before(async () => {
  await setupDatabase()
  await seedDatabase()
  server = await startServer(0)
})

after(async () => {
  if (client) {
    await client.dispose()
  }
  if (server) {
    await server.apolloServer.stop()
  }
  await teardownDatabase()
})

test('bookAdded streams details for new books over WebSocket', { timeout: 10000 }, async () => {
  const port = server.httpServer.address().port
  client = createClient({
    url: `ws://127.0.0.1:${port}/`,
    webSocketImpl: WebSocket,
  })

  const connected = new Promise((resolve) => client.on('connected', resolve))
  let stopSubscription
  const receivedBook = new Promise((resolve, reject) => {
    stopSubscription = client.subscribe(
      {
        query: `
          subscription {
            bookAdded {
              title
              published
              author { name }
              genres
              id
            }
          }
        `,
      },
      {
        next: resolve,
        error: reject,
        complete: () => reject(new Error('Subscription completed unexpectedly')),
      },
    )
  })

  try {
    await connected
    await resolvers.Mutation.addBook(
      null,
      {
        title: 'Subscribed Book',
        author: 'Subscription Author',
        published: 2025,
        genres: ['testing'],
      },
      { currentUser: { username: 'testuser' } },
    )

    const result = await receivedBook
    assert.strictEqual(result.errors, undefined)
    assert.strictEqual(result.data.bookAdded.title, 'Subscribed Book')
    assert.strictEqual(result.data.bookAdded.published, 2025)
    assert.strictEqual(result.data.bookAdded.author.name, 'Subscription Author')
    assert.deepStrictEqual(result.data.bookAdded.genres, ['testing'])
    assert.ok(result.data.bookAdded.id)
  } finally {
    stopSubscription()
  }
})
