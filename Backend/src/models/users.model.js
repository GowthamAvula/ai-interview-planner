const mongoose = require ('mongoose');

const userschema = new mongoose.Schema({
     username: {
        type: String,
        unique: [ true, "username already taken" ],
        required: true,
    },

    email: {
        type: String,
        unique: [ true, "Account already exists with this email address" ],
        required: true,
    },

    password: {
        type: String,
        required: true
    }
})


const usermodel = mongoose.model('users', userschema);

module.exports = usermodel;