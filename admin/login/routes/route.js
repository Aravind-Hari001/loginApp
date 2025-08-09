const express = require('express');
const router=express.Router();
const loginController =require("../controller/controller")
const validate =require("../../../globals/validate")
const validator =require("../validators/validators");
const auth = require('../../../middlewares/auth');

router.route('/login').post(validate(validator.loginValidation),loginController.login);
router.route('/logout').post(auth,loginController.logout);
router.route('/refresh').post(auth,loginController.refreshToken);

module.exports = router;