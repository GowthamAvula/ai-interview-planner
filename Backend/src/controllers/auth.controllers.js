const usermodel = require('../models/users.model');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const tokenBlacklistModel = require("../models/blacklist.model");

const isProduction = process.env.NODE_ENV === 'production';

const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge: 24 * 60 * 60 * 1000 // 1 day
};

/**
 * @name registeruser
 * @description Registers a new user, hashes password, generates JWT, sets cookie
 * @access public
 */
async function registeruser(req, res) {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const trimmedEmail = email.trim().toLowerCase();
        const trimmedUsername = username.trim();

        const userexists = await usermodel.findOne({
            $or: [{ username: trimmedUsername }, { email: trimmedEmail }]
        });

        if (userexists) {
            return res.status(400).json({ message: "Username or email already exists" });
        }

        const hash = await bcrypt.hash(password, 10);

        const user = await usermodel.create({
            username: trimmedUsername,
            email: trimmedEmail,
            password: hash
        });

        const token = jwt.sign(
            { id: user._id, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.cookie('token', token, COOKIE_OPTIONS);

        return res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        });
    } catch (err) {
        console.error("Register error:", err);
        return res.status(500).json({ message: "Failed to register user" });
    }
}

/**
 * @name loginuser 
 * @description Validates credentials, generates JWT, sets cookie
 * @access public
 */
async function loginuser(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        const trimmedEmail = email.trim().toLowerCase();
        const validemail = await usermodel.findOne({ email: trimmedEmail });

        if (!validemail) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        const validpassword = await bcrypt.compare(password, validemail.password);

        if (!validpassword) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        const token = jwt.sign(
            { id: validemail._id, username: validemail.username },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.cookie('token', token, COOKIE_OPTIONS);

        return res.status(200).json({
            message: "User logged in successfully",
            user: { 
                id: validemail._id,
                username: validemail.username,
                email: validemail.email
            }
        });
    } catch (err) {
        console.error("Login error:", err);
        return res.status(500).json({ message: "Failed to login" });
    }
}

/**
 * @name logoutuser
 * @description Blacklists the token and clears the cookie
 * @access public
 */
async function logoutuser(req, res) {
    try {
        const token = req.cookies?.token;
        if (token) {
            await tokenBlacklistModel.create({ token });
        }
        res.clearCookie("token", {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? 'none' : 'lax'
        });

        return res.status(200).json({
            message: "User logged out successfully"
        });
    } catch (err) {
        console.error("Logout error:", err);
        return res.status(500).json({ message: "Failed to logout" });
    }
}

/**
 * @name getMeController
 * @description Returns current logged in user details
 * @access private
 */
async function getMeController(req, res) {
    try {
        const user = await usermodel.findById(req.user.id).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            message: "User details fetched successfully",
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        });
    } catch (err) {
        console.error("GetMe error:", err);
        return res.status(500).json({ message: "Server error" });
    }
}

module.exports = {
    registeruser,
    loginuser,
    logoutuser,
    getMeController
};
