import Blog from '../models/blog.js'

const getBlogs = (request, response) => {
    Blog.find({}).then((blogs) => {
        response.json(blogs)
    })
}

const addBlog = (request, response) => {
    const blog = new Blog(request.body)

    blog.save().then((result) => {
        response.status(201).json(result)
    })
}

export {
    getBlogs,
    addBlog,
}