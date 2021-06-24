const db = require("./index");
const users_collection = db.get("users", {
    castIds: true,
});
const logger = require("../utils/log_utils").getLogger("users-models");
const ApiError = require("../error/api_error");
const errors = require("../error/errors");
const utils = require("../utils/utils");
const moment = require("moment");
const monk = require("monk");


class Users {
    constructor() {
        this.collection = users_collection;
    }

    toObject(user, withPass) {
        if (!user) {
            return null;
        }
        let obj = Object.assign({}, user);
        if (!withPass) {
            delete obj.password
        }
        obj.id = obj._id;
        delete obj._id;
        return obj;
    }

    async findOne(params, withPass) {
        let user;
        params.deleted_at = null;
        try {
            user = await this.collection.findOne(params);
        } catch (e) {
            logger.error("failed to get user from db", e);
            throw new ApiError(errors.DB_ERROR);
        }
        if (user) {
            user = this.toObject(user, withPass);
        }
        return user
    }

    async findById(id) {
        try {
            let params = {
                _id: monk.id(id),
                deleted_at: null,
            };
            let user = await this.collection.findOne(params);
            return this.toObject(user, false);
        } catch (e) {
            logger.error("failed to get by id", e);
            throw new ApiError(errors.DB_ERROR)
        }
    }

    async insert(user) {
        let result;
        try {
            if (user.password) {
                user.password = utils.hashPassword(user.password);
                user.created_at = moment.utc().toDate();
            }
            console.log(user);
            result = await this.collection.insert([user]);
            result = this.toObject(result[0], false);
        } catch (e) {
            logger.error("failed to insert users", e);
            throw new ApiError(errors.DB_ERROR);
        }
        return result;
    }

    async partialUpdate(id, attrs) {
        try {
            return await this.collection.findOneAndUpdate({_id: id}, {$set: attrs});
        } catch (e) {
            logger.error("failed to partial update device", e);
            throw new ApiError(errors.DB_ERROR)
        }
    }

    async update(id, attrs) {
        try {
            return await this.collection.findOneAndUpdate({_id: id}, {$set: attrs});
        } catch (e) {
            logger.error("failed to partial update device", e);
            throw new ApiError(errors.DB_ERROR)
        }
    }

    async deleteBy(params) {
        try {
            await this.collection.remove(params);
        } catch (e) {
            logger.error("failed to delete users", e);
            throw new ApiError(errors.DB_ERROR)
        }
    }

    async find(params, offset, limit) {
        let user;
        let total = 0;
        if (params.id) {
            params._id = monk.id(params.id);
            delete params.id
        }
        try {
            total = await this.collection.count(params);
            user = await this.collection.find(params, {limit: limit, skip: offset});
            let items = [];
            user.forEach(item => {
                items.push(this.toObject(item, false))
            });
            return {
                total: total,
                items: items,
            }
        } catch (e) {
            logger.error("failed to get user from db", e);
            throw new ApiError(errors.DB_ERROR);
        }
    }


    async searchAndCount(params, offset, limit) {
        try {
            params.deleted_at = null;

            if (params.id) {
                params._id = monk.id(params.id);
                delete params.id
            }

            if (params.keyword && params.keyword != "undefined") {
                delete params.keyword;
                let reg = new RegExp(params.keyword);
                params.project_name = {$regex: reg}
            }
            console.log(params);
            let total = await this.collection.count(params);
            let records;
            if (limit === -1) {
                records = await this.collection.find(params, {sort: {state: 1}});
            } else {
                records = await this.collection.find(params, {limit: limit, skip: offset, sort: {state: 1}});
            }
            let response = [];
            records.forEach(val => {
                response.push(this.toObject(val));
            });
            return {
                total: total,
                items: response,
            }
        } catch (e) {
            logger.error("failed to list users", e);
            throw new ApiError(errors.DB_ERROR)
        }
    }

}

const users = new Users();

module.exports = users;
