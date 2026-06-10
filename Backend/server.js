require ('dotenv').config();

const app = require ('./src/app');

const connectDB = require ('./src/config/database');

//const main = require ('./src/services/ai.services');

const {resume,jobdescription,selfdescription} = require ('./src/services/ai.temp');

//console.log("resume",resume)

//const generateinterviewreport = require('./src/services/ai.services')
connectDB();



app.listen (3000, () => {   
    console.log ('Server is running on port 3000');
});