'use strict';

module.exports = {
    env: 'production', //环境名称
    host: "localhost",
    port: 8080,         //服务端口号
    pretty: false,
    jwt_secret: "prod secret",
    jwt_issuer: "prod issuer",
    jwt_expired_minutes: 60,
    super_admin: {
        username: 'admin',
        password: 'admin',
        email: 'XX@demo.com'
    }
};
