'use strict';

const config = require("../config");
const jwt = require("jsonwebtoken");
const logUtil = require("../utils/log_utils");
const logger = logUtil.getLogger("UserController");
const users = require("../models/users");
const ApiError = require("../error/api_error");
const errors = require("../error/errors");
const utils = require("../utils/utils");
const appConfig = require("../config/app_config");
const randomatic = require('randomatic');


class userController {
    constructor() {
    }

    async login(ctx, next) {
        let body = ctx.request.body;
        // if (!body || !body.username || !body.password) {
        //     throw new ApiError(errors.PARAM_REQUIRED);
        // }
        let user = await users.findOne({username: body.username}, true);
        if (!user) {
            logger.error("user with name not exist");
            throw new ApiError(errors.USER_NOT_EXIST, "用户不存在");
        }
        let passwordValid = utils.compareHashPassword(body.password, user.password);
        if (!passwordValid) {
            logger.debug("username and password does not match");
            throw new ApiError(errors.PASSWORD_MISMATCH, '当前密码不正确，请重新输入');
        }

        let token = jwt.sign({
                id: user.id,
                role: user.role,
                username: user.username,
            }, config.jwt_secret,
            {
                issuer: config.jwt_issuer,
                expiresIn: `${config.jwt_expired_minutes}m`
            });
        ctx.body = {
            "id": user.id,
            "role": user.role,
            "roles": [user.role],
            "username": user.username,
            "token": token,
        }
    }

    async createUser(ctx, next) {
        let body = ctx.request.body;
        let user = await users.findOne({username: body.username});
        if (user) {
            logger.error("user with same name exists");
            throw new ApiError(errors.BAD_REQUEST, "指定用户名已存在");
        }
        user = await users.insert({
            username: body.username,
            password: body.password,
            name: body.name || body.username,
            role: body.role,
            state: body.state || appConfig.STATES.NORMAL,
            email: body.email,
            avatar: 'men.png'
        });
        ctx.body = user;
    }

    async userInfo(ctx, next) {
        let currentUser = ctx.request.current_user;
        let result = Object.assign({}, currentUser);
        result.roles = [currentUser.role];
        if (currentUser.role === appConfig.ROLES.ROLE_ADMIN) {
            delete result.role;
            delete result.password;
            result.avatar = 'men.png';
            result.permissions = ['*.*.*']
        } else if (currentUser.role === appConfig.ROLES.ROLE_USER) {
            result.avatar = 'women.png';
            result.permissions = ['system:users:info', 'system:users:list']
        }
        ctx.body = result;
    }

    async update(ctx, next) {
        let body = ctx.request.body;
        let user = await users.partialUpdate(body.id, body.attrs);
        ctx.body = user;
    }

    async setPwd(ctx, next) {
        let body = ctx.request.body;

        let currentUser = await users.findOne({_id: body.user_id}, true);
        let passwordValid = utils.compareHashPassword(body.current_pwd, currentUser.password);
        if (!passwordValid) {
            logger.error("user with same name exists");
            throw new ApiError(errors.PASSWORD_MISMATCH, "当前密码不正确，请重新输入");
        }
        let newPwd = utils.hashPassword(body.new_pwd);
        let user = await users.partialUpdate(body.user_id, {password: newPwd});
        ctx.body = user;
    }

    async checkUsername(ctx, next) {
        let user = await users.findOne({username: ctx.request.query.username});
        if (user) {
            ctx.body = {
                exist: true
            }
        } else {
            ctx.body = {
                exist: false
            }
        }
    }

    async adminResetPassword(ctx, next) {
        let currentUser = ctx.request.current_user;
        if (currentUser.role !== appConfig.ROLES.ROLE_ADMIN) {
            logger.error("current user has no permission to reset password");
            throw new ApiError(errors.ACCESS_DENIED, "没有权限重置密码")
        }
        const body = ctx.request.body;

        let user_id = body.user_id;
        if (body.user_role === appConfig.ROLES.ROLE_EXPERT) {
            let expert = await experts.findById(body.user_id);
            if (!expert) {
                logger.error("expert is not found");
                throw new ApiError(errors.BAD_REQUEST, "用户数据丢失")
            }
            user_id = expert.user_id
        }

        let user = await users.findById(user_id);
        if (!user) {
            throw new ApiError(errors.BAD_REQUEST, "用户数据丢失")
        }
        if (!body.password) {
            throw new ApiError(errors.BAD_REQUEST, "没有设置密码")
        }
        await users.partialUpdate(body.user_id, {password: utils.hashPassword(body.password)});
        try {
            await utils.mail({
                to: user.email,
                subject: '重置密码通知',
                html: `您的密码已经重置为:<b>${body.password}</b>，请重新登陆。`
            })
        } catch (e) {
            logger.error("failed to inform user new password", e);
            throw new ApiError(errors.BAD_REQUEST, "重置密码失败")
        }
        ctx.body = {
            message: 'success to reset password'
        }
    }

    async forgetPassword(ctx, next) {
        const body = ctx.request.body;
        const user = await users.findOne({email: body.email});
        if (!user) {
            logger.error("can't find user by email");
            throw new ApiError(errors.BAD_REQUEST, "无法重置密码")
        }
        const newPassword = randomatic('Aa0', 20);
        await users.partialUpdate(user.id, {password: utils.hashPassword(newPassword)});
        if (user.email) {
            try {
                await utils.mail({
                    to: user.email,
                    subject: '重置密码通知',
                    html: `${user.username} 您的密码已经重置为:<b>${newPassword}</b>，请重新<a href="${config.login_url}">登陆</a>。`
                })
            } catch (e) {
                logger.error("failed to inform user new password", e);
                throw new ApiError(errors.BAD_REQUEST, "重置密码失败")
            }
        }
        ctx.body = {
            message: '重置密码成功'
        }
    }

    async listUsers(ctx, next) {
        let id = ctx.query.id;
        let params = {};
        if (id) {
            params.id = id
        }
        params.ghost = {$exists: false};
        let page = ctx.query.page || 1;
        let limit = ctx.query.limit || 10;
        page = parseInt(page);
        limit = parseInt(limit);
        let offset = (page - 1) * limit;
        let data = await users.searchAndCount(params, offset, limit);
        ctx.body = data
    }
}

const controller = new userController();
module.exports = controller;
