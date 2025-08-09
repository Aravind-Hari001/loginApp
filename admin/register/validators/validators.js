const Joi = require('joi');

const registrationValidation = Joi.object({
    name: Joi.string()
        .min(1)
        .max(100)
        .required()
        .messages({
            "string.min": "Must be at least 1 character",
            "string.max": "Max 100 characters only allowed",
            "any.required": "Name is Required"
        }),

    email: Joi.string()
        .email()
        .required()
        .messages({
            "string.email": "Please Enter a Valid Email",
            "any.required": "Email is Required"
        }),

    password: Joi.string()
        .min(8)
        .pattern(new RegExp('^(?=.*[A-Z])(?=.*[a-z])(?=.*\\d).+$'))
        .required()
        .messages({
            "string.min": "Password must have at least 8 characters",
            "string.pattern.base": "Password must have at least 1 letter and 1 number",
            "any.required": "Password is Required"
        })
});

module.exports = registrationValidation;
