const registrationService = require('../services/services');

const signup = async (req,res)=>{
    await registrationService.signup(req,res);
}

module.exports = signup;