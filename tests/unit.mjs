import assert from 'node:assert/strict';
globalThis.window={customCards:[],confirm:()=>true,location:{href:'http://ha.example:8123/lovelace',origin:'http://ha.example:8123'}};
const registry=new Map();
globalThis.customElements={get:n=>registry.get(n),define:(n,v)=>registry.set(n,v)};
globalThis.CustomEvent=class {constructor(type,options){this.type=type;Object.assign(this,options);}};
const node=()=>({textContent:'',style:{},attrs:{},hidden:false,listeners:{},classList:{values:new Set(),toggle(k,b){b?this.values.add(k):this.values.delete(k);}},setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]??null},removeAttribute(k){delete this.attrs[k]},addEventListener(k,fn){this.listeners[k]=fn}});
globalThis.HTMLElement=class {
 attachShadow(){const nodes=new Map();const get=k=>{if(!nodes.has(k))nodes.set(k,node());return nodes.get(k)};this.shadowRoot={innerHTML:'',getElementById:get,querySelectorAll:s=>s.startsWith('[data-val=')?[get(s)]:[],querySelector:get};}
 dispatchEvent(e){this.lastEvent=e;}
};
const bundle = process.argv.includes('--bundle');
await import(bundle ? '../dist/bambu-x2d-enhanced-dashboard.js' : '../x2d-enhanced-card.js');
const Card=registry.get('x2d-enhanced-card');
assert(Card);assert.equal(Card.version,'0.2.0');
const card=new Card();
const entities={progress:'sensor.progress',remaining:'sensor.remaining',end_time:'sensor.end',status:'sensor.stage',current_cost:'sensor.cost',measurement:'input_boolean.measure',power_switch:'switch.plug',light:'light.chamber',model:'image.preview',job_name:'sensor.job',nozzle:'sensor.nozzle',bed:'sensor.bed',chamber:'sensor.chamber',fan_part:'sensor.part',fan_left:'sensor.left',fan_right:'fan.right',fan_exhaust:'sensor.exhaust',door:'binary_sensor.door'};
let calls=[];
card.setConfig({entities,language:'auto',currency:'PLN'});
assert(card.shadowRoot.innerHTML.includes('aspect-ratio:1164/1554'), 'Card height increased approximately 15%');
assert(card.shadowRoot.innerHTML.includes('<div class="chamber-shade" aria-hidden="true"></div>'), 'Built-in artwork has a chamber-only tint');
assert(card.shadowRoot.innerHTML.includes('background:rgba(4,7,9,.36);clip-path:polygon('), 'Chamber tint preserves the outer frame');
assert(card.shadowRoot.innerHTML.includes('transform:scale(1.15)'), 'Controls enlarged around their existing centers');
assert(card.shadowRoot.innerHTML.includes('--mdc-icon-size:5.06cqw'), 'Fans enlarged by 15 percent');
assert(card.shadowRoot.innerHTML.includes('.meter:not(.fan-meter) b{font-size:4.2cqw}'), 'Thermal readings enlarged');
assert(card.shadowRoot.innerHTML.includes('white-space:normal;overflow-wrap:anywhere;text-align:center'), 'Screen readouts wrap instead of truncating');
assert(card.shadowRoot.innerHTML.includes('.door-status ha-icon{--mdc-icon-size:4.37cqw;'), 'Door icon enlarged by 15 percent');
if (bundle) assert(card.shadowRoot.innerHTML.includes('src="data:image/webp;base64,'), 'Bundle must include artwork');
card.hass={language:'pl',states:{'sensor.progress':{state:'83'},'sensor.remaining':{state:'74',attributes:{unit_of_measurement:'min'}},'sensor.end':{state:'2027-01-01T14:26:00+01:00'},'sensor.stage':{state:'printing'},'sensor.cost':{state:'0.42'},'switch.plug':{state:'on'},'light.chamber':{state:'on'},'input_boolean.measure':{state:'on'},'image.preview':{state:'2027-01-01T14:00:00+01:00',attributes:{entity_picture:'/api/image_proxy/image.preview?token=example'}},'sensor.job':{state:'Example print'},'sensor.nozzle':{state:'255'},'sensor.bed':{state:'70'},'sensor.chamber':{state:'41'},'sensor.part':{state:'80'},'sensor.left':{state:'20'},'fan.right':{state:'on',attributes:{percentage:10}},'sensor.exhaust':{state:'0'},'binary_sensor.door':{state:'off'}},callService:(...a)=>calls.push(a)};
const get=k=>card.shadowRoot.querySelector('[data-val="'+k+'"]').textContent;
assert.equal(card._renderedLang,'pl');
assert.equal(get('progress'),'83%');assert.equal(get('current_cost'),'0,42 zł');assert.equal(get('remaining'),'1 godz. 14 min');assert.equal(get('status'),'Drukowanie');
card.hass.states['sensor.remaining'].state='137';card.hass=card.hass;assert.equal(get('remaining'),'2 godz. 17 min');
assert.equal(card.shadowRoot.getElementById('door-icon').getAttribute('icon'),'mdi:door-closed');
card.hass.states['binary_sensor.door'].state='on';card.hass=card.hass;assert.equal(card.shadowRoot.getElementById('door-icon').getAttribute('icon'),'mdi:door-open');
assert(card.shadowRoot.querySelector('[data-info="nozzle"]').classList.values.has('warm'));
assert.equal(get('nozzle'),'255°C');assert.equal(get('bed'),'70°C');assert.equal(get('chamber'),'41°C');
assert.equal(get('fan_part'),'80%');assert.equal(get('fan_left'),'20%');assert.equal(get('fan_right'),'10%');assert.equal(get('fan_exhaust'),'0%');
assert(card.shadowRoot.querySelector('[data-info="fan_part"]').classList.values.has('spinning'));
assert(!card.shadowRoot.querySelector('[data-info="fan_exhaust"]').classList.values.has('spinning'));
const img=card.shadowRoot.getElementById('model-img'),model=card.shadowRoot.getElementById('model');
assert(img.getAttribute('src').startsWith('/api/image_proxy/image.preview?token=example'));
img.listeners.load();assert.equal(model.hidden,false);
card.hass.states['image.preview'].attributes.entity_picture='https://external.example/preview.png';card.hass=card.hass;assert.equal(model.hidden,true);assert.equal(img.getAttribute('src'),null);
card.hass.states['image.preview'].attributes.entity_picture='/api/image_proxy/image.preview?token=next';card.hass=card.hass;assert(img.getAttribute('src').includes('token=next'));
card._more('current_cost');assert.equal(card.lastEvent.detail.entityId,'sensor.cost');
card._toggle('light');assert.deepEqual(calls[0],['light','toggle',{entity_id:'light.chamber'}]);
window.confirm=()=>false;card._toggle('power_switch');assert.equal(calls.length,1);
card.hass.states['sensor.cost'].state='unavailable';card.hass=card.hass;assert.equal(get('current_cost'),'—');
card.hass.states['switch.plug'].state='off';card.hass=card.hass;assert(card.shadowRoot.getElementById('screen').classList.values.has('off'));assert.equal(img.getAttribute('src'),null);
card.setConfig({entities,show_costs:false});assert(!card.shadowRoot.innerHTML.includes('<div class="costs">'));
card.setConfig({entities,image:'/local/custom-printer.webp'});assert(!card.shadowRoot.innerHTML.includes('<div class="chamber-shade"'), 'Custom artwork is not tinted');
// Currency is independent of UI language, and never performs FX conversion.
const monetaryEntities={price:'input_number.price',current_cost:'sensor.cost',last_cost:'input_number.last_cost',measurement:'input_boolean.measure'};
function currencyCase({config={},home,locale='en-US',priceUnit,costUnit,lastUnit,price='1.06',cost='0.42',last='10.24'}={}){
 const c=new Card();
 c.setConfig({entities:monetaryEntities,...config});
 const st=(state,unit)=>({state,attributes:unit?{unit_of_measurement:unit}:{}});
 c.hass={language:locale,locale:{language:locale},config:{currency:home},states:{
  'input_number.price':st(price,priceUnit),'sensor.cost':st(cost,costUnit),'input_number.last_cost':st(last,lastUnit),'input_boolean.measure':{state:'on'}
 }};
 const get=k=>c.shadowRoot.querySelector('[data-val="'+k+'"]').textContent;
 return {current:get('current_cost'),last:get('last_cost'),price:get('price'),status:c.shadowRoot.getElementById('cost-status').textContent};
}
assert.equal(currencyCase({home:'EUR'}).current,'0.42 EUR');
assert.equal(currencyCase({home:'USD',priceUnit:'EUR/kWh',costUnit:'EUR'}).price,'1.06 EUR/kWh');
assert.equal(currencyCase({home:'USD',costUnit:'GBP'}).current,'0.42 GBP');
assert.equal(currencyCase({home:'USD',priceUnit:'zł/kWh',locale:'pl-PL'}).price,'1,06 zł/kWh');
assert.equal(currencyCase({home:'CAD',priceUnit:'$/kWh'}).current,'0.42 CAD');
assert.equal(currencyCase({priceUnit:'$/kWh'}).current,'0.42 $');
assert.equal(currencyCase({config:{currency:'USD'},home:'EUR'}).current,'0.42 USD');
assert.equal(currencyCase({config:{currency:'€'},home:'USD'}).current,'0.42 €');
assert.equal(currencyCase({config:{currency:'USD',currency_display:'symbol'},home:'EUR'}).current,'0.42 $');
assert.equal(currencyCase({config:{currency:'PLN',language:'pl'}}).current,'0,42 zł');
assert.equal(currencyCase({config:{currency:'PLN',language:'en'}}).current,'0.42 PLN');
assert.equal(currencyCase({config:{currency:'jpy'},cost:'128.6'}).current,'129 JPY');
assert.equal(currencyCase({home:'KWD',cost:'0.425',price:'0.015'}).current,'0.425 KWD');
assert.equal(currencyCase({home:'USD',price:'0.153'}).price,'0.153 USD/kWh');
assert.equal(currencyCase({home:'VND',price:'2500.5',cost:'132056'}).current,'132056 VND');
assert.equal(currencyCase({home:'CHF',locale:'de-DE'}).current,'0,42 CHF');
assert.equal(currencyCase().current,'0.42');
const mismatch=currencyCase({config:{currency:'USD'},priceUnit:'EUR/kWh',costUnit:'USD'});
assert.equal(mismatch.price,'—');assert.equal(mismatch.current,'—');assert.equal(mismatch.status,'Check currency units');
assert.equal(currencyCase({home:'EUR',priceUnit:'ct/kWh'}).current,'—');
assert.equal(currencyCase({home:'EUR',priceUnit:'EUR/kWh',costUnit:'USD'}).current,'—');
assert.equal(currencyCase({home:'GBP',priceUnit:'GBP'}).current,'0.42 GBP');
assert.equal(currencyCase({home:'JPY',priceUnit:'¥/kWh'}).current,'0 JPY');
console.log('PASS: automatic and manual currency, regional formats, symbols, ISO precision, ambiguous and incompatible units, no assumed currency');
console.log('PASS: entity mapping, language change, formatting, unknown value, more-info event, light action, cancellation of mains cut, screen off, optional panel, multiple fans, temperatures, door status, same-origin model preview');
