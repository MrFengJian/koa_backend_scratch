'use strict';

module.exports = {
    env: 'development', //环境名称
    host: "localhost",
    port: 8080,         //服务端口号
    pretty: true,
    jwt_secret: "secret",
    jwt_issuer: "issuer",
    jwt_expired_minutes: 60,
    super_admin: {
        username: 'admin',
        password: 'admin',
        email: 'XX@demo.com'
    }
};
