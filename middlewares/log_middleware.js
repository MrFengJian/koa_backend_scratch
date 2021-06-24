'use strict';

const log_utils = require("../utils/log_utils");
const logger = log_utils.logger;

async function logResponse(ctx, next) {
    //响应开始时间
    const start = new Date();
    //响应间隔时间
    let ms;
    try {
        //开始进入到下一个中间件
        await next();

        ms = new Date() - start;
        //记录响应日志
        logger.logResponse(ctx, ms);

    } catch (error) {
        ms = new Date() - start;
        //记录异常日志
        logger.logError(ctx, error, ms);
        //向外抛弃，使响应处理中间件能够感知到异常
        throw error;
    }
}

module.exports = logResponse;