import Blog from '../models/blog.js'
import User from '../models/user.js'
import jwt from 'jsonwebtoken'

const getBlogs = async (request, response, next) => {
    try {
        const blogs = await Blog.find({})
        response.json(blogs)
    }
    catch (err) {
        next(err)
    }
}
const getBlog = async (request, response, next) => {
    try {
        const blog = await Blog.findById(request.params.id)
        if (!blog) {
            return response.status(404).end()
        }
        response.json(blog)
    }
    catch (err) {
        next(err)
    }
}

const addBlog = async (request, response, next) => {
    try {


        const user = request.user

        if (!user) {
            return response.status(401).json({ error: 'user not found' })
        }

        const blog = new Blog({
            url: request.body.url,
            title: request.body.title,
            likes: request.body.likes || 0,
            author: request.body.author,
            user: user._id
        })
        const savedBlog = await blog.save()
        user.blogs = user.blogs.concat(savedBlog._id)
        await user.save()
        response.status(201).json(savedBlog)
    }
    catch (err) {
        next(err)
    }
}

const deleteBlog = async (request, response, next) => {
    try {

        const user = request.user
        if (!user) {
            return response.status(401).json({ error: 'user not found' })
        }

        const blog = await Blog.findById(request.params.id)
        if (!blog) {
            return response.status(404).end()
        }
        if (!blog.user || blog.user.toString() !== user._id.toString()) {
            return response.status(401).json({ error: 'unauthorized' })
        }
        await blog.deleteOne()
        response.status(204).end()
    }
    catch (err) {
        next(err)
    }
}
const updateBlog = async (request, response, next) => {
    try {
        const updatedBlog = await Blog.findByIdAndUpdate(request.params.id, request.body, { new: true })
        if (!updatedBlog) {
            return response.status(404).end()
        }
        response.json(updatedBlog)
    }
    catch (err) {
        next(err)
    }
}
export default {
    getBlogs,
    getBlog,
    addBlog,
    deleteBlog,
    updateBlog
}