'use strict';

const errors = {
    USER_NOT_EXIST: {
        code: 10001,
        message: "user is not exist",
    },
    PARAM_VALUE_INVALID: {
        code: 10002,
        message: "unsupported type"
    },
    PARAM_REQUIRED: {
        code: 10003,
        message: "required params are not supplied"
    },
    DB_ERROR: {
        code: 10004,
        message: "internal db error"
    },
    PASSWORD_MISMATCH: {
        code: 10005,
        message: "登陆名或密码错误"
    },
    NO_TOKEN: {
        code: 10006,
        message: "没有登陆凭证"
    },
    TOKEN_EXPIRED: {
        code: 10007,
        message: "登陆凭证过期"
    },
    INVALID_TOKEN: {
        code: 10008,
        message: "invalid token value"
    },
    REQUEST_ERROR: {
        code: 10009,
        message: "request error"
    },
    ERROR_INTERNAL: {
        code: 99999,
        message: "内部错误"
    },
    BAD_REQUEST: {
        code: 10010,
        message: "bad request"
    },
    ACCESS_DENIED: {
        code: 10011,
        message: '拒绝访问'
    },
    STATE_CONFLICTED: {
        code: 100012,
        message: "state conflicted"
    }
};

module.exports = errors;
