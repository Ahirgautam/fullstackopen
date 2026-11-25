import express from "express"
import { getBlogs, addBlog } from "../controllers/blog.controller.js"

const router = express.Router()

router.get('/', getBlogs)
router.post('/', addBlog)

export default router