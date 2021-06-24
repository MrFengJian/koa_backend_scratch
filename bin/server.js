#!/usr/bin/env node

/**
 * Module dependencies.
 */
let app = require('../app');
let config = require("../config");
let app_config = require("../config/app_config");
let debug = require('debug')('demo:server');
let http = require('http');
let users = require("../models/users");

let utils = require("../utils/utils");
let logger = require("../utils/log_utils").getLogger("server");

const {schedule} = require('../scheduler');
const port = normalizePort(config.port || '8080');
/**
 * 确定目录是否存在，如果不存在则创建目录
 */

utils.ensurePath("./logs");

/**
 * Get port from environment and store in Express.
 */

// app.set('port', port);

/**
 * Create HTTP server.
 */

let server = http.createServer(app.callback());

/**
 * Listen on provided port, on all network interfaces.
 */

function initDb() {
    users.findOne({username: config.super_admin.username}).then((admin) => {
        if (!admin) {
            logger.info("default admin does not exist,try to create", admin);
            users.insert({
                username: config.super_admin.username,
                password: config.super_admin.password,
                role: app_config.ROLES.ROLE_ADMIN,
                email: config.super_admin.email,
                name: '超级管理员',
                state: app_config.STATES.NORMAL,
                avatar: 'men.png'
            }).then((admin) => {
                logger.info("create default admin", admin)
            }).catch(function (err) {
                console.log("failed to create default admin", err);
                throw new Error(err);
            });
        }
    }).catch(err => {
        logger.error("failed to check default admin", err)
    });
}

initDb();

server.listen({
    host: config.host,
    port: port,
});
server.on('error', onError);
server.on('listening', onListening);

/**
 * Normalize a port into a number, string, or false.
 */

function normalizePort(val) {
    let port = parseInt(val, 10);

    if (isNaN(port)) {
        // named pipe
        return val;
    }

    if (port >= 0) {
        // port number
        return port;
    }

    return false;
}

/**
 * Event listener for HTTP server "error" event.
 */

function onError(error) {
    if (error.syscall !== 'listen') {
        throw error;
    }

    var bind = typeof port === 'string'
        ? 'Pipe ' + port
        : 'Port ' + port;

    // handle specific listen errors with friendly messages
    switch (error.code) {
        case 'EACCES':
            console.error(bind + ' requires elevated privileges');
            process.exit(1);
            break;
        case 'EADDRINUSE':
            console.error(bind + ' is already in use');
            process.exit(1);
            break;
        default:
            throw error;
    }
}

/**
 * Event listener for HTTP server "listening" event.
 */

function onListening() {
    let addr = server.address();
    let bind = typeof addr === 'string'
        ? 'pipe ' + addr
        : 'port ' + addr.port;
    logger.debug('Listening on ' + bind);
    // 启动定时任务
    schedule()
}
