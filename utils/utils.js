'use strict';

const fs = require("fs");
const bcrypt = require('bcrypt');
const ApiError = require("../error/api_error");
const errors = require("../error/errors");
const nodemailer = require('nodemailer');
const mailConfig = require('../config/mail');
const transporter = nodemailer.createTransport(mailConfig.sender);
const logUtil = require("../utils/log_utils.js");
const logger = logUtil.getLogger("Utils");

function ensurePath(path) {
    if (!fs.existsSync(path)) {
        fs.mkdirSync(path);
    }
}

function hashPassword(text) {
    let salt = bcrypt.genSaltSync(10);
    return bcrypt.hashSync(text, salt);
}

function compareHashPassword(text, hashed) {
    return bcrypt.compareSync(text, hashed);
}

function isSwagger(ctx) {
    if (ctx.request.originalUrl.indexOf('/swagger') === 0 && ctx.request.method === 'GET') {
        return true;
    }
    let html_regex = /\/.*\.html/;
    if (html_regex.test(ctx.request.originalUrl) && req.method === 'GET') {
        return true;
    }
    if (ctx.request.originalUrl.startsWith("/favicon") && ctx.request.method == "GET") {
        return true;
    }
    return false
}

function validateError(ctx, callback) {
    if (ctx.errors) {
        let message;
        let err = ctx.errors[0];
        for (var key in err) {
            if (!message) {
                message = err[key];
            }
        }
        if (callback) {
            callback()
        }
        throw new ApiError(errors.BAD_REQUEST, message);
    }
}


// var mailobject = {
//     from: 'NickName<username@userdomain>', // sender address mailfrom must be same with the user
//     to: 'x@x.com, xx@xx.com', // list of receivers
//     cc:'haha<xxx@xxx.com>', // copy for receivers
//     bcc:'haha<xxxx@xxxx.com>', // secret copy for receivers
//     subject: 'Hello', // Subject line
//     text: 'Hello world', // plaintext body
//     replyTo:'xxxxx@xxxxx.com',//custom reply address
//     html:'<b>Hello world</b><img class="img-responsive"src="cid:01" style="width:200px;height:auto">', // html body
//     attachments: [
//         {
//             filename: 'text0.txt',
//             content: 'hello world!'
//         },
//         {
//             filename: 'text1.txt',
//             path: './app.js'
//         },{
//             filename:'test.JPG',
//             path:'./Desert.jpg',
//             cid:'01'
//        }
//     ],
// };
//https://help.aliyun.com/document_detail/29456.html?spm=a2c4g.11186623.6.647.51fb353aoY7HlK
async function mail(mailobject) {
    if (!mailConfig.enable) {
        logger.info("disable mail send,do nothing");
        return new Promise(((resolve, reject) => {
            resolve({success: true})
        }))
    }
    logger.info(`Sending Mail: ${JSON.stringify(mailobject, null, 2)}`);
    mailobject.from = mailConfig.sender.auth.user;
    return new Promise((resolve, reject) => {
        transporter.sendMail(mailobject, function (error, info) {
            if (error) {
                reject(error);
                return;
            }
            resolve(info);
        });
    })
}

module.exports.mail = mail;
module.exports.ensurePath = ensurePath;
module.exports.hashPassword = hashPassword;
module.exports.compareHashPassword = compareHashPassword;
module.exports.isSwagger = isSwagger;
module.exports.validateError = validateError;
