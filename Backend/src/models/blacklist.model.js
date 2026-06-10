const mongoose = require('mongoose');

const blacklistschems =  new mongoose.Schema({
    token :{
        type: String,
        required: [ true, "token is required to be added in blacklist" ]
    }
})


const blacklistmodel = mongoose.model('blacklist', blacklistschems);

module.exports = blacklistmodel;