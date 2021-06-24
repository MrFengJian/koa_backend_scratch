'use strict';
// const utils = require("./utils");
const log4js = require('log4js');

const log_config = require('../config/log4js');

//加载配置文件
log4js.configure(log_config);

const logger = {};

const errorLogger = log4js.getLogger('errors');
const accessLogger = log4js.getLogger('http');
const serviceLogger = log4js.getLogger("app");

//封装错误日志
logger.logError = function (ctx, error, resTime) {
    if (ctx && error) {
        errorLogger.error(formatError(ctx, error, resTime));
        serviceLogger.error(formatError(ctx, error, resTime));
    }
};

//封装响应日志
logger.logResponse = function (ctx, resTime) {
    if (ctx) {
        accessLogger.info(formatRes(ctx, resTime));
        serviceLogger.info(formatRes(ctx, resTime));
    }
};

//获取服务logger
const getLogger = function (category) {
    return log4js.getLogger(category);
};

function getReqRemoteIp(req) {
    return (req.headers['x-forwarded-for'] || '').split(',')[0] || req.ip;
}

//格式化响应日志
let formatRes = function (ctx, resTime) {
    let logText = String();

    //响应日志开始
    logText += "\n" + "*************** response log start ***************" + "\n";

    //添加请求日志
    logText += formatReqLog(ctx.request, resTime);

    logText += "remote ip: " + getReqRemoteIp(ctx.request) + "\n";
    logText += "caller: " + ctx.request.user_id + "\n";

    //响应状态码
    logText += "response status: " + ctx.status + "\n";

    //响应内容
    logText += "response body: " + "\n" + JSON.stringify(ctx.body) + "\n";

    //响应日志结束
    logText += "*************** response log end ***************" + "\n";

    return logText;

};

//格式化错误日志
let formatError = function (ctx, err, resTime) {
    let logText = String();

    //错误信息开始
    logText += "\n" + "*************** error log start ***************" + "\n";

    //添加请求日志
    logText += formatReqLog(ctx.request, resTime);

    //错误名称
    logText += "err name: " + err.name + "\n";
    //错误信息
    logText += "err message: " + err.message + "\n";
    //错误详情
    logText += "err stack: " + err.stack + "\n";

    //错误信息结束
    logText += "*************** error log end ***************" + "\n";

    return logText;
};

//格式化请求日志
let formatReqLog = function (req, resTime) {

    let logText = String();

    let method = req.method;
    //访问方法
    logText += "request method: " + method + "\n";

    //请求原始地址
    logText += "request originalUrl:  " + req.originalUrl + "\n";

    //客户端ip
    logText += "request client ip:  " + getReqRemoteIp(req) + "\n";

    //请求参数
    if (method === 'GET') {
        logText += "request query:  " + JSON.stringify(req.query) + "\n";
    } else {
        logText += "request body: " + "\n" + JSON.stringify(req.body) + "\n";
    }
    //服务器响应时间
    logText += "response time: " + resTime + "\n";

    return logText;
};

module.exports.logger = logger;
module.exports.getLogger = getLogger;
