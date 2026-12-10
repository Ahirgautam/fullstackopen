const dummy = (blogs) => {
    return 1
}

const totalLikes = (listBlog) => {

    return listBlog.reduce((p, c) => p + c.likes, 0)

}
const favoriteBlog = (listBlog) => {

    let blog = listBlog[0];
    for (const b of listBlog) {
        if (b.likes > blog.likes) {
            blog = b;
        }
    }
    return blog;
}
const mostBlogs = (listBlog) => {



}

export default {
    dummy,
    totalLikes,
    favoriteBlog
}