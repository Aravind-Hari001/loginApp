const express = require('express');
var router= express.Router();

const loginRouter=require('../login/routes');
const registrationRouer=require('../register/routes');

router.use('/auth',loginRouter);
router.use('/auth',registrationRouer);

module.exports= router;
