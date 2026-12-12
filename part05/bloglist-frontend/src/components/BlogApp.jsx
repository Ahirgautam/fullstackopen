import Blog from './Blog.jsx'
import { Link } from 'react-router-dom'


const BlogApp = ({ blogs }) => {


    const sortedBlogs = blogs.sort((b1, b2) => b2.likes - b1.likes)
    return (
        <>
            <h2>blogs</h2>


            {sortedBlogs.map(blog =>
                <p key={blog.id}>
                    <Link to={`/blogs/${blog.id}`} >
                        {blog.title} by {blog.author}
                    </Link>
                </p>
            )}
        </>
    )
}
export default BlogApp