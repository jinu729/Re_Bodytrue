const fs = require('node:fs');
const path = require('node:path');
const mysql = require('mysql2/promise');
async function main() {
  if (process.env.DB_NAME !== 'bodytrue_ci' || process.env.DB_HOST !== '127.0.0.1') throw Error('Disposable local CI database required');
  const conn = await mysql.createConnection({host:process.env.DB_HOST,port:Number(process.env.DB_PORT||3306),user:process.env.DB_USER,password:process.env.DB_PASSWORD,database:process.env.DB_NAME,multipleStatements:true});
  try {
    const [tables] = await conn.query('SHOW TABLES');
    if (tables.length) throw Error('CI database must be empty');
    await conn.query(fs.readFileSync(path.join(__dirname,'schema.sql'),'utf8'));
    for (const name of ['auth-v2-password-columns.sql','auth-v2-unique-emails.sql']) {
      // Linux MySQL table names are case-sensitive; the historical migrations use uppercase.
      const sql = fs.readFileSync(path.join(__dirname,'../../SQL',name),'utf8').replace(/\b(USER|TRAINER)\b/g, x=>x.toLowerCase());
      await conn.query(sql);
    }
  } finally { await conn.end(); }
}
main().catch(e=>{console.error('CI schema setup failed:',e.code||e.message);process.exitCode=1;});
