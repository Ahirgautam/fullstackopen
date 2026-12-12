// @vitest-environment jsdom

import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { beforeEach, expect, test, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import App from './App.jsx'
import blogService from './services/blogs.js'

vi.mock('./services/blogs', () => ({
  default: {
    getAll: vi.fn(),
    setToken: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}))

vi.mock('./services/login.js', () => ({
  default: {
    login: vi.fn(),
  },
}))

const blog = {
  id: 'blog-id',
  title: 'Routing works',
  author: 'Ada Lovelace',
  url: 'https://example.com/blog',
  likes: 3,
  user: 'user-id',
}

beforeEach(() => {
  window.localStorage.clear()
  vi.clearAllMocks()
})

test('shows a loading message until blogs arrive, then displays the matching blog', async () => {
  let resolveBlogs
  blogService.getAll.mockReturnValue(new Promise(resolve => {
    resolveBlogs = resolve
  }))

  render(
    <MemoryRouter initialEntries={['/blogs/blog-id']}>
      <App />
    </MemoryRouter>,
  )

  expect(screen.getByText('Loading blog...')).toBeInTheDocument()

  resolveBlogs([blog])

  expect(await screen.findByRole('heading', { name: blog.title })).toBeInTheDocument()
})

test('shows a not-found message when the blog ID is unknown', async () => {
  blogService.getAll.mockResolvedValue([blog])

  render(
    <MemoryRouter initialEntries={['/blogs/unknown-id']}>
      <App />
    </MemoryRouter>,
  )

  expect(await screen.findByText('Blog not found')).toBeInTheDocument()
})
