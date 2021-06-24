
#koa2 restful API框架模板代码



加粗字体为目前选择使用的插件

## 请求处理
1. koa-better-body：
   支持form、json、urlencode-form、multipart、json-patch等更多的请求体格式，但是现在*不支持koa2的中间件方式，会报depracation*。兼容koa-body的配置
   使用node-formidable存储上传文件
2. **koa-body**：
   支持form、json、urlencode-form、multipart等请求体格式，
   使用node-formidable存储上传文件

3. koa-body-parser
   不支持form表单，仅支持json、urlencode-form这几种请求体格式

4. **@koa/cors**
   跨域请求支持
   
5. **koa-x-request-id**
   响应增加X-Request-Id响应头用于追踪
   
6. koa-jwt@2
   jwt token验证。过滤接口也只能按path过滤

7. **koa-bearer-token**
    处理Authorization：Bear <>格式的token   

8. **jsonwebtoken**
   手动进行token的生成验证

## 路由
1. koa-router
   有一段时间不维护了
2. **koa-better-router**
   看描述功能更靠谱，可以相互替换

## 日志
  结合日志框架，通过自定义中间件，对请求处理时间及异常进行独立追踪
1. **log4js-node**
   通用日志框架
    
## 响应体处理

1. **koa-json**：koa2已经默认将对象转换为json格式输出，字符串将以text方式输出。将json格式请求进行pretty输出，可设置关闭或者使用参数控制。

2. 通过自定义中间件，将响应格式化为统一格式，内部只需设置ctx.body即可
```json
{
    "success": true,
    "data": {},
    "message": "message",
    "code": 0
}
```

## 异常处理
1. 自定义日志中间件，记录异常到错误日志和服务日志中
2. 自定义响应中间件，捕获异常，将其转换为响应

## API文档
1. **swagger-koa**
  注解式生成API文档，支持koa中间件用法