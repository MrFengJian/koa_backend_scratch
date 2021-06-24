'use strict';

const log_utils = require("../utils/log_utils");
const logger = log_utils.getLogger("jwt-middleware");
const jwt = require('jsonwebtoken');
const config = require("../config");
const ApiError = require("../error/api_error");
const errors = require("../error/errors");
const utils = require("../utils/utils");
const skipJwt = ['POST /api/v1/users/login'];
const users = require("../models/users");

async function handleJwt(ctx, next) {
    if (ctx.request.url.indexOf("/uploads/files") !== -1 && ctx.request.method === "GET") {
        ctx.request.is_static = true;
        return await next()
    }
    const key = `${ctx.request.method.toUpperCase()} ${ctx.request.path}`;
    if (skipJwt.includes(key)) {
        return await next();
    }
    if (utils.isSwagger(ctx)) {
        ctx.is_swagger = true;
        return await next();
    }
    let token = ctx.request.token;
    if (!token) {
        logger.warn("no token provided");
        throw new ApiError(errors.NO_TOKEN);
    }
    try {
        let decoded = jwt.verify(token, config.jwt_secret, {issuer: config.jwt_issuer});
        ctx.request.decoded = decoded;
        ctx.request.user_id = decoded.id;
        ctx.request.role = decoded.role;
        ctx.request.current_username = decoded.username;
        let currentUser = await users.findOne({username: ctx.request.current_username});
        if (!currentUser) {
            throw new ApiError(errors.USER_NOT_EXIST, '用户数据丢失')
        }
        ctx.request.current_user = currentUser;
        logger.debug('Decoded from JWT token: id - %s, role - %s', decoded.id, decoded.role);
        return await next();
    } catch (err) {
        logger.error("failed to verity token", err);
        if (err instanceof ApiError) {
            throw err
        } else if (err.name == "TokenExpiredError") {
            throw new ApiError(errors.TOKEN_EXPIRED);
        } else {
            throw new ApiError(errors.ERROR_INTERNAL, err.toString());
        }
    }

}

module.exports = handleJwt;
