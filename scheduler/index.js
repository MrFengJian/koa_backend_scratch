const scheduler = require('node-schedule');
let logger = require("../utils/log_utils").getLogger("scheduler");

async function cronTask() {
    logger.info("cron task is running")
}

function schedule() {
    logger.info("start schedule tasks");
    const j = scheduler.scheduleJob('0 */30 * * * ?', async () => cronTask())
}

module.exports.schedule = schedule;
