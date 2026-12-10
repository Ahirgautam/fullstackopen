import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
import User from '../models/user.js'

const createUser = async (req, res, next) => {
    try {
        const { username, password, name } = req.body;
        const existingUser = await User.findOne({ username });
        if (existingUser) {
            return res.status(400).json({ error: 'Username already exists' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({
            username,
            name,
            passwordHash: hashedPassword
        });
        const savedUser = await newUser.save();

        res.status(201).json({
            message: 'User created successfully',
            user: {
                id: savedUser._id,
                username: savedUser.username,
                name: savedUser.name
            },
        });
    }
    catch (err) {
        next(err);
    }
}

const getAllUsers = async (req, res, next) => {
    try {
        const users = await User.find({}).populate('blogs', { title: 1, author: 1, url: 1 });
        res.json(users);
    }
    catch (err) {
        next(err);
    }
}
export default { createUser, getAllUsers }