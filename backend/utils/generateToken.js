const jwt = require("jsonwebtoken");

if (
  !process.env.JWT_SECRET ||
  process.env.JWT_SECRET.length < 64
) {
  throw new Error(
    "Please configure a strong JWT_SECRET in .env"
  );
}

const generateToken = (userId) => {
  return jwt.sign(
    {
      sub: userId.toString(),
    },

    process.env.JWT_SECRET,

    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1h",

      algorithm: "HS256",

      issuer: "teamdesk",

      audience: "teamdesk-api",
    }
  );
};

module.exports = generateToken;