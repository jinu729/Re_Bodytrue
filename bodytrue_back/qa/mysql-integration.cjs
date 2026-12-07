const test = require('node:test');
const assert = require('node:assert/strict');
const {randomUUID}=require('node:crypto');
const mysql=require('mysql2/promise');
const bcrypt=require('bcrypt');
test('real MySQL authentication, uniqueness and role policies',async()=>{
  assert.equal(process.env.DB_NAME,'bodytrue_ci');
  assert.equal(process.env.DB_HOST,'127.0.0.1');
  const db=await mysql.createConnection({host:process.env.DB_HOST,port:Number(process.env.DB_PORT||3306),user:process.env.DB_USER,password:process.env.DB_PASSWORD,database:process.env.DB_NAME});
  const email=randomUUID()+'@example.test', pwd='Example!123';
  const body={email,user_password:pwd,user_name:'CI test',gender:'M',postcode:'00000',user_add1:'Test',user_tel:'010-0000-0000'};
  const post=async(route,payload)=>{const r=await fetch('http://127.0.0.1:3000/auth/'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});return {status:r.status,data:await r.json()};};
  try{
    const results=await Promise.all(Array.from({length:4},()=>post('user_join',body)));
    assert.deepEqual(results.map(x=>x.status).sort(),[200,409,409,409]);
    const [rows]=await db.execute('SELECT user_pwd FROM user WHERE user_email=?',[email]);
    assert.equal(rows.length,1);assert.equal(rows[0].user_pwd.length,60);assert.ok(await bcrypt.compare(pwd,rows[0].user_pwd));
    assert.equal((await post('email_check',{email,role:'user'})).data.exists,true);
    assert.equal((await post('email_check',{email,role:'trainer'})).data.exists,false);
    const login=await post('login_user',{email,pwd});assert.equal(login.status,200);assert.ok(!JSON.stringify(login.data).includes(rows[0].user_pwd));
    assert.equal((await post('login_user',{email,pwd:'wrong'})).status,401);
    assert.equal((await post('trainer_join',body)).status,200);
    assert.equal((await post('login_tr',{email,pwd})).status,403);
    await db.execute('UPDATE trainer SET tr_admit=1 WHERE tr_email=?',[email]);
    assert.equal((await post('login_tr',{email,pwd})).status,200);
    await db.execute('UPDATE user SET user_ban=1 WHERE user_email=?',[email]);
    assert.equal((await post('login_user',{email,pwd})).data.code,402);
    assert.equal((await post('user_join',{...body,postcode:'bad'})).status,400);
    assert.equal((await post('kakaologin',{})).status,503);
  }finally{await db.end();}
});
