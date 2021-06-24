'use strict';

const Router = require('koa-router');
const router = new Router();
router.prefix("/api/v1");

const ApiError = require("../error/api_error");
const errors = require("../error/errors");
const usersController = require("../controllers/users_controller");
const utils = require("../utils/utils");
const appConfig = require("../config/app_config");

/**
 * @swagger
 * definitions:
 *   UserObject:
 *     type: object
 *     properties:
 *       id:
 *         type: string
 *       username:
 *         type: string
 *       role:
 *         type: string
 *       created_at:
 *         type: string
 */

/**
 * @swagger
 *
 * /v1/users:
 *   post:
 *     tags:
 *       - user
 *     security:
 *       - Bearer: []
 *     description: create a new user
 *     produces:
 *       - application/json
 *     consumes:
 *       - application/json
 *     parameters:
 *       - in: body
 *         name: user
 *         description: user info.
 *         schema:
 *           type: object
 *           required:
 *             - username
 *             - password
 *             - role
 *           properties:
 *             username:
 *               type: string
 *             password:
 *               type: string
 *             role:
 *               type: string
 *     responses:
 *       200:
 *         description: user response
 *         schema:
 *           type: object
 *           properties:
 *             success:
 *               type: boolean
 *             message:
 *               type: string
 *             code:
 *               type: integer
 *             result:
 *               type: object
 *               $ref: '#/definitions/UserObject'
 */
router.post("/users", async function (ctx, next) {
    ctx.checkBody("username").notEmpty("username is required").notBlank("username is blank").trim();
    ctx.checkBody("password").notEmpty("password is required").notBlank("password is blank").trim();
    ctx.checkBody("role").notEmpty("role is required").notBlank("role is blank").trim().isIn([appConfig.ROLES.ROLE_ADMIN,
        appConfig.ROLES.ROLE_USER], "invalid role");
    utils.validateError(ctx);
    await usersController.createUser(ctx);
});

//文件上传示例
router.post("/users/avatar", function (ctx, next) {
    if (!ctx.request.files) {
        ctx.body = "no files to upload";
        throw new ApiError(errors.PARAM_REQUIRED)
    }
    for (let param in ctx.request.files) {
        let file = ctx.request.files[param];
        if (!file.type.startsWith("image/")) {
            throw new ApiError(errors.PARAM_VALUE_INVALID);
        }
    }
    ctx.body = {
        files: ctx.request.files,
    }
});

router.get("/users/info", async (ctx, next) => {
    utils.validateError(ctx);
    await usersController.userInfo(ctx, next);
});

router.get("/users/username_check", async function (ctx, next) {
    ctx.checkQuery("username").notEmpty("必须指定验证的用户名").trim();
    utils.validateError(ctx);
    await usersController.checkUsername(ctx, next);
});

router.post("/users/update", async function (ctx, next) {
    utils.validateError(ctx);
    await usersController.update(ctx, next);
});

// 每个用户自己重置密码
router.put("/users/pwd", async function (ctx, next) {
    utils.validateError(ctx);
    await usersController.setPwd(ctx, next);
});

router.get("/users/admin", async function (ctx, next) {
    await usersController.listAdmin(ctx);
});

// 管理员代其他用户重置密码
router.put("/users/admin/reset_password", async (ctx, next) => {
    ctx.checkBody('user_id').notBlank("必须设置用户ID");
    ctx.checkBody('user_role').notBlank("必须设置用户角色");
    ctx.checkBody('password').notBlank("必须设置新密码");
    await usersController.adminResetPassword(ctx, next);
});


router.get('/users/list', async (ctx, next) => {
    await usersController.listUsers(ctx, next);
});

// empty user logout, implement later
router.post("/users/logout", async function (ctx) {
    ctx.body = {}
});

router.put("/users/forget_password", async (ctx, next) => {
    ctx.checkBody('email').notBlank("必须设置通知邮箱");
    await usersController.forgetPassword(ctx, next)
});

module.exports = router;
