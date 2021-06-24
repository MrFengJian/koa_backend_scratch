'use strict';

const errors = require("../error/errors");
const ApiError = require("../error/api_error");
const utils = require("../utils/utils");

const response_formatter = async (ctx, next) => {
    //先去执行路由
    let body = {
        success: true
    };
    try {
        await next();

        if (ctx.request.is_static) {
            return
        }
        let status = ctx.response.status;
        if (status < 300) {
            body.code = 200;
            if (ctx.body) {
                if (typeof(ctx.body) == 'string'){
                    try {
                        body.data = JSON.parse(ctx.body)
                    } catch (e) {
                        body.data = ctx.body
                    }
                }else{
                    body.data = ctx.body 
                }
            }
        } else if (status < 500) {
            body = {
                success: false,
                code: errors.REQUEST_ERROR.code,
                message: `${errors.REQUEST_ERROR.message} status:${status} message:${ctx.response.message}`
            }
        } else {
            body = {
                success: false,
                code: errors.ERROR_INTERNAL.code,
                message: errors.ERROR_INTERNAL.message,
            }
        }
    } catch (e) {
        body.success = false;
        if (e instanceof ApiError) {
            body.code = e.code;
            body.message = e.message;
        } else if (e.status) {
            body.code = e.status;
            body.message = e.message;
        } else {
            body.code = errors.ERROR_INTERNAL.code;
            body.message = errors.ERROR_INTERNAL.message;
        }
    }
    ctx.body = body;
};

module.exports = response_formatter;
