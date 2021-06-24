let env = process.env.NODE_ENV || 'development';
let config = require('../config/db-config.js')[env];
let url = `${config.host}:${config.port}/${config.database}`;
const db = require("monk")(url);

module.exports = db;