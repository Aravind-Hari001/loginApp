const loginService = require('../services/services');

const login = async (req,res)=>{
    await registrationService.login(req,res);
}

const logout = async (req,res)=>{
    await registrationService.logout(req,res);
}
const refreshToken = async (req,res)=>{
    await registrationService.refreshToken(req,res);
}

module.exports = {login, logout, refreshToken};