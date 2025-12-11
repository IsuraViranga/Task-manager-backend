const rateLimit = require("express-rate-limit");

const taskLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 requests per minute
  message: "Too many tasks created, please try again later",
  skip: (req) => req.method !== "POST",
});

module.exports = taskLimiter;
