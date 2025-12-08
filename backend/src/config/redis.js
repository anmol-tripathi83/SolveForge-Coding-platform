const { createClient } = require("redis");

// Config the redis catche
const redisClient = createClient({
    username: 'default',
    password: process.env.REDIS_PASS,
    socket: {
        host: process.env.REDIS_HOSTID,
        port: 18376
    }
});

module.exports = redisClient;