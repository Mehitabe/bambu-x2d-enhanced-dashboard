const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({...((process.env.CHROMIUM_PATH)?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:720,height:920},timezoneId:'Europe/Warsaw'});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:8765/tests/demo.html');
  await page.waitForFunction(()=>window.card?.shadowRoot?.querySelector('[data-val=progress]')?.textContent==='83%');
  const get=key=>page.locator('x2d-enhanced-card').locator('[data-val='+key+']').textContent();
  assert.equal(await get('current_cost'),'0,42 zł');assert.equal(await get('end_time'),'14:26');
  const art=await page.evaluate(()=>window.card.shadowRoot.querySelector('img').naturalWidth); assert(art>100);
  await page.locator('x2d-enhanced-card').locator('[data-info=current_cost]').click();
  assert.equal(await page.evaluate(()=>window.lastInfo),'sensor.example_current_cost');
  await page.locator('x2d-enhanced-card').locator('[data-toggle=light]').click();
  assert.equal(await page.evaluate(()=>window.lastService.data.entity_id),'light.example_light');
  // Check full localized time string and its visible layout at several widths.
  for(const width of [720,540,380,320]) {
   await page.setViewportSize({width,height:920});
   const fit=await page.evaluate(()=>{
    const root=window.card.shadowRoot, screen=root.querySelector('.screen'), remain=root.querySelector('.remaining'), end=root.querySelector('.end'), bar=root.querySelector('.progress');
    const inside=(el,parent)=>{const a=el.getBoundingClientRect(),b=parent.getBoundingClientRect();return a.left>=b.left-1&&a.right<=b.right+1&&a.top>=b.top-1&&a.bottom<=b.bottom+1&&el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1};
    return {text:remain.textContent.trim(),full:inside(remain,screen)&&inside(end,screen)&&inside(bar,screen)};
   });
   assert.equal(fit.text,'Pozostało: 2 godz. 17 min');
   assert(fit.full,'Remaining/finish time fits at viewport '+width);
  }
  await page.setViewportSize({width:720,height:920});
  await page.screenshot({path:'tests/preview.png'});
  await page.setViewportSize({width:380,height:780});
  await page.screenshot({path:'tests/preview-mobile.png'});
  assert.equal(errors.length,0,errors.join('\n'));
  await page.evaluate(()=>{window.mock.states['sensor.example_current_cost']={state:'0.75',attributes:{}};window.card.hass=window.mock;});
  assert.equal(await get('current_cost'),'0,75 zł');
  await page.evaluate(()=>{window.mock.states['switch.example_power_switch']={state:'off',attributes:{}};window.card.hass=window.mock;});
  assert(await page.locator('x2d-enhanced-card').locator('#screen').evaluate(e=>e.classList.contains('off')));
  await page.evaluate(()=>{window.card.setConfig({...window.card.config,show_costs:false});});
  assert.equal(await page.locator('x2d-enhanced-card').locator('.costs').count(),0);
  console.log('PASS: image, formatting, live updates, info event, light action, screen off, optional cost panel, desktop/mobile render');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exit(1)});
