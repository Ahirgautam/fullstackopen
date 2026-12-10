import supertest from "supertest"
import { test, after, before } from "node:test";
import assert from "node:assert";
import mongoose from "mongoose";
import app from "../app.js"
import { MONGODB_URI } from "../utils/config.js";
import test_helper from "../utils/test_helper.js";
import Blog from "../models/blog.js";
import User from "../models/user.js";

const api = supertest(app)
const testUser = {
    username: "testuser",
    name: "Test User",
    password: "testpassword"
}
let token

before(async () => {
    mongoose.set('strictQuery', false)
    await mongoose.connect(MONGODB_URI, { family: 4 })
    await Blog.deleteMany({})
    await User.deleteMany({})
    await api.post("/api/users").send(testUser).expect(201)
    const loginResponse = await api
        .post("/api/auth/login")
        .send({ username: testUser.username, password: testUser.password })
        .expect(200)
    token = loginResponse.body.token
    await Blog.insertMany(test_helper.initialBlogs)
})

test("get blogs", async () => {
    const result = await api
        .get("/api/blogs")
        .expect(200)
        .expect('Content-Type', /application\/json/)


    assert.strictEqual(result.body.length, (await test_helper.blogsInDb()).length);
});
test("get blog by id", async () => {
    const nonExistingId = await test_helper.nonExistingId();
    await api.get(`/api/blogs/${nonExistingId}`).expect(404)

});
test("insert new blog", async () => {
    const newBlog = {
        title: "Test Blog",
        author: "Test Author",
        url: "http://testblog.com",
        likes: 5
    }
    const response = await api
        .post("/api/blogs")
        .set("Authorization", `Bearer ${token}`)
        .send(newBlog)
        .expect(201)
        .expect('Content-Type', /application\/json/)

    assert.strictEqual((await test_helper.blogsInDb()).length, test_helper.initialBlogs.length + 1);
    assert.strictEqual(response.body.title, newBlog.title);
});
test("inserting invalid blog", async () => {
    const newBlog = {
        author: "Test Author",
        url: "http://testblog.com",
    }
    await api
        .post("/api/blogs")
        .set("Authorization", `Bearer ${token}`)
        .send(newBlog)
        .expect(400)
        .expect('Content-Type', /application\/json/)
});
test("delete blog by id", async () => {
    const createdBlog = await api
        .post("/api/blogs")
        .set("Authorization", `Bearer ${token}`)
        .send({
            title: "Blog to delete",
            author: "Test Author",
            url: "http://deleteblog.test",
            likes: 0
        })
        .expect(201)
    const blogsAtStart = await test_helper.blogsInDb();
    await api
        .delete(`/api/blogs/${createdBlog.body.id}`)
        .set("Authorization", `Bearer ${token}`)
        .expect(204)
    assert.strictEqual((await test_helper.blogsInDb()).length, blogsAtStart.length - 1)
});
test("update blog by id", async () => {
    const blogsAtStart = await test_helper.blogsInDb();
    const blogToUpdate = blogsAtStart[0];
    const updatedBlog = {
        title: "Updated Blog",
        likes: 10
    }
    const response = await api.put(`/api/blogs/${blogToUpdate.id}`).send(updatedBlog).expect(200).expect('Content-Type', /application\/json/)
    assert.strictEqual(response.body.title, updatedBlog.title);
    assert.strictEqual(response.body.likes, updatedBlog.likes);
});

after(async () => {
    await mongoose.connection.close();
})