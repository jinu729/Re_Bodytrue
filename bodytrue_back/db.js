require('dotenv').config({ path: require('path').join(__dirname, '.env') });

for (const name of ['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD']) {
  if (!process.env[name]) throw new Error('Missing required environment variable: ' + name);
}

const db = {
    //디비연결

    database: process.env.DB_NAME,
    connectionLimit: 10,

    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),

    user: process.env.DB_USER,

    password: process.env.DB_PASSWORD,
    timezone: "+00:00",
    charset: "utf8mb4",
  };
  const dbPool = require("mysql2").createPool(db);

  module.exports = dbPool;


