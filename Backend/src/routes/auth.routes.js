const {Router} = require('express');

const authrouter= Router();
const authcontroller = require('../controllers/auth.controllers');
const authMiddleware = require("../middleware/auth.middleware")
const upload = require("../middleware/file.middleware")

authrouter.post('/register', authcontroller.registeruser);

authrouter.post('/login', authcontroller.loginuser);


authrouter.get('/logout',authcontroller.logoutuser)


authrouter.get('/get-me',authMiddleware.authUser,upload.single("resume"),authcontroller.getMeController)

module.exports = authrouter;



