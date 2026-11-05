const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
require('dotenv').config();

const app = require('./src/app');
const connectDB = require('./src/config/database');

connectDB();

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {   
    console.log(`Server is running on port ${PORT}`);
});
