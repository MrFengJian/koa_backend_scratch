# 0 公共说明

## 0.1 请求响应格式

- 如果没有额外说明，所有请求的响应体都为json对象格式，需要带有`Content-Type:application/json`请求头

- HTTP状态码总是为200。包含以下字段

| 字段    | 类型    | 说明                                         |
| ------- | ------- | -------------------------------------------- |
| success | boolean | 必有，调用结果，true表示成功，false表示失败  |
| message | string  | 可选，调用失败时，产生的错误消息             |
| code    | string  | 可选，调用失败是，产生的错误码               |
| data    | object  | 可选，任意类型的对象，用于返回接口调用的结果 |

后续的接口文档中，所有响应参数的说明都是对`data`而言的。

**注意**：如果调用服务器接口出现502之类的网关等异常，返回结果一般不是json格式，需要额外处理。

## 0.2 接口认证

除登录接口外，所有接口都需要附加请求头`Authorization:"Bearer <TOKEN>"`做认证，请求头的`<TOKEN>`值可以通过登录接口获取。

# 1 用户管理

## 1.1 用户登录

用户登录获取token。

**请求**

`POST /api/v1/login`

**请求参数**

*请求体参数*

| 字段     | 类型   | 可选 | 说明   |
| -------- | ------ | ---- | ------ |
| username | string | 否   | 用户名 |
| password | string | 否   | 密码   |

**响应参数**

*响应体说明*

| 字段     | 类型   | 说明      |
| -------- | ------ | --------- |
| id       | string | 用户ID    |
| role     | string | 用户角色  |
| username | string | 用户名    |
| token    | string | 验证token |

**示例请求**

```
POST http://localhost:3000/api/v1/login
```

请求体

```json
{
	"username":"admin",
	"password":"admin"
}
```

**示例响应**

```json
{
    "success": true,
    "data": {
        "id": "5cd7ce092b1e901e904366f0",
        "role": "admin",
        "username": "admin",
        "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjVjZDdjZTA5MmIxZTkwMWU5MDQzNjZmMCIsInJvbGUiOiJhZG1pbiIsInVzZXJuYW1lIjoiYWRtaW4iLCJpYXQiOjE1NTc3NDA1OTcsImV4cCI6MTU1Nzc0Nzc5NywiaXNzIjoiaXNzdWVyIn0.5Vx41F1eiAgMFdcCGkreWVEW4gQGITcA2oJJcee9XT4"
    }
}
```

## 1.2 创建用户

**约束**

- 只有管理员角色的用户可以创建用户
- 允许创建另一个管理员或者普通用户

**请求**

`POST /api/v1/users`

**请求参数**

*请求体参数*

| 字段     | 类型   | 可选 | 说明                            |
| -------- | ------ | ---- | ------------------------------- |
| username | string | 否   | 用户名                          |
| password | string | 否   | 密码                            |
| role     | string | 否   | 用户角色，目前仅支持admin、user |

**响应参数**

*响应体说明*

| 字段       | 类型   | 说明         |
| ---------- | ------ | ------------ |
| id         | string | 用户ID       |
| username   | string | 用户名       |
| role       | string | 用户角色     |
| created_at | string | 用户创建时间 |

**示例请求**

```
POST http://localhost:3000/api/v1/users
```

*请求体*

```json
{
	"username":"demo",
	"password":"demo",
	"role":"admin"
}
```

**示例响应**

```json
{
    "success": true,
    "data": {
        "id": "5cd9454095c3592c02fae7eb",
        "username": "demo",
        "role": "admin",
        "created_at": "2019-05-13T10:21:52.529Z"
    }
}
```

## 1.3 重置密码

**约束**

- 管理员可以为其他普通用户和自己重置密码，但不允许为其他管理员重置密码
- 普通用户仅能重置自己的密码

**请求**

`PUT /api/v1/users/{user_id}/reset_password`

**请求参数**

*请求路径参数*

| 参数名  | 类型   | 说明   |
| ------- | ------ | ------ |
| user_id | string | 用户ID |

*请求体参数*

| 字段     | 类型   | 可选 | 说明         |
| -------- | ------ | ---- | ------------ |
| password | string | 否   | 用户的新密码 |

**响应参数**

*响应体说明*

| 字段       | 类型   | 说明         |
| ---------- | ------ | ------------ |
| id         | string | 用户ID       |
| username   | string | 用户名       |
| role       | string | 用户角色     |
| created_at | string | 用户创建时间 |

**示例请求**

**示例响应**

## 1.4 删除用户

**约束**

- 只有管理员可以删除其他用户，但内置管理员用户不允许删除

**请求**

`DELETE /api/v1/users/{user_id}`

**请求参数**

*请求路径参数*

| 参数名  | 类型   | 可选 | 说明   |
| ------- | ------ | ---- | ------ |
| user_id | string | 否   | 用户ID |

**响应参数**

*无*

**示例请求**

**示例响应**

## 1.6 登出

**约束**

- 登出取消本次调用的token的有效性，使用相同认证信息的其他token不受影响

**请求**

`DELETE /api/v1/logout`

**请求参数**

无

**响应参数**

无

**示例请求**

**示例响应**
