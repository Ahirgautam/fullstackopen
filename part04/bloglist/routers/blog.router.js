import express from "express"
import blogController from "../controllers/blog.controller.js"

const router = express.Router()

router.get('/:id', blogController.getBlog)
router.get('/', blogController.getBlogs)

router.post('/', blogController.addBlog)
router.delete('/:id', blogController.deleteBlog)
router.put('/:id', blogController.updateBlog)

export default router