const connection = require("./connection");


class DB{
    query(sql,callback,prams){
        connection.query(sql,prams,(err,result)=>{
            callback(err,result);
        })
    }
}

module.exports= DB;