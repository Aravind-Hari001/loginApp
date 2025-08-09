const Joi = require('joi');

function validate(schema) {
    return (req, res, next) => {
        const validations = [];

        for (const key in schema) {
            if (schema[key]) {
                const { error, value } = schema[key].validate(req[key], {
                    abortEarly: false,
                    allowUnknown: true,
                    stripUnknown: true,
                });

                if (error) {
                    validations.push(...error.details.map(detail => detail.message));
                } else {
                    req[key] = value;
                }
            }
        }

        if (validations.length) {
            return res.status(400).json({
                status: "error",
                message: "validation failed",
                errors: validations
            });
        }

        next();
    };
}

module.exports = validate;
