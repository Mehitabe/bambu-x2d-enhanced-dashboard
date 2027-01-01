/* X2D Enhanced Dashboard — independent Home Assistant visualization.
 * SPDX-License-Identifier: MIT
 */
const VERSION = '1.0.0';
const ART = new URL('./assets/printer.webp?v=1.0.0', import.meta.url).href;
const STRINGS = {
  en: {remaining:'Remaining',end:'Finish', power:'Power draw',cost:'Current cost',energy:'Print energy',last:'Last print',lastEnergy:'Last energy',price:'Energy price',active:'Measuring print',waiting:'Waiting for print',currencyMismatch:'Check currency units',unknown:'Unavailable',bed:'Bed',nozzle:'Nozzle',chamber:'Chamber',light:'Chamber light',switch:'Printer power',confirm:'Turn off power to the printer? This may interrupt an active print.',printer:'3D printer',fan:'Fan',status:'Status',edit:'Edit energy price',nozzle2:'Second nozzle',untitled:'X2D',model:'Model preview',job:'Print job',fan_part:'Part fan',fan_left:'Left fan',fan_right:'Right fan',fan_exhaust:'Exhaust fan',fan_hotend:'Hotend fan',door:'Enclosure door'},
  pl: {remaining:'Pozostało',end:'Koniec',power:'Aktualna moc',cost:'Bieżący koszt',energy:'Energia wydruku',last:'Ostatni wydruk',lastEnergy:'Ostatnie zużycie',price:'Cena energii',active:'Pomiar w trakcie',waiting:'Oczekiwanie na wydruk',currencyMismatch:'Sprawdź waluty encji',unknown:'Niedostępne',bed:'Stół',nozzle:'Dysza',chamber:'Komora',light:'Oświetlenie komory',switch:'Zasilanie drukarki',confirm:'Wyłączyć zasilanie drukarki? Może to przerwać trwający wydruk.',printer:'Drukarka 3D',fan:'Wentylator',status:'Status',edit:'Edytuj cenę energii',nozzle2:'Druga dysza',untitled:'X2D',model:'Podgląd modelu',job:'Zadanie',fan_part:'Nawiew',fan_left:'Lewy went.',fan_right:'Prawy went.',fan_exhaust:'Wyciąg',fan_hotend:'Hotend',door:'Drzwi obudowy'}
};
const STATUS_PL={idle:'Bezczynna',printing:'Drukowanie',running:'Drukowanie',prepare:'Przygotowanie',finish:'Zakończono',finished:'Zakończono',failed:'Błąd',pause:'Pauza',paused_user:'Pauza',offline:'Offline',heatbed_preheating:'Nagrzewanie stołu',heating_hotend:'Nagrzewanie dyszy',heating_chamber:'Nagrzewanie komory',waiting_for_heatbed_temperature:'Nagrzewanie stołu',auto_bed_leveling:'Poziomowanie stołu',changing_filament:'Zmiana filamentu',filament_loading:'Ładowanie filamentu',filament_unloading:'Wyładowanie filamentu',homing_toolhead:'Bazowanie głowicy',calibrating_extrusion:'Kalibracja ekstruzji',cleaning_nozzle_tip:'Czyszczenie dyszy',print_calibration_lines:'Linie kalibracyjne',cooling_chamber:'Chłodzenie komory'};
const invalid = v => v == null || ['unknown','unavailable','none',''].includes(String(v).toLowerCase());
const numeric = s => invalid(s?.state) || !Number.isFinite(Number(s.state)) ? null : Number(s.state);
const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nfmt=(v, d, lang)=>v==null?'—':v.toLocaleString(lang==='pl'?'pl-PL':'en-US',{minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:false});
// Currency labels are metadata only: no exchange-rate conversion is performed.
const CURRENCY_ALIASES={'zł':'PLN','€':'EUR','£':'GBP','₹':'INR','₩':'KRW','₽':'RUB','₺':'TRY','₴':'UAH','₱':'PHP','₪':'ILS','₫':'VND','฿':'THB','₦':'NGN','₡':'CRC','₲':'PYG','R$':'BRL','US$':'USD','CA$':'CAD','C$':'CAD','A$':'AUD','AU$':'AUD','NZ$':'NZD','HK$':'HKD','S$':'SGD','NT$':'TWD','MX$':'MXN'};
const DOLLAR_CODES=new Set(['USD','CAD','AUD','NZD','HKD','SGD','TWD','MXN','ARS','CLP','COP','BMD','BND','BSD','BBD','BZD','FJD','GYD','JMD','KYD','LRD','NAD','SBD','SRD','TTD','XCD','ZWL']);
const CURRENCY_CODES=typeof Intl.supportedValuesOf==='function'?new Set(Intl.supportedValuesOf('currency')):null;
function currencyUnit(raw, rate=false) {
  if(typeof raw!=='string'||!raw.trim())return null;
  let unit=raw.trim();
  if(rate){
    const match=unit.match(/^(.*?)\s*(?:\/|\bper\s+)\s*kwh$/i);
    if(match)unit=match[1].trim();
  }
  if(Object.prototype.hasOwnProperty.call(CURRENCY_ALIASES,unit))return {code:CURRENCY_ALIASES[unit],label:unit};
  if(unit==='$'||unit==='¥')return {code:null,label:unit};
  const code=unit.toUpperCase();
  if(/^[A-Z]{3}$/.test(code)&&(!CURRENCY_CODES||CURRENCY_CODES.has(code)))return {code,label:code};
  return null;
}
function matchesCurrency(a,b) {
  if(!a||!b)return true;
  if(a.code&&b.code)return a.code===b.code;
  const ambiguous=a.code?b:a, other=a.code?a:b;
  if(!other.code)return ambiguous.label===other.label;
  return ambiguous.label==='$'?DOLLAR_CODES.has(other.code):ambiguous.label==='¥'?['CNY','JPY'].includes(other.code):ambiguous.label===other.label;
}
function currencySettings(config,hass,getState,lang) {
  const keys=['price','current_cost','last_cost'];
  const rawUnits=Object.fromEntries(keys.map(k=>[k,getState(k)?.attributes?.unit_of_measurement]));
  const units=Object.fromEntries(keys.map(k=>[k,currencyUnit(rawUnits[k],k==='price')]));
  const home=currencyUnit(hass?.config?.currency);
  const manual=typeof config.currency==='string'?config.currency.trim():'';
  const explicit=manual&&manual.toLowerCase()!=='auto';
  let chosen=explicit?currencyUnit(manual)||{code:null,label:manual}:units.price||units.current_cost||units.last_cost||home;
  // Resolve an ambiguous dollar/yen symbol using a matching known code. Do not guess USD.
  if(chosen&&!chosen.code){
    const known=[units.price,units.current_cost,units.last_cost,home].find(v=>v?.code&&matchesCurrency(chosen,v));
    if(known)chosen={...known,label:chosen.label};
  }
  const code=chosen?.code;
  const locale=config.language==='pl'?'pl-PL':config.language==='en'?'en-US':hass?.locale?.language||hass?.language||(lang==='pl'?'pl-PL':'en-US');
  let digits=2,label=chosen?.label||'';
  if(code){
    try{
      const money=new Intl.NumberFormat(locale,{style:'currency',currency:code});
      digits=money.resolvedOptions().maximumFractionDigits;
      if(config.currency_display==='symbol')label=money.formatToParts(0).find(p=>p.type==='currency')?.value||code;
      else if(explicit&&manual!==code&&currencyUnit(manual)?.label!==code)label=manual;
      else label=code==='PLN'&&lang==='pl'?'zł':code;
    }catch{label=code;}
  }
  // An explicitly different currency on an entity must not be relabelled as the selected one.
  const conflicts=new Set(keys.filter(k=>{
    if(units[k])return !matchesCurrency(chosen,units[k]);
    const raw=rawUnits[k];
    if(typeof raw!=='string'||!raw.trim())return false;
    if(explicit&&(k==='price'?raw.trim().replace(/\s*\/\s*kwh$/i,'').trim():raw.trim())===manual)return false;
    return true;
  }));
  if(conflicts.has('price'))conflicts.add('current_cost');
  function format(v,key){
    if(v===null||conflicts.has(key))return '—';
    const rate=key==='price', min=rate?Math.max(2,digits):digits, max=rate?Math.max(3,digits):digits;
    let number;
    try{number=new Intl.NumberFormat(locale,{minimumFractionDigits:min,maximumFractionDigits:max,useGrouping:false}).format(v);}
    catch{number=nfmt(v,min,lang);}
    return number+(label?' '+label:'')+(rate?'/kWh':'');
  }
  return {format,conflicts};
}
const FAN_KEYS=['fan','fan_part','fan_left','fan_right','fan_exhaust','fan_hotend'];
function fanValue(s) {
  if(invalid(s?.state)) return null;
  if(s.state==='off') return 0;
  if(s.state==='on') {
    const pct=s.attributes?.percentage;
    return invalid(pct)||!Number.isFinite(Number(pct)) ? null : Number(pct);
  }
  return numeric(s);
}
function modelPicture(s) {
  if(invalid(s?.state)||typeof s.attributes?.entity_picture!=='string') return '';
  try {
    const url=new URL(s.attributes.entity_picture,window.location.href);
    if(url.origin!==window.location.origin||!['http:','https:'].includes(url.protocol)) return '';
    // HA supplies a signed entity_picture URL. Refresh when the image entity changes.
    url.searchParams.set('_x2d',s.state);
    return url.pathname+url.search;
  } catch { return ''; }
}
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
    this.config={language:'auto',currency:'auto',show_costs:true,...config};
    this._ready=false; this._render(); this._update();
  }
  get hass(){return this._hass;}
  set hass(v){this._hass=v; if(this.config){if(!this._ready||this._renderedLang!==this._lang)this._render();this._update();}}
  static get version(){return VERSION;}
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
    const partFan=e.fan_part?'fan_part':'fan';
    const button=(key,icon,label,cls='')=>e[key]?`<button class="control ${cls}" data-toggle="${key}" aria-label="${esc(label)}" title="${esc(label)}" type="button"><ha-icon icon="${icon}"></ha-icon></button>`:'';
    const meter=(key,icon,label,cls='')=>e[key]?`<button data-info="${key}" class="meter ${cls}" type="button" aria-label="${esc(label)}" title="${esc(label)}"><ha-icon icon="${icon}"></ha-icon><span><small>${esc(label)}</small><b data-val="${key}">—</b></span></button>`:'';
    const tile=(key,icon,label,cls='')=>e[key]?`<button type="button" class="tile ${cls}" data-info="${key}"><ha-icon icon="${icon}"></ha-icon><span><small>${esc(label)}</small><b data-val="${key}">—</b></span></button>`:'';
    const bottom=(key,label)=>e[key]?`<button class="line" data-info="${key}" type="button"><span>${esc(label)}</span><b data-val="${key}">—</b>${key==='price'?'<ha-icon icon="mdi:pencil-outline"></ha-icon>':''}</button>`:'';
    this.shadowRoot.innerHTML=`
      <style>
      :host{display:block;color:var(--primary-text-color,#fff);font-family:Roboto,Arial,sans-serif}
      ha-card{background:var(--ha-card-background,var(--card-background-color,#1b1b1b));padding:0;overflow:hidden;border-radius:var(--ha-card-border-radius,14px)}
      *{box-sizing:border-box}
      .machine{position:relative;container-type:inline-size;isolation:isolate;width:100%;aspect-ratio:1164/1554;overflow:hidden;background:radial-gradient(ellipse at 50% 45%,#353b40 0%,#20262b 55%,#11161b 100%)}
      .art{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none;z-index:0}
      /* Tinted chamber glass; preserve the frame and handle, and keep all live overlays above the tint. */
      .chamber-shade{position:absolute;inset:0;pointer-events:none;z-index:1;background:rgba(4,7,9,.36);clip-path:polygon(11% 21%,88.9% 21%,88.9% 50.85%,82.4% 50.85%,81.15% 51.2%,80.8% 52%,80.8% 52.95%,81.2% 53.75%,82.4% 54.1%,88.9% 54.1%,88.9% 90.35%,11% 90.35%)}
      .name {position:absolute;left:50%;bottom:4.7%;transform:translateX(-50%);max-width:70%;font-size:clamp(9px,2.3cqw,17px);color:#263137;letter-spacing:1.2px;font-weight:600;z-index:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .screen{position:absolute;left:13%;top:2.6%;width:30.8%;height:14.5%;background:linear-gradient(145deg,#172329,#090e12);border:1px solid #6f7a7d;border-radius:1.9cqw;padding:1.5cqw;box-shadow:inset 0 0 12px #000b,0 2px 6px #0008;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:.45cqw;z-index:3;font-variant-numeric:tabular-nums}
      .screen strong{color:#f4fffc;font-size:5.7cqw;line-height:1;font-weight:650}
      .screen small{max-width:100%;font-size:2.5cqw;color:#e6edf0;white-space:normal;overflow-wrap:anywhere;text-align:center;line-height:1.15;flex-shrink:0}
      .screen .remaining{font-size:2.25cqw}
      .screen .end{color:#bdc9cd}
      .progress{height:1.1cqw;width:100%;background:#29343a;border-radius:8px;overflow:hidden;margin-top:.7cqw}
      .progress>span{display:block;height:100%;width:0;background:#56dcaa;border-radius:8px;transition:width .35s ease}
      .screen.off>*{visibility:hidden}
      button{color:inherit;font:inherit;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;border:0;text-align:left;background:none}
      button:focus-visible{outline:2px solid #62e2bd;outline-offset:2px;}button:disabled{opacity:.5;cursor:default}
      .control{position:absolute;z-index:5;width:8.4cqw;height:8.4cqw;border-radius:50%;display:grid;place-items:center;color:#8f9b9f;padding:0;background:transparent;transform:scale(1.15)}
      .control ha-icon{--mdc-icon-size:4.7cqw;display:block;filter:drop-shadow(0 1px 2px #0009)}
      .control.on{background:radial-gradient(ellipse,#ffb12d47 0%,#ffb12d17 38%,transparent 73%);color:#ffc149}.control.on ha-icon{filter:drop-shadow(0 0 4px #ffb13a99)}
      .light{left:54.5%;top:3.4%}.power{left:85%;top:3.4%}
      .meters{position:absolute;inset:0;pointer-events:none;z-index:3}
      .meter{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.45cqw;min-width:0;padding:1.6cqw 1cqw;border:0;border-radius:50%;background:transparent;color:#f5f8fa;pointer-events:auto;text-align:center;text-shadow:0 1px 3px #000c;box-shadow:none}
      .meter small{display:none}
      .meter span,.tile span{min-width:0;display:block}
      .meter b{display:block;font-size:3.65cqw;line-height:1.12;font-weight:650;font-variant-numeric:tabular-nums;white-space:nowrap}
      .meter:not(.fan-meter) ha-icon{display:none}
      .meter:not(.fan-meter) b{font-size:4.2cqw}
      .meter.warm{background:radial-gradient(ellipse,#ff964445 0%,#ff9b3b20 34%,transparent 72%)}
      .meter.warm b{text-shadow:0 0 10.35px #ffb0648c,0 1px 3px #000c}
      .meter.fan-meter ha-icon{--mdc-icon-size:5.06cqw;color:#e9f4ff;filter:drop-shadow(0 1px 2px #000a)}
      .meter.fan-meter.spinning{background:radial-gradient(ellipse,#4168d936 0%,#4168d918 38%,transparent 73%)}
      .meter.fan-meter.spinning ha-icon{animation:fan-spin 1.4s linear infinite;filter:drop-shadow(0 0 5px #719aff7a)}
      @keyframes fan-spin{to{transform:rotate(360deg)}}
      @media(prefers-reduced-motion:reduce){.meter.fan-meter.spinning ha-icon{animation:none}}
      .nozzles{position:absolute;left:25%;right:25%;top:30.3%;display:flex;justify-content:center;gap:1cqw}
      .nozzles .meter{max-width:49%;min-width:16cqw}
      .meter.bed{position:absolute;left:50%;top:53.4%;transform:translateX(-50%);z-index:4;min-width:16cqw}
      .meter.chamber,.meter.fan-meter{position:absolute;width:14.5%}
      .meter.chamber{right:12.3%;top:32.7%}
      .fan-meter.part{right:12.3%;top:22.3%}
      .fan-meter.left{left:10%;top:53.1%}
      .fan-meter.right{right:12.3%;top:53.1%}
      .fan-meter.exhaust{right:12.3%;top:40%}
      .fan-meter.hotend{left:10%;top:23.1%}
      .door-status{position:absolute;right:13.1%;top:47.8%;z-index:4;display:grid;place-items:center;width:8cqw;height:6.4cqw;padding:0;color:#e9f1f5;pointer-events:auto}
      .door-status ha-icon{--mdc-icon-size:4.37cqw;filter:drop-shadow(0 1px 2px #000c)}
      .door-status.open{color:#ffb454}
      .door-status.unavailable{opacity:.45}
      .model-preview{position:absolute;z-index:2;left:28%;width:44%;top:37%;height:28.2%;padding:0;display:flex;justify-content:center;align-items:center}
      .model-preview[hidden]{display:none}
      .model-preview img{max-width:100%;max-height:100%;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 3px 4px #0007)}
      .lower{position:absolute;left:15%;right:15%;bottom:9.55%;z-index:4;display:flex;flex-direction:column;gap:1cqw}
      .lower.no-costs{bottom:22%}
      .stage{display:flex;align-items:center;justify-content:center;gap:1cqw;min-width:0}
      .stage button{max-width:100%;background:#181c21b8;border-radius:1.7cqw;color:#e9eef1;font-weight:650;font-size:3.1cqw;padding:1cqw 2.2cqw;border:1px solid #ffffff12;text-align:center;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;text-shadow:0 1px 2px #0008}
      .stage button.live{color:#f3fff9;border-color:#94d0b32e}
      .job{font-size:2.2cqw;text-align:center;color:#e5e9ec;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.1;padding:.2cqw 0;text-shadow:0 1px 3px #000}
      .job[hidden]{display:none}
      .costs{border:1px solid #b0bec54a;border-radius:2.4cqw;padding:1.15cqw;background:rgba(15,18,21,.66);backdrop-filter:blur(4px);box-shadow:0 5px 16px #0005;color:#e8f1f5}
      .cost-status{text-align:center;font-size:2.25cqw;line-height:1.1;margin:0 0 .75cqw;color:#b1bdc5;display:flex;align-items:center;justify-content:center;gap:.75cqw}
      .cost-status::before{content:'';width:1.2cqw;height:1.2cqw;border-radius:50%;background:#87949a}
      .cost-status.currency-warning{color:#ffc15a}.cost-status.currency-warning::before{background:#ffc15a}.cost-status.active{color:#68dfb3}.cost-status.active::before{background:#68dfb3;box-shadow:0 0 8px #68dfb3}
      .tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.75cqw}
      .tile{display:flex;align-items:center;gap:1cqw;min-width:0;padding:.75cqw 1cqw;background:#c8cbd018;border:1px solid #ffffff0f;border-radius:1.35cqw}
      .tile span{flex:1;text-align:center}
      .tile small{display:block;font-size:2.1cqw;color:#c1cbd0;line-height:1.15;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .tile ha-icon{color:#ffc15a;--mdc-icon-size:4.2cqw;flex-shrink:0}
      .tile b{display:block;font-size:3.15cqw;line-height:1.15;white-space:nowrap;font-variant-numeric:tabular-nums}
      .tile.accent b{color:#ffc15a}
      .line{display:flex;gap:1cqw;align-items:center;justify-content:space-between;width:100%;font-size:2.25cqw;padding:.55cqw .65cqw .22cqw;line-height:1.25;color:#c7d0d5;min-width:0}
      .line b{margin-left:auto;font-size:inherit;color:#f5fafc;white-space:nowrap;font-variant-numeric:tabular-nums}
      .line ha-icon{--mdc-icon-size:3.6cqw;color:#ffc15a;flex-shrink:0}

      </style>
      <ha-card><div class="machine" data-x2d-version="${VERSION}" aria-label="${esc(c.name||t.printer)}">
        <img class="art" src="${esc(c.image||ART)}" alt="" draggable="false">
        ${!c.image?'<div class="chamber-shade" aria-hidden="true"></div>':''}
        ${c.show_name===true?`<div class="name">${esc(c.name||t.untitled)}</div>`:''}
        <div class="screen" id="screen">
          <strong data-val="progress">—</strong>
          <small class="remaining">${t.remaining}: <span data-val="remaining">—</span></small>
          <small class="end">${t.end}: <span data-val="end_time">—</span></small>
          <div class="progress"><span id="bar"></span></div>
        </div>
        ${button('light','mdi:lightbulb-outline',t.light,'light')}
        ${button('power_switch','mdi:power',t.switch,'power')}
        ${e.model?`<button class="model-preview" id="model" data-info="model" type="button" aria-label="${esc(t.model)}" hidden><img id="model-img" alt="${esc(t.model)}"></button>`:''}
        <div class="meters">
          <div class="nozzles">${meter('nozzle','mdi:printer-3d-nozzle-heat',t.nozzle)}${meter('nozzle2','mdi:printer-3d-nozzle-heat',t.nozzle2)}</div>
          ${meter('bed','mdi:heating-coil',t.bed,'bed')}${meter('chamber','mdi:thermometer',t.chamber,'chamber')}
          ${meter(partFan,'mdi:fan',t.fan_part,'fan-meter part')}
          ${meter('fan_left','mdi:fan',t.fan_left,'fan-meter left')}${meter('fan_right','mdi:fan',t.fan_right,'fan-meter right')}
          ${meter('fan_exhaust','mdi:fan',t.fan_exhaust,'fan-meter exhaust')}${meter('fan_hotend','mdi:fan',t.fan_hotend,'fan-meter hotend')}
          ${e.door?`<button class="door-status" id="door" type="button" data-info="door" aria-label="${esc(t.door)}" title="${esc(t.door)}"><ha-icon id="door-icon" icon="mdi:door-closed"></ha-icon></button>`:''}
        </div>
        <div class="lower ${showCosts?'':'no-costs'}">
          <div class="stage">${e.status?`<button data-info="status" type="button" data-val="status">—</button>`:''}</div>
          ${e.job_name&&c.show_job_name===true?`<button class="job" id="job" data-info="job_name" type="button" hidden></button>`:''}
          ${showCosts?`<div class="costs"><div class="cost-status" id="cost-status">${t.waiting}</div><div class="tiles">${tile('power','mdi:lightning-bolt',t.power)}${tile('current_cost','mdi:cash',t.cost,'accent')}${tile('current_energy','mdi:chart-line',t.energy)}${tile('last_cost','mdi:wallet-outline',t.last)}</div>${bottom('last_energy',t.lastEnergy)}${bottom('price',t.price)}</div>`:''}
        </div>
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
    const model=this.shadowRoot.getElementById('model');const modelImg=this.shadowRoot.getElementById('model-img');
    if(model&&modelImg){modelImg.addEventListener('error',()=>{model.hidden=true;});modelImg.addEventListener('load',()=>{if(modelImg.getAttribute('src')===this._modelSrc&&this._modelSrc)model.hidden=false;});}
    this._modelSrc=null;
    this._renderedLang=this._lang; this._ready=true;
  }
  _update(){
    if(!this._ready||!this.config)return;
    const t=STRINGS[this._lang], lang=this._lang;
    const set=(key,v)=>{for(const n of this.shadowRoot.querySelectorAll('[data-val="'+key+'"]'))n.textContent=v;};
    const temp=(k)=>{const s=this._state(k),v=numeric(s);return v===null?'—':nfmt(v,0,lang)+(s.attributes?.unit_of_measurement==='°F'?'°F':'°C');};
    const val=(k,d,u)=>{const v=numeric(this._state(k));return v===null?'—':nfmt(v,d,lang)+' '+u;};
    const money=currencySettings(this.config,this._hass,k=>this._state(k),lang);
    const p=numeric(this._state('progress')); const pct=p===null?null:Math.min(100,Math.max(0,p));
    set('progress',pct===null?'—':nfmt(pct,0,lang)+'%'); this.shadowRoot.getElementById('bar').style.width=(pct??0)+'%';
    set('remaining',duration(this._state('remaining'),lang));set('end_time',endTime(this._state('end_time'),lang));
    for(const k of ['nozzle','nozzle2','bed','chamber']){
      set(k,temp(k));
      const state=this._state(k),v=numeric(state),celsius=state?.attributes?.unit_of_measurement==='°F'?(v-32)*5/9:v;
      const el=this.shadowRoot.querySelector('[data-info="'+k+'"]');if(el)el.classList.toggle('warm',v!==null&&celsius>=(k==='chamber'?30:k==='bed'?35:45));
    }
    for(const k of FAN_KEYS){
      const speed=fanValue(this._state(k));set(k,speed===null?'—':nfmt(speed,0,lang)+'%');
      const el=this.shadowRoot.querySelector('[data-info="'+k+'"]');if(el)el.classList.toggle('spinning',speed!==null&&speed>0);
    }
    const off=!!this._id('power_switch')&&this._state('power_switch')?.state==='off';
    const model=this.shadowRoot.getElementById('model'),modelImg=this.shadowRoot.getElementById('model-img');
    if(model&&modelImg){
      const pic=off?'':modelPicture(this._state('model'));
      if(pic!==this._modelSrc){
        this._modelSrc=pic;model.hidden=true;
        if(pic)modelImg.setAttribute('src',pic);else modelImg.removeAttribute('src');
      }
    }
    const door=this.shadowRoot.getElementById('door'),doorIcon=this.shadowRoot.getElementById('door-icon');
    if(door&&doorIcon){
      const state=this._state('door')?.state;
      doorIcon.setAttribute('icon',state==='on'?'mdi:door-open':'mdi:door-closed');
      door.classList.toggle('open',state==='on');
      door.classList.toggle('unavailable',!['on','off'].includes(state));
    }
    const jobName=this._state('job_name')?.state;
    if(model)model.title=invalid(jobName)?t.model:jobName;
    const job=this.shadowRoot.getElementById('job');
    if(job){const name=this._state('job_name')?.state;job.hidden=off||invalid(name);if(!job.hidden){job.textContent=name;job.title=name;}}

    const status=this._state('status');set('status',labelStatus(status,lang,t.unknown));
    const stage=this.shadowRoot.querySelector('.stage button');if(stage){stage.classList.toggle('live',['printing','running'].includes(status?.state));stage.title=stage.textContent;}
    for(const [k,d,u] of [['power',0,this._state('power')?.attributes?.unit_of_measurement||'W'],['current_energy',3,'kWh'],['last_energy',3,'kWh']])set(k,val(k,d,u));
    for(const k of ['current_cost','last_cost','price']){
      const value=money.format(numeric(this._state(k)),k);
      for(const n of this.shadowRoot.querySelectorAll('[data-val="'+k+'"]')){
        n.textContent=value;
        // Keep long international currency codes and larger denominations in the compact panel.
        n.style.fontSize=k==='price'||value.length<=11?'':Math.max(1.85,3.15*11/value.length)+'cqw';
        n.title=money.conflicts.has(k)?t.currencyMismatch:value;
      }
    }
    for(const k of ['light','power_switch']){const el=this.shadowRoot.querySelector('[data-toggle="'+k+'"]');if(el){const s=this._state(k);el.classList.toggle('on',s?.state==='on');el.disabled=invalid(s?.state)||!['on','off'].includes(s?.state);el.setAttribute('aria-pressed',String(s?.state==='on'));}}
    this.shadowRoot.getElementById('screen').classList.toggle('off',!!this._id('power_switch')&&this._state('power_switch')?.state==='off');
    const costStatus=this.shadowRoot.getElementById('cost-status');if(costStatus){const s=this._state('measurement');const active=s?.state==='on';costStatus.textContent=money.conflicts.size?t.currencyMismatch:active?t.active:s?.state==='off'?t.waiting:this._id('measurement')?t.unknown:t.price;costStatus.classList.toggle('active',active&&!money.conflicts.size);costStatus.classList.toggle('currency-warning',money.conflicts.size>0);}
  }
}
if(!customElements.get('x2d-enhanced-card')){customElements.define('x2d-enhanced-card',X2DEnhancedCard);console.info('X2D Enhanced Dashboard '+VERSION);}
window.customCards=window.customCards||[];
if(!window.customCards.some(c=>c.type==='x2d-enhanced-card'))window.customCards.push({type:'x2d-enhanced-card',name:'X2D Enhanced Dashboard',description:'Original printer visualization with optional live cost panel',preview:false});
