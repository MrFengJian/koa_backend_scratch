'use strict';


let development_env = require('./dev');
let production = require('./prod');

//根据不同的NODE_ENV，输出不同的配置对象，默认输出development的配置对象
module.exports = {
    development: development_env,
    production: production
}[process.env.NODE_ENV || 'development'];
