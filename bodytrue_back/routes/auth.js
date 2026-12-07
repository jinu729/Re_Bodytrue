const db = require('../db.js');
const createAuthRouter = require('../auth/router');

module.exports = createAuthRouter(db);
