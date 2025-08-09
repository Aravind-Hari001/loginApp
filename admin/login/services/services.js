const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const DB = require('../../database/db');
const db = new DB();
const { generateAccessToken, generateRefreshToken } = require('../../../utils/tokens');

const login = async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: "All fielsd are required" })
    }

    try {
        const existingUser = await new Promise((resolve, reject) => {
            db.query("SELECT * FROM users WHERE email = $1 ", (err, result) => {
                if (err) return reject(err);
                resolve(result);
            }, [email.trim()]);
        });

        if (existingUser.length == 0) {
            return res.status(401).json({ message: "User Not Exist" });
        }
        let user = existingUser[0];
        const isValid = await bcrypt.compare(password.trim(), user.password);
        if (!isValid) res.status(401).json({ message: "Invalid Password" });

        await db.query("UPDATE users SET status = $1 WHERE id = $2", (err, result) => {
            if (err) {
               return res.status(500).json({ message: "server error" })
            }
        }, ["Active", user.id]);

        const userPayload = { id: user.id, email: user.email };
        const accessToken = generateAccessToken(userPayload);
        const refreshToken = generateRefreshToken(userPayload);

        await db.query("INSERT INTO refresh_tokens (user_id,token) VALUES ($1,$2)", (err, result) => {
            return res.status(200).json({
                "accessToken": accessToken,
                "refreshToken": refreshToken,
                "user": user
            })
        }, [user.id, refreshToken]);

    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "server error" })
    }
}

const refreshToken = async (req, res) => {
    const { token } = req.body;
    if (!token) {
        return res.status(401).json({ message: "Token is Require" })
    }

    try {
        const existingUser = await new Promise((resolve, reject) => {
            db.query("SELECT * FROM refresh_tokens WHERE token = $1 ", (err, result) => {
                if (err) return reject(err);
                resolve(result);
            }, [token]);
        });

        if (existingUser.length == 0) {
            return res.status(401).json({ message: "Token not Found" });
        }

        jwt.verify(token, process.env.REFRESH_TOKEN_SECRET, (err, user) => {
            if (err) return res.status(401).json({ message: "Token Missmatch" });

            const newToken = generateAccessToken({ id: user.id, email: user.email });
            return res.status(200).json({ "refresh": newToken });
        });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "server error" })
    }
}
const logout = async (req, res) => {
    const { token, userId } = req.body;
    if (!token || !userId) {
        return res.status(400).json({ message: "Token and user id are Require" });
    }
    try {
        const existingUser = await new Promise((resolve, reject) => {
            db.query("SELECT * FROM users WHERE id = $1 ", (err, result) => {
                if (err) return reject(err);
                resolve(result);
            }, [userId]);
        });
        if(existingUser.length==0){
           return res.status(401).json({ message: "User not exist" });
        }
        if(existingUser.status!=="active"){
            return res.status(403).json({ message: "User exist but not active" });
        }
        await db.query("UPDATE users SET status = $1 WHERE id = $2", (err, result) => {
            if (err) {
                return res.status(500).json({ message: "server error" })
            }
        }, ["not Active", userId]);

        await db.query("DELETE FROM refresh_tokens WHERE token = $1 AND user_id = $2", (err, result) => {
            if (err) {
                return res.status(500).json({ message: "server error" })
            }
            return res.status(200).json({ message: "Logout Successfully" })
        }, [token, userId]);
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "server error" })
    }
}
module.exports = { login, logout, refreshToken }