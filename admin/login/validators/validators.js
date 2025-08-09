const Joi = require('joi');

const loginValidation = Joi.object({
    email: Joi.string()
        .email()
        .required()
        .messages({
            "string.email": "Please Enter Valid Email",
            "any.required": "Email is Required"
        }),

    password: Joi.string()
        .min(8)
        .pattern(new RegExp('^(?=.*[A-Z])(?=.*[a-z])(?=.*\\d).+$'))
        .required()
        .messages({
            "string.min": "Password must have at least 8 characters",
            "string.pattern.base": "Password must have at least 1 alphabet and 1 number",
            "any.required": "Password is Required"
        })
});

module.exports = loginValidation;
