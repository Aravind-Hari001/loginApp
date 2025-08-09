require('dotenv').config();
const { Client } = require('pg');

const connection = new Client({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.PASSWORD,
    port: process.env.DB_PORT,
});

connection.connect().then(() => {
    console.log("DB Connected");
})
    .catch((err) => {
        console.log("Cant Connect with DB");
    })

module.exports = connection;

