const jwt = require('jsonwebtoken');

function auth(req,res,next){
    const authHeader= req.headers['authorization'];
    const token =authHeader && authHeader.split(" ")[1];

    if(!token) return res.status(401).json({ message: "Token Expired" })

    jwt.verify(token,process.env.ACCESS_TOKEN_SECRET,(err,user)=>{
        if(err) return res.status(401).json({ message: "Invalid or Token Expired" });
        req.user=user;
        next();
    })
}
module.exports= auth;