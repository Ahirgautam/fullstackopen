// @vitest-environment jsdom

import { fireEvent, render, within } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { expect, test, vi } from 'vitest'
import Blog from './Blog.jsx'
import BlogForm from './BlogForm.jsx'

const blog = {
  title: 'Testing React components',
  author: 'Ada Lovelace',
  url: 'https://example.com/blog',
  likes: 7,
  user: 'user-id',
}

test('renders blog details and hides the remove button from non-owners', () => {

  const { container } = render(
    <Blog
      blog={blog}
      user={{ id: 'another-user' }}
      likeBlog={() => { }}
      deleteBlog={() => { }}
    />,
  )
  const blogElement = container.querySelector('.blog')
  const blogQueries = within(blogElement)

  expect(blogQueries.getByText(blog.title)).toBeInTheDocument()
  expect(blogQueries.getByRole('link', { name: blog.url })).toHaveAttribute('href', blog.url)
  expect(blogQueries.getByText(/likes\s*:/i)).toBeInTheDocument()
  expect(blogQueries.queryByRole('button', { name: 'remove' })).not.toBeInTheDocument()
})

test('calls the like handler each time the like button is clicked', () => {
  const likeBlog = vi.fn()
  const { container } = render(
    <Blog
      blog={blog}
      user={{ id: 'user-id' }}
      likeBlog={likeBlog}
      deleteBlog={() => { }}
    />,
  )

  const blogQueries = within(container.querySelector('.blog'))
  const likeButton = blogQueries.getByText('like')
  fireEvent.click(likeButton)
  fireEvent.click(likeButton)

  expect(likeBlog).toHaveBeenCalledTimes(2)
})

test('calls the delete handler when the owner clicks remove', () => {
  const deleteBlog = vi.fn()
  const { container } = render(
    <Blog
      blog={blog}
      user={{ id: blog.user }}
      likeBlog={() => { }}
      deleteBlog={deleteBlog}
    />,
  )

  fireEvent.click(within(container).getByRole('button', { name: 'remove' }))

  expect(deleteBlog).toHaveBeenCalledWith(blog)
})

test('calls the create handler with the submitted blog details', () => {
  const handleCreateBlog = vi.fn()
  const { container } = render(<BlogForm handleCreateBlog={handleCreateBlog} />)

  fireEvent.change(within(container).getByLabelText(/title/i), {
    target: { value: 'Testing React components' },
  })
  fireEvent.change(within(container).getByLabelText(/author/i), {
    target: { value: 'Ada Lovelace' },
  })
  fireEvent.change(within(container).getByLabelText(/url/i), {
    target: { value: 'https://example.com/blog' },
  })
  fireEvent.submit(container.querySelector('form'))

  expect(handleCreateBlog).toHaveBeenCalledTimes(1)
  const submittedFormData = handleCreateBlog.mock.calls[0][0]
  expect(submittedFormData.get('title')).toBe('Testing React components')
  expect(submittedFormData.get('author')).toBe('Ada Lovelace')
  expect(submittedFormData.get('url')).toBe('https://example.com/blog')
})