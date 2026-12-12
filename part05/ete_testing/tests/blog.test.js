import { test, expect, describe, beforeEach } from '@playwright/test'

let activeTestId
let adminUsername
let createdBlogCount = 0

const openLogin = async (page) => {
    await page.getByRole('link', { name: 'login' }).click()
}

const login = async (page, username = adminUsername, password = 'admin', expectLoggedIn = true) => {
    await openLogin(page)
    await page.getByPlaceholder('Username').fill(username)
    await page.getByPlaceholder('Password').fill(password)
    await page.getByRole('button', { name: 'login' }).click()
    if (expectLoggedIn) {
        await expect(page.getByRole('button', { name: 'logout' })).toBeVisible()
    }
}

const createBlog = async (
    page,
    title = 'Test Blog',
    author = 'Test Author',
    url = 'https://test.com'
) => {
    const uniqueTitle = `${title} ${activeTestId}-${++createdBlogCount}`
    await page.getByRole('link', { name: 'new blog' }).click()
    await expect(page.getByRole('heading', { name: 'Create new Blog' })).toBeVisible()
    await page.getByLabel('Title').fill(uniqueTitle)
    await page.getByLabel('Author').fill(author)
    await page.getByLabel('URL').fill(url)
    await page.getByRole('button', { name: 'create' }).click()
    await expect(page.getByText(`a blog ${uniqueTitle} created`)).toBeVisible()
    return uniqueTitle
}

const openBlog = async (page, title, author = 'Test Author') => {
    await page.getByRole('link', { name: `${title} by ${author}` }).click()
}

describe('Blog page tests', () => {
    beforeEach(async ({ page, request }) => {
        activeTestId = `${Date.now()}${Math.floor(Math.random() * 1000)}`
        adminUsername = `admin${activeTestId}`
        createdBlogCount = 0
        const userResponse = await request.post('http://localhost:3001/api/users', {
            data: {
                username: adminUsername,
                name: 'Admin',
                password: 'admin'
            }
        })
        expect(userResponse.status()).toBe(201)
        await page.goto('http://localhost:5173')
    })

    test('login form is shown from the navigation', async ({ page }) => {
        await openLogin(page)
        await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible()
    })

    describe('login', () => {
        test('login with valid credentials', async ({ page }) => {
            await login(page)
            await expect(page.getByRole('button', { name: 'logout' })).toBeVisible()
        })

        test('login with invalid credentials', async ({ page }) => {
            await login(page, 'admin', 'gautam', false)
            await expect(page.getByText('Wrong Credentials')).toBeVisible()
            await expect(page.getByRole('button', { name: 'logout' })).not.toBeVisible()
        })
    })

    describe('when logged in', () => {
        beforeEach(async ({ page }) => {
            await login(page)
        })

        test('a blog can be created', async ({ page }) => {
            await createBlog(page)
        })

        test('a blog can be liked from its detail page', async ({ page }) => {
            const title = await createBlog(page)
            await openBlog(page, title)
            await expect(page.getByText('Likes: 0')).toBeVisible()
            await page.getByRole('button', { name: 'like' }).click()
            await expect(page.getByText('Likes: 1')).toBeVisible()
        })

        test('only the creator can see the remove button', async ({ page, request }) => {
            const title = await createBlog(page)
            await page.getByRole('button', { name: 'logout' }).click()
            const username = `user2${activeTestId}`
            const userResponse = await request.post('http://localhost:3001/api/users', {
                data: {
                    username,
                    name: 'User 2',
                    password: 'user2'
                }
            })
            expect(userResponse.status()).toBe(201)
            await login(page, username, 'user2')
            await openBlog(page, title)
            await expect(page.getByRole('button', { name: 'remove' })).not.toBeVisible()
        })

        test('a blog can be deleted by its creator', async ({ page }) => {
            const title = await createBlog(page)
            await openBlog(page, title)
            const deleteResponse = page.waitForResponse(response =>
                response.request().method() === 'DELETE' &&
                response.url().includes('/api/blogs/')
            )
            page.once('dialog', dialog => dialog.accept())
            await page.getByRole('button', { name: 'remove' }).click()
            expect((await deleteResponse).status()).toBe(204)
            await expect(page.getByRole('link', { name: `${title} by Test Author` })).not.toBeVisible()
        })

        test('blogs are ordered by likes', async ({ page }) => {
            const titleOne = await createBlog(page, 'Test Blog 1', 'Test Author 1', 'https://test1.com')
            const titleTwo = await createBlog(page, 'Test Blog 2', 'Test Author 2', 'https://test2.com')

            await openBlog(page, titleOne, 'Test Author 1')
            await page.getByRole('button', { name: 'like' }).click()
            await page.getByRole('button', { name: 'like' }).click()
            await page.getByRole('link', { name: 'Blogs' }).click()

            await openBlog(page, titleTwo, 'Test Author 2')
            await page.getByRole('button', { name: 'like' }).click()
            await page.getByRole('link', { name: 'Blogs' }).click()

            const displayedBlogs = await page.locator('a[href^="/blogs/"]').allTextContents()
            expect(displayedBlogs.indexOf(`${titleOne} by Test Author 1`))
                .toBeLessThan(displayedBlogs.indexOf(`${titleTwo} by Test Author 2`))
        })
    })
})
