const utils = require('../utils/utils')

utils.mail({
    to: "910018691@qq.com",
    subject: '测试主题',
    html: '<b>您的密码已重置为123123，请使用此密码登陆平台</b>'
}).then(res => {
    console.log(res)
}).catch(err => {
    console.log(err)
})
