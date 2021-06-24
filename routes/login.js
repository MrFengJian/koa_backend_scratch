'use strict';

const Router = require('koa-router');
const router = new Router();
router.prefix("/api/v1");

const usersController = require("../controllers/users_controller");
const utils = require("../utils/utils");

/**
 * @swagger
 * definitions:
 *   UserLoginResult:
 *     type: object
 *     properties:
 *       id:
 *         type: string
 *       username:
 *         type: string
 *       role:
 *         type: string
 *       token:
 *         type: string
 */


/**
 * @swagger
 *
 * /v1/login:
 *   post:
 *     tags:
 *       - user
 *     description: user login
 *     produces:
 *       - application/json
 *     consumes:
 *       - application/json
 *     parameters:
 *       - in: body
 *         name: login
 *         description: login info.
 *         schema:
 *           type: object
 *           required:
 *             - username
 *             - password
 *           properties:
 *             username:
 *               type: string
 *             password:
 *               type: string
 *     responses:
 *       200:
 *         description: login response
 *         schema:
 *           type: object
 *           properties:
 *             success:
 *               type: boolean
 *             message:
 *               type: string
 *             code:
 *               type: string
 *             result:
 *               type: object
 *               $ref: '#/definitions/UserLoginResult'
 */
router.post("/users/login", async function (ctx, next) {
    ctx.checkBody("username").notEmpty("username is required").notBlank("username is blank").trim();
    ctx.checkBody("password").notEmpty("password is required").notBlank("password is blank").trim();
    utils.validateError(ctx);
    await usersController.login(ctx, next);
});

module.exports = router;
