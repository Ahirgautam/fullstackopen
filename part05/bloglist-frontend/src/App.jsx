import { useState, useEffect } from 'react'
import { Routes, Route, Link as RouterLink, useNavigate, useMatch } from 'react-router-dom'
import { AppBar, Box, Button, Container, Toolbar, Typography } from '@mui/material'
import Notification from './components/Notification.jsx'
import blogService from './services/blogs'
import loginService from './services/login.js'
import LoginForm from './components/LoginFrom.jsx'
import BlogApp from './components/BlogApp.jsx'
import Blog from './components/Blog.jsx'
import BlogForm from './components/BlogForm.jsx'
import useNotification from './hooks/useNotification.js'


const App = () => {
  const [user, setUser] = useState(null)
  const { notification, showNotification } = useNotification()
  const [blogs, setBlogs] = useState([])
  const [blogsLoaded, setBlogsLoaded] = useState(false)

  useEffect(() => {
    const userFromLocalStorage = window.localStorage.getItem("loggedInUser")
    if (userFromLocalStorage) {
      const parsedUser = JSON.parse(userFromLocalStorage)
      blogService.setToken(parsedUser.token)
      setUser(parsedUser)
    }
    blogService.getAll().then(blogs => {
      setBlogs(blogs)
      setBlogsLoaded(true)
    })

  }, [])

  const handleLogin = async (formData) => {
    try {
      const username = formData.get('username')
      const password = formData.get('password')
      if (!username || !password) {
        showNotification("Please enter username and password", "error", 3000)
        return
      }
      const user = await loginService.login({ username, password })
      window.localStorage.setItem("loggedInUser", JSON.stringify(user))

      blogService.setToken(user.token)
      setUser(user)
      navigate("/")
    }
    catch {
      showNotification("Wrong Credentials", "error", 3000)
    }
  }
  const handleLogout = () => {
    window.localStorage.removeItem("loggedInUser")
    navigate("/")
    setUser(null)
  }
  const handleCreateBlog = async (formData) => {
    try {
      const title = formData.get("title")
      const author = formData.get("author")
      const url = formData.get("url")
      if (!title || !author || !url) {
        showNotification("Please enter data", 'error', 3000)
        return
      }
      const newBlog = await blogService.create({ title, author, url })
      setBlogs([...blogs, newBlog])
      showNotification(`a blog ${newBlog.title} created`, "success", 3000)
      navigate("/")
    }
    catch {
      showNotification("Failed to create blog", "error", 3000)
    }
  }
  const handleLikeBlog = async (blog) => {
    try {
      const updatedBlog = await blogService.update(blog.id, {
        ...blog,
        likes: blog.likes + 1,
      })

      setBlogs(currentBlogs =>
        currentBlogs.map(current =>
          current.id === updatedBlog.id ? updatedBlog : current
        )
      )
    } catch {
      showNotification(`Failed to like blog ${blog.title}`, "error", 3000)
    }
  }
  const handleDeleteBlog = async (blog) => {
    try {
      if (!window.confirm(`Do you want to delete ${blog.title} blog ?`)) return
      await blogService.remove(blog.id)
      setBlogs(currentBlogs =>
        currentBlogs.filter(current =>
          current.id !== blog.id
        )
      )
      showNotification(`blog ${blog.title} removed`, "success", 3000)
      navigate("/")
    } catch {
      showNotification(`Failed to delete blog ${blog.title}`, "error", 3000)
    }
  }
  const match = useMatch('/blogs/:id')
  const blog = match ? blogs.find(blog => blog.id === match.params.id) : null
  const navigate = useNavigate()
  return (
    <Box sx={{ minHeight: '100vh', p: 2, bgcolor: 'papayawhip' }}>
      <Notification message={notification.message} type={notification.type} />

      <AppBar
        component="nav"
        position="static"
        sx={{ bgcolor: 'burlywood', color: 'text.primary', borderRadius: 1 }}
      >
        <Toolbar variant="dense">
          <Button component={RouterLink} to="/" color="inherit" sx={{ textTransform: 'none' }}>
            Blogs
          </Button>
          <Button component={RouterLink} to="/create" color="inherit" sx={{ textTransform: 'none' }}>
            new blog
          </Button>
          {user
            ? <Button onClick={handleLogout} color="inherit" sx={{ textTransform: 'none' }}>logout</Button>
            : <Button component={RouterLink} to="/login" color="inherit" sx={{ textTransform: 'none' }}>login</Button>}
        </Toolbar>
      </AppBar>
      <Container component="main" maxWidth="md" sx={{ py: 3 }}>
        <Routes>
          <Route
            path="/"
            element={<BlogApp blogs={blogs} />}
          />
          <Route
            path="/blogs/:id"
            element={
              blog
                ? <Blog
                  blog={blog}
                  user={user}
                  likeBlog={handleLikeBlog}
                  deleteBlog={handleDeleteBlog}
                />
                : <Typography>{blogsLoaded ? 'Blog not found' : 'Loading blog...'}</Typography>
            }
          />
          {user && <Route path="/create" element={<BlogForm handleCreateBlog={handleCreateBlog} />} />}
          <Route path="/login" element={<LoginForm handleLogin={handleLogin} />} />
        </Routes>
      </Container>
    </Box>
  )
}

export default App