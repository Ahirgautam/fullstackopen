import { Button, TextField } from "@mui/material"
const BlogForm = ({ handleCreateBlog }) => {
    return (
        <>
            <div>
                <h2>Create new Blog</h2>
                <form action={handleCreateBlog}>
                    <div>
                        <TextField label="Title" name="title" placeholder="Enter blog title" />
                    </div>
                    <div>
                        <TextField label="Author" name="author" placeholder="Enter author name" />
                    </div>
                    <div>
                        <TextField label="URL" name="url" placeholder="Enter blog URL" />
                    </div>

                    <Button type="submit" variant="contained" color="primary">
                        create
                    </Button>
                </form>
            </div>
        </>
    )
}

export default BlogForm