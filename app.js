'use strict';

const Koa = require("koa");
const body = require("koa-body");
const json = require("koa-json");
const config = require("./config");
const logResponse = require("./middlewares/log_middleware");
const responseFormatter = require("./middlewares/response_formatter");
const xRequestId = require('koa-x-request-id');
const cors = require('@koa/cors');
const bearerToken = require('koa-bearer-token');
const jwt = require('./middlewares/jwt_middleware');
const swaggerJSDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-koa');
const convert = require("koa-convert");
const mount = require("koa-mount");
const koa_static = require('koa-static');
const path = require('path');
const fs = require('fs');

const app = new Koa();

// 整个应用的异常捕获处理
app.on('error', (err, ctx) => {
    console.log("unexpected error", err, err.message);
    //如果没有响应，默认产生异常
    if (ctx.body) {
        return;
    }
    ctx.body = {
        success: false,
        message: err.message,
        code: ctx.response.status
    }
});

//统一响应格式
app.use(responseFormatter);

//启用验证
require('koa-validate')(app);

app.use(cors({
    origin: '*',
    allowMethods: ['GET', 'HEAD', 'PUT', 'POST', 'DELETE', 'PATCH'],
    allowHeaders: ['Content-Type', 'Authorization'],
    exposeHeaders: ['Content-Length', 'Date', 'X-Request-Id']
}));

app.use(xRequestId({}, app));
app.use(bearerToken());

// 上传文件的临时存储
let dir = path.join(__dirname, "uploads");
if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, {recursive: true, mode: 0o755});
}
// 上传文件的目标存储
dir = path.join("static", "files");
if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, {recursive: true, mode: 0o755});
}
app.use(body({
    multipart: true,
    //上传文件的配置
    formidable: {
        //上传目录，不存在时，不会自动创建；默认存放在系统临时目录中
        uploadDir: dir,
        keepExtensions: true
    }
}));

//设置json是否以pretty方式打印
app.use(json({
    pretty: config.pretty,
    param: "pretty",
}));

// 记录日志
app.use(logResponse);
//自定义jwt验证
app.use(jwt);

//路由注册
const login = require("./routes/login");
app.use(login.routes());
app.use(login.allowedMethods());

const users = require("./routes/users");
app.use(users.routes());
app.use(users.allowedMethods());

//Swagger options
const swagger_options = {
    definition: {
        info: {
            title: 'KOA后台基础框架', // Title (required)
            version: '1.0.0', // Version (required)
        },
        host: config.host + ':' + config.port,
        basePath: "/api",
        produces: ["application/json"],
        tags: [
            {
                "name": "user",
                "description": "Operations about user",
            }],
        securityDefinitions: {
            "Bearer": {
                "type": "apiKey",
                "name": "Authorization",
                "in": "header"
            }
        },
    },
    apis: ['./routes/*.js'],
};
//swagger-jsdoc配置
const swaggerSpec = swaggerJSDoc(swagger_options);

app.use(swaggerUi.serve); //serve swagger static files
app.use(convert(mount('/swagger', swaggerUi.setup(swaggerSpec)))); //mount endpoint for access

app.use(mount("/uploads", koa_static(path.join(process.cwd(), "/static"))));

module.exports = app;
