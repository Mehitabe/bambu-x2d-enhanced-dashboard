/* X2D Enhanced Dashboard — independent Home Assistant visualization.
 * SPDX-License-Identifier: MIT
 */
const ART = new URL('./assets/printer.webp?v=0.1.1', import.meta.url).href;
const STRINGS = {
  en: {remaining:'Remaining',end:'Finish', power:'Power draw',cost:'Current cost',energy:'Print energy',last:'Last print',lastEnergy:'Last energy',price:'Energy price',active:'Measuring print',waiting:'Waiting for print',unknown:'Unavailable',bed:'Bed',nozzle:'Nozzle',chamber:'Chamber',light:'Chamber light',switch:'Printer power',confirm:'Turn off power to the printer? This may interrupt an active print.',printer:'3D printer',fan:'Fan',status:'Status',edit:'Edit energy price',nozzle2:'Second nozzle',untitled:'X2D'},
  pl: {remaining:'Pozostało',end:'Koniec',power:'Aktualna moc',cost:'Bieżący koszt',energy:'Energia wydruku',last:'Ostatni wydruk',lastEnergy:'Ostatnie zużycie',price:'Cena energii',active:'Pomiar w trakcie',waiting:'Oczekiwanie na wydruk',unknown:'Niedostępne',bed:'Stół',nozzle:'Dysza',chamber:'Komora',light:'Oświetlenie komory',switch:'Zasilanie drukarki',confirm:'Wyłączyć zasilanie drukarki? Może to przerwać trwający wydruk.',printer:'Drukarka 3D',fan:'Wentylator',status:'Status',edit:'Edytuj cenę energii',nozzle2:'Druga dysza',untitled:'X2D'}
};
const STATUS_PL={idle:'Bezczynna',printing:'Drukowanie',running:'Drukowanie',prepare:'Przygotowanie',finish:'Zakończono',finished:'Zakończono',failed:'Błąd',pause:'Pauza',paused_user:'Pauza',offline:'Offline',heatbed_preheating:'Nagrzewanie stołu',heating_hotend:'Nagrzewanie dyszy',heating_chamber:'Nagrzewanie komory',waiting_for_heatbed_temperature:'Nagrzewanie stołu',auto_bed_leveling:'Poziomowanie stołu',changing_filament:'Zmiana filamentu',filament_loading:'Ładowanie filamentu',filament_unloading:'Wyładowanie filamentu',homing_toolhead:'Bazowanie głowicy',calibrating_extrusion:'Kalibracja ekstruzji',cleaning_nozzle_tip:'Czyszczenie dyszy',print_calibration_lines:'Linie kalibracyjne',cooling_chamber:'Chłodzenie komory'};
const invalid = v => v == null || ['unknown','unavailable','none',''].includes(String(v).toLowerCase());
const numeric = s => invalid(s?.state) || !Number.isFinite(Number(s.state)) ? null : Number(s.state);
const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nfmt=(v, d, lang)=>v==null?'—':v.toLocaleString(lang==='pl'?'pl-PL':'en-US',{minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:false});
function duration(s,lang) {
  if (invalid(s?.state)) return '—';
  let v=numeric(s);
  if(v===null) return String(s.state);
  const u=s.attributes?.unit_of_measurement;
  if(u==='s')v/=60; else if(u==='h')v*=60; else if(u==='d')v*=1440;
  v=Math.max(0,Math.ceil(v)); const h=Math.floor(v/60),m=v%60;
  return h ? `${h} ${lang==='pl'?'godz.':'h'} ${m} min` : `${m} min`;
}
function endTime(s,lang) {
  if(invalid(s?.state))return '—';
  const date=new Date(s.state);
  if(Number.isNaN(date.getTime()))return /^\d{1,2}:\d{2}/.test(s.state)?s.state.slice(0,5):'—';
  return date.toLocaleTimeString(lang==='pl'?'pl-PL':'en-GB',{hour:'2-digit',minute:'2-digit',hour12:false});
}
function labelStatus(s,lang, fallback) {
  if(invalid(s?.state))return fallback;
  const raw=String(s.state);
  if(lang==='pl'&&STATUS_PL[raw])return STATUS_PL[raw];
  if(lang==='pl'&&raw.startsWith('paused_'))return 'Pauza';
  return raw.replaceAll('_',' ').replace(/^./, c=>c.toUpperCase());
}
class X2DEnhancedCard extends HTMLElement {
  constructor(){super(); this.attachShadow({mode:'open'}); this._ready=false; this._pressed=null; this._skipClick=false;}
  setConfig(config) {
    if(!config || !config.entities || typeof config.entities !== 'object') throw new Error('Set entities in the card YAML (see dashboard examples).');
    this.config={language:'auto',currency:'PLN',show_costs:true,...config};
    this._ready=false; this._render(); this._update();
  }
  get hass(){return this._hass;}
  set hass(v){this._hass=v; if(this.config){if(!this._ready||this._renderedLang!==this._lang)this._render();this._update();}}
  getCardSize(){return 6;}
  getGridOptions(){return {columns:12,min_columns:6,rows:'auto'};}
  get _lang(){const lang=this.config?.language; return lang==='pl'||lang==='en'?lang:(this._hass?.language||'en').startsWith('pl')?'pl':'en';}
  _id(key){return this.config?.entities?.[key];}
  _state(key){return this._hass?.states?.[this._id(key)];}
  _more(key){const id=this._id(key);if(!id||!this._state(key))return;this.dispatchEvent(new CustomEvent('hass-more-info',{detail:{entityId:id},bubbles:true,composed:true}));}
  _toggle(key){
    const id=this._id(key),state=this._state(key);
    if(!id||invalid(state?.state)||!['on','off'].includes(state.state))return;
    if(key==='power_switch'&&state.state==='on'&&!window.confirm(STRINGS[this._lang].confirm))return;
    const domain=id.split('.')[0];
    if(!['light','switch','input_boolean'].includes(domain))return;
    this._hass.callService(domain,'toggle',{entity_id:id});
  }
  _render(){
    if(!this.config)return;
    const t=STRINGS[this._lang]; const c=this.config;const e=c.entities;
    const showCosts=c.show_costs!==false&&['power','current_cost','current_energy','last_cost','last_energy','price'].some(k=>e[k]);
    const button=(key,icon,label,cls='')=>e[key]?`<button class="control ${cls}" data-toggle="${key}" aria-label="${esc(label)}" title="${esc(label)}" type="button"><ha-icon icon="${icon}"></ha-icon></button>`:'';
    const meter=(key,icon,label,cls='')=>e[key]?`<button data-info="${key}" class="meter ${cls}" type="button" aria-label="${esc(label)}"><ha-icon icon="${icon}"></ha-icon><span><small>${esc(label)}</small><b data-val="${key}">—</b></span></button>`:'';
    const tile=(key,icon,label,cls='')=>e[key]?`<button type="button" class="tile ${cls}" data-info="${key}"><ha-icon icon="${icon}"></ha-icon><span><small>${esc(label)}</small><b data-val="${key}">—</b></span></button>`:'';
    const bottom=(key,label)=>e[key]?`<button class="line" data-info="${key}" type="button"><span>${esc(label)}</span><b data-val="${key}">—</b>${key==='price'?'<ha-icon icon="mdi:pencil-outline"></ha-icon>':''}</button>`:'';
    this.shadowRoot.innerHTML=`
      <style>
      :host{display:block;color:var(--primary-text-color,#fff);font-family:Roboto,Arial,sans-serif}
      ha-card{background:var(--ha-card-background,var(--card-background-color,#1b1b1b));padding:0;overflow:hidden;border-radius:var(--ha-card-border-radius,14px)}
      *{box-sizing:border-box}
      .machine{position:relative;container-type:inline-size;isolation:isolate;width:100%;aspect-ratio:1164/1351;overflow:hidden;background:radial-gradient(ellipse at 50% 45%,#353b40 0%,#20262b 55%,#11161b 100%)}
      .art{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none;z-index:0}
      .name {position:absolute;left:50%;bottom:4.7%;transform:translateX(-50%);max-width:70%;font-size:clamp(9px,2.3cqw,17px);color:#263137;letter-spacing:1.2px;font-weight:600;z-index:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .screen{position:absolute;left:13%;top:2.6%;width:30.8%;height:14.5%;background:linear-gradient(145deg,#172329,#090e12);border:1px solid #6f7a7d;border-radius:1.9cqw;padding:1.5cqw;box-shadow:inset 0 0 12px #000b,0 2px 6px #0008;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:.45cqw;z-index:3;font-variant-numeric:tabular-nums}
      .screen strong{color:#f4fffc;font-size:5.7cqw;line-height:1;font-weight:650}
      .screen small{max-width:100%;overflow:hidden;text-overflow:ellipsis;font-size:2.5cqw;color:#e6edf0;white-space:nowrap;line-height:1.15}
      .screen .end{color:#bdc9cd}
      .progress{height:1.1cqw;width:100%;background:#29343a;border-radius:8px;overflow:hidden;margin-top:.7cqw}
      .progress>span{display:block;height:100%;width:0;background:#56dcaa;border-radius:8px;transition:width .35s ease}
      .screen.off>*{visibility:hidden}
      button{color:inherit;font:inherit;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;border:0;text-align:left;background:none}
      button:focus-visible{outline:2px solid #62e2bd;outline-offset:2px;}button:disabled{opacity:.5;cursor:default}
      .control{position:absolute;z-index:5;top:13.6%;width:7.7cqw;height:7.7cqw;border-radius:50%;display:grid;place-items:center; color:#b5c3c9;background:#152025b0;box-shadow:inset 0 0 0 1px #ffffff1a; padding:0}
      .control ha-icon{--mdc-icon-size:4.8cqw;display:block}
      .control.on{background:radial-gradient(circle,#ffc34b5b,#f9a5001b 65%,transparent 100%);color:#ffbf41;box-shadow:none}
      .light{left:48.6%}.power{left:80%;top:14.6%}
      .meters{position:absolute;top:29%;left:13%;right:13%;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.4cqw 27cqw;z-index:3}
      .meter{display:flex;align-items:center;gap:1.5cqw;padding:1.25cqw 1.5cqw;background:#10171dca;border:1px solid #afc1cb30;border-radius:1.9cqw;min-width:0;color:#e8f1f5;box-shadow:0 2px 6px #0004}
      .meter ha-icon{color:#fbb456;--mdc-icon-size:4.7cqw;flex-shrink:0}
      .meter span,.tile span{min-width:0;display:block}
      .meter small,.tile small{display:block;font-size:2.45cqw;color:#c1cbd0;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .meter b{display:block;font-size:3.85cqw;font-variant-numeric:tabular-nums;white-space:nowrap}
      .stage{position:absolute;top:53.5%;left:10%;right:10%;display:flex;align-items:center;justify-content:center;z-index:3;gap:1.2cqw;}
      .stage button{max-width:100%;background:#0d161cdb;border-radius:99px;color:#dfedea;font-weight:600;font-size:3cqw;padding:1.4cqw 2.7cqw;border:1px solid #ffffff24;text-align:center;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;}
      .stage button.live{border-color:#52d7a27a;color:#8ef0c8}
      .costs{position:absolute;left:14%;right:14%;bottom:11.2%;z-index:4;border:1px solid #b0bec54a;border-radius:2.8cqw;padding:1.7cqw;background:rgba(13,19,24,.70);backdrop-filter:blur(4px);box-shadow:0 5px 16px #0005;color:#e8f1f5}
      .cost-status{text-align:center;font-size:2.6cqw;line-height:1.15;margin:0 0 1.3cqw;color:#b1bdc5;display:flex;align-items:center;justify-content:center;gap:1cqw}
      .cost-status::before{content:'';width:1.5cqw;height:1.5cqw;border-radius:50%;background:#87949a}
      .cost-status.active{color:#68dfb3}.cost-status.active::before{background:#68dfb3;box-shadow:0 0 8px #68dfb3}
      .tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.1cqw}
      .tile{display:flex;align-items:center;gap:1.3cqw;min-width:0;padding:1.45cqw 1.2cqw;background:#d7e6ea13;border:1px solid #ffffff0f;border-radius:1.7cqw}
      .tile ha-icon{color:#ffc15a;--mdc-icon-size:4.2cqw;flex-shrink:0}
      .tile b{display:block;font-size:3.45cqw;line-height:1.15;white-space:nowrap;font-variant-numeric:tabular-nums}
      .tile.accent b{color:#ffc15a}
      .line{display:flex;gap:1cqw;align-items:center;justify-content:space-between;width:100%;font-size:2.65cqw;padding:.95cqw .65cqw .3cqw;line-height:1.25;color:#c7d0d5;min-width:0}
      .line b{margin-left:auto;font-size:inherit;color:#f5fafc;white-space:nowrap;font-variant-numeric:tabular-nums}
      .line ha-icon{--mdc-icon-size:3.6cqw;color:#ffc15a;flex-shrink:0}
      .off+.stage{opacity:.5}
      </style>
      <ha-card><div class="machine" aria-label="${esc(t.printer)}">
        <img class="art" src="${esc(c.image||ART)}" alt="" draggable="false">
        <div class="name">${esc(c.name||t.untitled)}</div>
        <div class="screen" id="screen">
          <strong data-val="progress">—</strong>
          <small>${t.remaining}: <span data-val="remaining">—</span></small>
          <small class="end">${t.end}: <span data-val="end_time">—</span></small>
          <div class="progress"><span id="bar"></span></div>
        </div>
        ${button('light','mdi:lightbulb-outline',t.light,'light')}
        ${button('power_switch','mdi:power',t.switch,'power')}
        <div class="meters">${meter('nozzle','mdi:printer-3d-nozzle-heat',t.nozzle)}${meter('nozzle2','mdi:printer-3d-nozzle-heat',t.nozzle2)}${meter('bed','mdi:heating-coil',t.bed)}${meter('chamber','mdi:thermometer',t.chamber)}${meter('fan','mdi:fan',t.fan)}</div>
        <div class="stage">${e.status?`<button data-info="status" type="button" data-val="status">—</button>`:''}</div>
        ${showCosts?`<div class="costs"><div class="cost-status" id="cost-status">${t.waiting}</div><div class="tiles">${tile('power','mdi:lightning-bolt',t.power)}${tile('current_cost','mdi:cash',t.cost,'accent')}${tile('current_energy','mdi:chart-line',t.energy)}${tile('last_cost','mdi:wallet-outline',t.last)}</div>${bottom('last_energy',t.lastEnergy)}${bottom('price',t.price)}</div>`:''}
      </div></ha-card>`;
    this.shadowRoot.querySelectorAll('[data-toggle]').forEach(b=>b.addEventListener('click',()=>this._toggle(b.dataset.toggle)));
    this.shadowRoot.querySelectorAll('[data-info]').forEach(b=>{
      let timer=null, wasLong=false;
      const clear=()=>{clearTimeout(timer);timer=null;};
      b.addEventListener('pointerdown',()=>{wasLong=false;clear();timer=setTimeout(()=>{wasLong=true;this._more(b.dataset.info);},550);});
      ['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,clear));
      b.addEventListener('click',()=>{if(!wasLong)this._more(b.dataset.info);wasLong=false;});
      b.addEventListener('contextmenu',ev=>ev.preventDefault());
    });
    this._renderedLang=this._lang; this._ready=true;
  }
  _update(){
    if(!this._ready||!this.config)return;
    const t=STRINGS[this._lang], lang=this._lang;
    const set=(key,v)=>{for(const n of this.shadowRoot.querySelectorAll('[data-val="'+key+'"]'))n.textContent=v;};
    const temp=(k)=>{const s=this._state(k),v=numeric(s);return v===null?'—':nfmt(v,0,lang)+(s.attributes?.unit_of_measurement==='°F'?'°F':'°C');};
    const val=(k,d,u)=>{const v=numeric(this._state(k));return v===null?'—':nfmt(v,d,lang)+' '+u;};
    const currency=this.config.currency==='PLN'?(lang==='pl'?'zł':'PLN'):String(this.config.currency||'PLN');
    const p=numeric(this._state('progress')); const pct=p===null?null:Math.min(100,Math.max(0,p));
    set('progress',pct===null?'—':nfmt(pct,0,lang)+'%'); this.shadowRoot.getElementById('bar').style.width=(pct??0)+'%';
    set('remaining',duration(this._state('remaining'),lang));set('end_time',endTime(this._state('end_time'),lang));
    ['nozzle','nozzle2','bed','chamber'].forEach(k=>set(k,temp(k)));set('fan',val('fan',0,'%'));
    const status=this._state('status');set('status',labelStatus(status,lang,t.unknown));
    const stage=this.shadowRoot.querySelector('.stage button');if(stage){stage.classList.toggle('live',['printing','running'].includes(status?.state));stage.title=stage.textContent;}
    for(const [k,d,u] of [['power',0,this._state('power')?.attributes?.unit_of_measurement||'W'],['current_cost',2,currency],['current_energy',3,'kWh'],['last_cost',2,currency],['last_energy',3,'kWh'],['price',2,currency+'/kWh']])set(k,val(k,d,u));
    for(const k of ['light','power_switch']){const el=this.shadowRoot.querySelector('[data-toggle="'+k+'"]');if(el){const s=this._state(k);el.classList.toggle('on',s?.state==='on');el.disabled=invalid(s?.state)||!['on','off'].includes(s?.state);el.setAttribute('aria-pressed',String(s?.state==='on'));}}
    this.shadowRoot.getElementById('screen').classList.toggle('off',!!this._id('power_switch')&&this._state('power_switch')?.state==='off');
    const costStatus=this.shadowRoot.getElementById('cost-status');if(costStatus){const s=this._state('measurement');const active=s?.state==='on';costStatus.textContent=active?t.active:s?.state==='off'?t.waiting:this._id('measurement')?t.unknown:t.price;costStatus.classList.toggle('active',active);}
  }
}
if(!customElements.get('x2d-enhanced-card'))customElements.define('x2d-enhanced-card',X2DEnhancedCard);
window.customCards=window.customCards||[];
if(!window.customCards.some(c=>c.type==='x2d-enhanced-card'))window.customCards.push({type:'x2d-enhanced-card',name:'X2D Enhanced Dashboard',description:'Original printer visualization with optional live cost panel',preview:false});
