const bcrypt = require('bcrypt');
const DB = require('../../database/db');
const db = new DB();

const signup = async (req, res) => {
    const { name, email, password } = req.body;
    if (!email || !password || !name) {
        return res.status(400).json({ message: "All fielsd are required" })
    }

    try {
        const existingUser = await new Promise((resolve, reject) => {
            db.query("SELECT * FROM users WHERE email = $1 ", (err, result) => {
                if (err) return reject(err);
                resolve(result);
            }, [email]);
        });

        if (existingUser.length > 0) {
            return res.status(409).json({ message: "Email already Registered" });
        }

        const hasPassword = await bcrypt.hash(password, 10);

        await new Promise((resolve, reject) => {
            db.query("INSERT INTO user (name,email,password) VALUES ($1,$2,$3)", (err, result) => {
                if (err) return reject(err);
                resolve(result);
            }, [name, email, hasPassword]);
        });

        const user = await new Promise((resolve, reject) => {
            db.query("SELECT * FROM users WHERE email = $1 ", (err, result) => {
                if (err) return reject(err);
                resolve(result);
            }, [email]);
        });
        return res.status(201).json({
            data: user[0]
        })
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "server error" })
    }
}

module.exports = { signup }