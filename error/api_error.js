'use strict';


class ApiError extends Error {

    constructor(def, message) {
        super();
        this.code = def.code;
        if (message) {
            this.message = `${message}`
        } else {
            this.message = def.message;
        }

    }
}

module.exports = ApiError;