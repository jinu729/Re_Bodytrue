const {test,expect}=require('@playwright/test');
const {randomUUID}=require('node:crypto');
const fs=require('node:fs');
const pathModule=require('node:path');
test.use({baseURL:'http://localhost:8081'});
for(const width of [320,375,520,768,1024,1440]){
  test('six auth routes at '+width+'px',async({page})=>{
    await page.setViewportSize({width,height:900});
    await page.route('**/t1.daumcdn.net/**',r=>r.abort());
    for(const path of ['/login_main','/join_main','/login_user','/login_trainer','/join_user','/join_trainer']){
      await page.goto(path);
      await expect(page.locator('.auth-shell h1')).toBeVisible();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      if ([375,1440].includes(width)) {
        const dir=pathModule.resolve('qa-screenshots');
        fs.mkdirSync(dir,{recursive:true});
        await page.evaluate(()=>document.fonts.ready);
        await page.screenshot({path:pathModule.join(dir, width+'-'+path.slice(1)+'.png'),fullPage:true,animations:'disabled'});
      }
    }
  });
}
test('real signup, field focus, password toggle and login',async({page})=>{
  await page.route('**/t1.daumcdn.net/**',r=>r.abort());
  await page.goto('/join_user');
  await page.locator('button[type=submit]').click();
  await expect(page.locator('#join-email')).toBeFocused();
  const email=randomUUID()+'@example.test', pwd='Example!123';
  await page.locator('#join-email').fill(email);
  await page.getByRole('button',{name:'중복 확인'}).click();
  await expect(page.locator('#join-email-status')).toContainText('사용 가능한');
  await page.locator('#join-password').fill(pwd);
  await page.getByRole('button',{name:'보기',exact:true}).click();
  await expect(page.locator('#join-password')).toHaveAttribute('type','text');
  await expect(page.locator('.bt-rule-ok')).toHaveCount(3);
  for(const [id,value] of Object.entries({confirm:pwd,name:'CI test',phone:'010-0000-0000',postcode:'00000',address:'Test'})) await page.locator('#join-'+id).fill(value);
  await page.locator('#join-gender').selectOption('M');
  await page.locator('button[type=submit]').click();
  await expect(page.locator('.bt-success-box')).toContainText('가입 완료');
  await page.goto('/login_user');
  await page.locator('#auth-email').fill(email);
  await page.locator('#auth-password').fill('wrong');
  await page.locator('button[type=submit]').click();
  await expect(page.locator('.error')).toBeVisible();
  await page.locator('#auth-password').fill(pwd);
  await page.locator('button[type=submit]').click();
  await expect(page).toHaveURL('http://localhost:8081/');
});
