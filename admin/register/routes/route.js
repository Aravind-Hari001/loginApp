const express = require('express');
const router=express.Router();
const registrationController =require("../controller/controller")
const validate =require("../../../globals/validate")
const validator =require("../validators/validators")

router.route('/signup').post(validate(validator.registrationValidation),registrationController.signup);

module.exports = router;