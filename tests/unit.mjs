import assert from 'node:assert/strict';
globalThis.window={customCards:[],confirm:()=>true};
const registry=new Map();
globalThis.customElements={get:n=>registry.get(n),define:(n,v)=>registry.set(n,v)};
globalThis.CustomEvent=class {constructor(type,options){this.type=type;Object.assign(this,options);}};
const node=()=>({textContent:'',style:{},classList:{values:new Set(),toggle(k,b){b?this.values.add(k):this.values.delete(k);}},setAttribute(){},addEventListener(){}});
globalThis.HTMLElement=class {
 attachShadow(){const nodes=new Map();const get=k=>{if(!nodes.has(k))nodes.set(k,node());return nodes.get(k)};this.shadowRoot={innerHTML:'',getElementById:get,querySelectorAll:s=>s.startsWith('[data-val=')?[get(s)]:[],querySelector:get};}
 dispatchEvent(e){this.lastEvent=e;}
};
const bundle = process.argv.includes('--bundle');
await import(bundle ? '../dist/bambu-x2d-enhanced-dashboard.js' : '../x2d-enhanced-card.js');
const Card=registry.get('x2d-enhanced-card');
assert(Card);
const card=new Card();
const entities={progress:'sensor.progress',remaining:'sensor.remaining',end_time:'sensor.end',status:'sensor.stage',current_cost:'sensor.cost',measurement:'input_boolean.measure',power_switch:'switch.plug',light:'light.chamber'};
let calls=[];
card.setConfig({entities,language:'auto',currency:'PLN'});
if (bundle) assert(card.shadowRoot.innerHTML.includes('src="data:image/webp;base64,'), 'Bundle must include artwork');
card.hass={language:'pl',states:{'sensor.progress':{state:'83'},'sensor.remaining':{state:'74',attributes:{unit_of_measurement:'min'}},'sensor.end':{state:'2027-01-01T14:26:00+01:00'},'sensor.stage':{state:'printing'},'sensor.cost':{state:'0.42'},'switch.plug':{state:'on'},'light.chamber':{state:'on'},'input_boolean.measure':{state:'on'}},callService:(...a)=>calls.push(a)};
const get=k=>card.shadowRoot.querySelector('[data-val="'+k+'"]').textContent;
assert.equal(card._renderedLang,'pl');
assert.equal(get('progress'),'83%');assert.equal(get('current_cost'),'0,42 zł');assert.equal(get('remaining'),'1 godz. 14 min');assert.equal(get('status'),'Drukowanie');
card._more('current_cost');assert.equal(card.lastEvent.detail.entityId,'sensor.cost');
card._toggle('light');assert.deepEqual(calls[0],['light','toggle',{entity_id:'light.chamber'}]);
window.confirm=()=>false;card._toggle('power_switch');assert.equal(calls.length,1);
card.hass.states['sensor.cost'].state='unavailable';card.hass=card.hass;assert.equal(get('current_cost'),'—');
card.hass.states['switch.plug'].state='off';card.hass=card.hass;assert(card.shadowRoot.getElementById('screen').classList.values.has('off'));
card.setConfig({entities,show_costs:false});assert(!card.shadowRoot.innerHTML.includes('<div class="costs">'));
console.log('PASS: entity mapping, language change, formatting, unknown value, more-info event, light action, cancellation of mains cut, screen off, optional panel');
