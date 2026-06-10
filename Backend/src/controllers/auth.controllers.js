const usermodel = require('../models/users.model');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const tokenBlacklistModel = require("../models/blacklist.model")


/**
 * 
 * @name registeruser
 * @description This function registers a new user in the database. It takes the username, email and password from the request body, checks if the user already exists, hashes the password and creates a new user in the database. It also generates a JWT token and sends it back to the client in a cookie.
 * @access public
 */
async function registeruser(req,res){

        const {username,email,password} = req.body;

        if(!username || !email || !password){
            return res.status(400).json({message: "All fields are required"});
        }
        const userexists = await usermodel.findOne({
            $or: [{username}, {email}]
        })

        if(userexists){
            return res.status(400).json({message: "Username or email already exists"});
        }


        const hash = await bcrypt.hash(password, 10);

        const user = await usermodel.create({
            username,
            email,
            password: hash
        })
        const token = jwt.sign(
            {id: user._id, username: user.username},
            process.env.JWT_SECRET,
            {expiresIn:'1d'}
        )

        res.cookie('token', token)
        return res.status(201).json({
                message:"User registered successfully",
                  user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    }
        )
}


/**
 * 
 * @name loginuser 
 * @description takes user credentials from the request body, checks if the user exists, compares the password with the hashed password in the database, generates a JWT token and sends it back to the client in a cookie.
 * @access public
 */


async function loginuser(req,res){

    const {email,password} = req.body;

    const validemail = await usermodel.findOne({email});

    if(!validemail){
        return res.status(400).json({message: "Invalid email or password"});
    }

    const validpassword = await bcrypt.compare(password, validemail.password);


    if (!validpassword){
        return res.status(400).json({message: "Invalid email or password"});
    }

    const token = jwt.sign(
        {id: validemail._id, username: validemail.username},
        process.env.JWT_SECRET,
        {expiresIn:'1d'}
    )

    res.cookie('token', token)
    return res.status(200).json({
        message:"User logged in successfully",
        user: { 
            id: validemail._id,
            username: validemail.username,
            email: validemail.email
        }
    })

}



/**
 * @name logoutUserController
 * @description clear token from user cookie and add the token in blacklist
 * @access public
 *
*/

async function logoutuser(req,res){
        const token = req.cookies.token;
        if(token){
            await tokenBlacklistModel.create({token});
        }
         res.clearCookie("token")

    res.status(200).json({
        message: "User logged out successfully"
    })
}

async function getMeController(req, res) {

    const user = await usermodel.findById(req.user.id)



    res.status(200).json({
        message: "User details fetched successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })

}


module.exports={
    registeruser,
    loginuser,
    logoutuser,
    getMeController
}