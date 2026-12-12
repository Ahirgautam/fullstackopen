import { Button, Card, CardContent, Link, Stack, Typography } from '@mui/material'

const Blog = ({ blog, user, likeBlog, deleteBlog }) => {
  return (
    <Card className="blog" variant="outlined" sx={{ mb: 1 }}>
      <CardContent>
        <Stack spacing={1}>
          <Typography variant="h6" component="h3">
            {blog.title}
          </Typography>
          <Link href={blog.url}>{blog.url}</Link>
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography>Likes: {blog.likes}</Typography>
            {user && (
              <Button size="small" variant="outlined" onClick={() => likeBlog(blog)}>
                like
              </Button>
            )}
          </Stack>
          {user && user.id === blog.user && (
            <Button
              size="small"
              variant="contained"
              color="error"
              onClick={() => deleteBlog(blog)}
            >
              remove
            </Button>
          )}
        </Stack>
      </CardContent>
    </Card>
  )
}

export default Blog