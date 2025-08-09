require('dotenv').config();
const express=require('express');
const cors = require('cors');
const helmet= require('helmet');
const http = require('http');
const bodyParser = require('body-parser');
const routes=require('./routes/index')

const app=express();

const corsOptions={
    origin:'*',
    method:['GET','POST'],
    credential:true
}

app.use(cors(corsOptions));
app.use(helmet())

app.use(express.json({extends:true}));
app.use(bodyParser.json());
app.use(express.urlencoded({extended:true}));

app.use('/',routes)

let server=http.createServer(app);
const port=process.env.PORT || 8000

server.listen(port,()=>{
    console.log(`Server running on Port ${port}`);
})