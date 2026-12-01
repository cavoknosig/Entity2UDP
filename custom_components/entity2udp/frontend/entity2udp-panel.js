/* Entity2UDP management panel: native Home Assistant authenticated WebSocket API. */
const css = `
:host{display:block;color:var(--primary-text-color);font:14px system-ui,sans-serif}*{box-sizing:border-box}
main{max-width:1250px;margin:auto;padding:22px}header,.toolbar,.line{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.title{display:flex;align-items:center;gap:10px}.title img,.destination-icon{display:block;flex:none}
header{justify-content:space-between;margin-bottom:20px}h1{font-size:27px;margin:0}h2{font-size:19px;margin:0 0 12px}
small,.muted{color:var(--secondary-text-color)}.layout{display:grid;grid-template-columns:260px 1fr;gap:20px}
.panel{background:var(--card-background-color,#fff);border:1px solid var(--divider-color,#ddd);border-radius:14px;padding:18px;min-width:0}
button{border:1px solid var(--divider-color,#ccc);border-radius:9px;padding:9px 13px;background:var(--secondary-background-color,#f4f5f7);color:inherit;cursor:pointer}
button.primary{background:var(--primary-color,#03a9f4);color:white;border:0}button.danger{color:var(--error-color,#c62828)}button:disabled{opacity:.5;cursor:default}
button.active{border-color:var(--primary-color);font-weight:700}.dest{display:block;width:100%;text-align:left;margin:6px 0}
input,select,textarea{background:var(--card-background-color,#fff);color:inherit;border:1px solid var(--divider-color,#bbb);border-radius:7px;padding:9px;min-width:0;width:100%;font:inherit}
label{display:block;font-size:12px;color:var(--secondary-text-color);margin:0 0 5px}.fields{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:14px}
.field-error{display:block;color:var(--error-color,#c62828);margin-top:4px}.field-error:empty{display:none}input[aria-invalid="true"]{border-color:var(--error-color,#c62828)}
fieldset{border:1px solid var(--divider-color);border-radius:9px;margin:12px 0;padding:12px}legend{font-weight:650}table{border-collapse:collapse;width:100%;font-size:13px}th,td{border-bottom:1px solid var(--divider-color,#ddd);padding:9px;text-align:left}td:last-child{text-align:right}th{color:var(--secondary-text-color)}
.tablewrap{overflow-x:auto}.message{padding:10px;margin:12px 0;border-radius:8px;background:var(--secondary-background-color,#eee)}.error{color:var(--error-color,#c62828)}
.modalback{position:fixed;inset:0;background:#0008;display:grid;place-items:center;z-index:1000;padding:15px}.modal{width:min(880px,100%);max-height:90vh;overflow:auto;background:var(--card-background-color,#fff);border-radius:14px;padding:22px;box-shadow:0 8px 30px #0004}
.rule-layout{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);align-items:start;gap:20px}.rule-dialog-actions{margin-top:20px}
.rule-layout .fields{grid-template-columns:repeat(2,minmax(0,1fr))}
.rule-dialog{position:relative}.rule-dialog-close{position:absolute;top:12px;right:12px;font-size:18px;padding:3px 9px}.rule-preview{display:grid;gap:12px;padding-top:26px}.preview{margin:0;overflow-wrap:anywhere}.preview ul{padding-left:18px}.preview-samples{max-height:21rem;overflow:auto}.preview-samples button{padding:4px 7px;margin:2px 0}
.analog-row{grid-template-columns:repeat(3,minmax(0,1fr)) 40px!important}.mapping-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) 65px 40px;gap:6px;margin:6px 0}
.toggle{display:flex;align-items:center;gap:8px}.toggle input{width:auto}
.device-brand{display:flex;align-items:center;gap:8px}
@media(max-width:650px){.rule-layout{grid-template-columns:1fr}}
.rule-filters{display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:10px}
.rule-filters label{margin:0}.rule-state{display:flex;align-items:center;gap:8px;white-space:nowrap}
.rule-state input{width:32px;min-width:32px;height:18px;appearance:none;border-radius:12px;padding:0;cursor:pointer;position:relative;background:var(--divider-color,#ddd)}
.rule-state input:checked{background:var(--primary-color,#03a9f4)}
.rule-state input::before{content:'';position:absolute;top:2px;left:2px;background:white;border-radius:50%;width:12px;height:12px}
.rule-state input:checked::before{left:16px}.rule-state input:disabled{opacity:.5;cursor:default}
.group-row th{background:var(--secondary-background-color,#eee)}
.destination-nav{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:14px}
.destination-nav h2{margin:0 auto 0 0;overflow-wrap:anywhere}
.rules-heading{justify-content:space-between;margin-bottom:12px}.rules-heading h2{margin:0}
.rules-table{margin-top:8px}.rules-table th{white-space:nowrap}.rules-table thead th:last-child{text-align:right}.rules-table td{overflow-wrap:anywhere}
.rules-table td:first-child{min-width:160px}.rule-actions{display:flex;gap:6px;justify-content:flex-end}
.rule-name{display:block}.pagination{justify-content:flex-end;margin-top:12px}
.pagination label{display:flex;gap:8px;align-items:center;margin:0}.pagination select{width:auto}
.destination-filters{margin-bottom:20px}
.settings-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));align-items:start;gap:16px}
.settings-grid .toggle{font-size:14px;color:inherit;margin:12px 0}
.settings-grid .muted{line-height:1.5}
.activity-filters{max-width:540px;margin-bottom:12px}
.activity-table{margin-top:12px}.activity-table td:last-child{text-align:left}
.activity-table time{white-space:nowrap}.activity-table td{overflow-wrap:anywhere}
.translation-table-entry{padding:16px 0}
.translation-table-entry+.translation-table-entry{border-top:1px solid var(--divider-color,#ddd)}
.translation-table-entry .line{gap:16px}
.translation-table-usage{margin:12px 0 0 20px}
.translation-table-usage summary{cursor:pointer}
.translation-table-usage ul{margin:8px 0 0;padding-left:20px}
.translation-group{margin-top:14px;padding:0 12px 12px;border:1px solid var(--divider-color,#ddd);border-radius:9px}
.translation-group summary{padding:12px 0;cursor:pointer;font-weight:650}
textarea{min-height:115px;font-family:monospace}.tag{font-size:12px;padding:4px 8px;border-radius:8px;background:var(--secondary-background-color,#eee)}
@media(max-width:850px){.layout{grid-template-columns:1fr}.fields{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:500px){.fields{grid-template-columns:1fr}}
`;
const escapeHtml = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DEFAULT_RULE = (id) => ({key:'ha_'+id.replace(/[.\-]/g,'_'),type:'auto',translations:{},scale:1,precision:3,min_delta:0,invalid_value:'-9999'});
class Entity2UDPPanel extends HTMLElement {
  constructor(){super();this.attachShadow({mode:'open'});this.destinations=[];this.selected=null;this.draft=null;this.filter='';this.view='destinations';this.page=0;this.pageSize=25;this.sidebarVisible=null;this.activity=null;this.activityDestination='';this.activityKind='';this.systemDestination=null;this.destinationFilter='';this.ruleSort='name';this.ruleGrouping=false;this.ruleStatus='all';this.initialRoute=new URLSearchParams(window.location.search);this.message='';this.modal=null;this._hass=null;this.busy=false;}
  set hass(hass){const first=!this._hass;this._hass=hass;if(first)this.load();else this.updateStatePreview();}
  async api(type,params={}){return this._hass.callWS({type:'entity2udp/'+type,...params});}
  async load() {
    try {
      [this.destinations,this.tables]=await Promise.all([this.api('list'),this.api('translation_tables')]);
      this.tableDestinations=this.destinations;
      const route=this.initialRoute;
      const requested=this.destinations.find(item=>item.id===route?.get('destination'));
      if (route?.get('view')==='rules') {
        this.view='rules';
        this.destinationFilter=requested?.id??'';
      }
      this.initialRoute=null;
      const selected=requested||this.destinations.find(item=>item.id===this.selected)||this.destinations[0];
      if (!this.destinations.some(item=>item.id===this.destinationFilter)) this.destinationFilter='';
      this.selected=selected?.id??null;
      this.draft=selected?structuredClone(selected):null;
      this.message='';
      if (route?.get('view')==='activity') await this.openActivity();
      else if (route?.get('view')==='settings') await this.openSettings();
      else this.render();
    } catch (error) {
      this.notify('Unable to load destinations: '+error.message,true);
    }
  }
  notify(text,error=false){this.message=text;this.error=error;this.render();}
  render(){const d=this.draft;this.shadowRoot.innerHTML=`<style>${css}</style><main>
    <header><h1 class="title"><img src="/entity2udp_static/icon.png?v=2" width="48" height="48" alt="">Entity2UDP</h1><div class="toolbar"><button data-act="refresh">↻ Refresh</button>${this.view==='destinations'?'<button data-act="new">+ Add UDP destination</button>':''}</div></header>
    ${this.message?`<div class="message ${this.error?'error':''}" role="status">${escapeHtml(this.message)}</div>`:''}
    ${this.destinationNav()}
    ${this.view==='rules'?this.rulesHtml():this.view==='settings'?this.settingsHtml():this.view==='activity'?this.activityHtml():this.view==='tables'?this.tablesHtml():`<div class="layout">${this.destinationList()}
    <section>${d?`<div class="panel"><div class="line" style="justify-content:space-between"><h2>Destination settings</h2><div class="line"><span class="tag">${d.sent} sent · ${d.errors} errors</span><div class="device-brand"><img class="destination-icon" src="/entity2udp_static/icon.png?v=2" width="64" height="64" alt=""><span>Entity2UDP Device</span></div></div></div>
    <div class="fields"><div><label>Name</label><input data-setting="name" value="${escapeHtml(d.name)}"></div><div><label>Host / IP</label><input data-setting="host" value="${escapeHtml(d.host)}"></div><div><label>UDP port</label><input data-setting="port" type="number" min="1" max="65535" value="${d.port}"></div>
    <div><label title="Value sent when an entity is unavailable or its state cannot be converted.">Fallback value</label><input data-setting="invalid_value" value="${escapeHtml(d.invalid_value)}"></div><div><label>Startup sync</label><select data-setting="startup_resync"><option value="true" ${d.startup_resync?'selected':''}>Enabled</option><option value="false" ${!d.startup_resync?'selected':''}>Disabled</option></select></div></div>
    <details class="destination-filters" ${d.min_interval_seconds||d.periodic_resend_seconds?'open':''}><summary>Filtering and resends</summary>
    <fieldset><legend>Destination defaults</legend>
    <label class="toggle"><input type="checkbox" data-toggle="min_interval_seconds" ${d.min_interval_seconds?'checked':''}>Limit how often values are sent</label>
    <label>Minimum interval (seconds)<input data-setting="min_interval_seconds" type="number" min="0.01" max="86400" step="any" value="${d.min_interval_seconds||1}" ${d.min_interval_seconds?'':'disabled'}></label>
    <label class="toggle"><input type="checkbox" data-toggle="periodic_resend_seconds" ${d.periodic_resend_seconds?'checked':''}>Periodically resend all values</label>
    <label>Resend interval (seconds)<input data-setting="periodic_resend_seconds" type="number" min="5" max="86400" step="1" value="${d.periodic_resend_seconds||20}" ${d.periodic_resend_seconds?'':'disabled'}></label>
    </fieldset></details>
    <div class="toolbar"><button class="primary" data-act="save">Save changes</button><button data-act="sync">Send all now</button><button data-act="destination-rules">Manage configured entities</button><button class="danger" data-act="delete">Remove destination</button></div></div>`:'<div class="panel">Select or add a destination to begin.</div>'}</section></div>`}
    </main>${this.modal?this.modalHtml():''}`;
    this.shadowRoot.querySelectorAll('[data-select]').forEach(el=>el.addEventListener('click',()=>this.selectDestination(el.dataset.select)));
    this.shadowRoot.querySelectorAll('[data-setting]').forEach(el=>el.addEventListener('change',()=>{let v=el.value;if(el.dataset.setting==='startup_resync')v=v==='true';if(['port','min_interval_seconds','periodic_resend_seconds'].includes(el.dataset.setting))v=Number(v);this.draft[el.dataset.setting]=v;}));
    this.shadowRoot.querySelectorAll('[data-toggle]').forEach(el=>el.addEventListener('change',()=>{
      const key=el.dataset.toggle;
      const input=this.shadowRoot.querySelector(`[data-setting="${key}"]`);
      input.disabled=!el.checked;
      this.draft[key]=el.checked?Number(input.value):0;
    }));
    this.shadowRoot.querySelectorAll('[data-text-filter]').forEach(el=>el.addEventListener('input',e=>{
      const {value,selectionStart,selectionEnd}=e.target;
      const field=el.dataset.textFilter;
      this[field]=value;
      this.page=0;
      this.render();
      const filter=this.shadowRoot.querySelector(`[data-text-filter="${field}"]`);
      filter.focus();
      filter.setSelectionRange(selectionStart,selectionEnd);
    }));
    this.shadowRoot.querySelectorAll('[data-rule-filter]').forEach(el=>el.addEventListener('change',()=>{
      this[el.dataset.ruleFilter]=el.type==='checkbox'?el.checked:el.dataset.ruleFilter==='pageSize'?Number(el.value):el.value;
      this.page=0;
      this.render();
    }));
    this.shadowRoot.querySelectorAll('[data-edit]').forEach(el=>el.addEventListener('click',()=>{
      if (this.selectDestination(el.dataset.entry)) this.openRule(el.dataset.edit);
    }));
    this.shadowRoot.querySelectorAll('[data-remove]').forEach(el=>el.addEventListener('click',()=>{
      if (!this.selectDestination(el.dataset.entry)) return;
      if (confirm('Remove export rule for '+el.dataset.remove+'?')) {
        delete this.draft.entities[el.dataset.remove];
        this.render();
      }
    }));
    this.shadowRoot.querySelectorAll('[data-activity-filter]').forEach(el=>el.addEventListener('change',()=>{
      this[el.dataset.activityFilter]=el.value;
      this.render();
    }));
    this.shadowRoot.querySelector('[data-sidebar-visible]')?.addEventListener('change',event=>this.saveSidebar(event.target));
    this.shadowRoot.querySelector('[data-system-destination]')?.addEventListener('change',event=>{
      this.systemDestination=event.target.value;
      this.render();
    });
    this.shadowRoot.querySelectorAll('[data-enabled]').forEach(el=>el.addEventListener('change',()=>this.setRuleEnabled(el)));
    this.shadowRoot.querySelectorAll('[data-act]').forEach(el=>el.addEventListener('click',()=>this.action(el.dataset.act)));
    this.bindModal();
    this.bindRuleEditor();
  }
  destinationList() {
    return `<aside class="panel"><h2>Destinations</h2>${this.destinations.map(x=>`<button class="dest ${x.id===this.selected?'active':''}" data-select="${escapeHtml(x.id)}">${escapeHtml(x.name)}<br><small>${escapeHtml(x.host)}:${x.port} · ${Object.keys(x.entities).length} entities</small></button>`).join('')||'<p class="muted">No destinations yet.</p>'}</aside>`;
  }
  destinationNav() {
    const destinations=this.view==='destinations';
    return `<nav class="destination-nav" aria-label="Entity2UDP views">
      <button class="${destinations?'active':''}" aria-pressed="${destinations}" data-act="destinations">Destinations</button>
      <button class="${this.view==='rules'?'active':''}" aria-pressed="${this.view==='rules'}" data-act="rules">Configured entities</button>
      <button class="${this.view==='settings'?'active':''}" aria-pressed="${this.view==='settings'}" data-act="settings">Settings</button>
      <button class="${this.view==='tables'?'active':''}" aria-pressed="${this.view==='tables'}" data-act="tables">Translation tables</button>
      <button class="${this.view==='activity'?'active':''}" aria-pressed="${this.view==='activity'}" data-act="activity">Activity</button>
    </nav>`;
  }
  tablesHtml() {
    return `<section class="panel">
      <div class="line rules-heading"><h2>Translation tables</h2><div class="toolbar" style="margin-left:auto">
        <button class="primary" data-act="new-table">Add translation table</button>
        <button class="primary" data-act="new-analog">Add analog range table</button>
      </div></div>
      ${Object.entries(this.tables||{}).sort(([,a],[,b])=>a.name.localeCompare(b.name)).map(([id,table])=>{
        const usage=this.tableUsage(id);
        return `<div class="translation-table-entry"><div class="line"><button data-act="table-${id}">${escapeHtml(table.name)}</button>
        <small>${table.analog_ranges?table.analog_ranges.length+' analog ranges':Object.keys(table.translations).length+' key-value mappings'}</small></div>
        ${usage.length?`<details class="translation-table-usage"><summary>Used by ${usage.length} ${usage.length===1?'rule':'rules'}</summary>
          <ul>${usage.map(({destination,entityId,label})=>`<li>${escapeHtml(destination)} · ${label?`${escapeHtml(label)} · `:''}<code>${escapeHtml(entityId)}</code></li>`).join('')}</ul>
        </details>`:'<p class="muted translation-table-usage">No rules use this table.</p>'}</div>`;
      }).join('')||'<p>No translation tables yet.</p>'}
    </section>`;
  }
  tableUsage(id) {
    return (this.tableDestinations??this.destinations).flatMap(destination=>Object.entries(destination.entities)
      .filter(([,rule])=>rule.translation_table===id||rule.analog_table===id)
      .map(([entityId,rule])=>({destination:destination.name,entityId,label:rule.label})));
  }
  tableHtml({id,analog}) {
    const table=this.tables[id];
    analog=id?Boolean(table.analog_ranges):analog;
    const linked=id&&this.tableUsage(id).length>0;
    return `<div class="modalback"><div class="modal" role="dialog" aria-modal="true" aria-label="Translation table">
      <h2>${id?'Edit':'Add'} ${analog?'analog range table':'translation table'}</h2>
      <label>Table name<input id="table-name" required maxlength="100" value="${escapeHtml(table?.name)}"></label>
      ${analog?`<div id="analog-ranges">${(table?.analog_ranges||[]).map(row=>this.analogRow(row)).join('')}</div>`:
        `<div id="mapping-rows">${Object.entries(table?.translations||{}).map(([state,value])=>this.mappingRow(state,value)).join('')}</div>`}
      <div class="toolbar">${analog?'<button data-modal="add-range">Add range</button>':'<button data-modal="addmapping">Add mapping</button>'}
      <button class="primary" data-modal="save-table">Save table</button><button data-modal="cancel">Cancel</button>
      ${id?`<button class="danger" data-modal="delete-table" ${linked?'disabled':''}>Delete table</button>`:''}</div>
      ${linked?'<p class="muted">Switch linked rules to individual mappings or another table before deleting.</p>':''}
    </div></div>`;
  }
  rulesHtml() {
    const query=this.filter.trim().toLowerCase();
    const prefix=(this.udpPrefix||'').trim().toLowerCase();
    const pageSize=this.pageSize;
    const status=this.ruleStatus;
    const filter=this.destinationFilter;
    const grouping=this.ruleGrouping||'';
    const rows=this.destinations.filter(item=>!filter||item.id===filter).flatMap(saved=>{
      const destination=saved.id===this.selected?this.draft:saved;
      return Object.entries(destination.entities).map(([id,rule])=>{
        const haName=this._hass.states?.[id]?.attributes?.friendly_name||id;
        const key=rule.key||'';
        const separator=key.indexOf('_');
        return {id,rule,destination,saved:Object.hasOwn(saved.entities,id),haName,
          name:rule.label||haName,udpGroup:separator>0?key.slice(0,separator+1):''};
      });
    }).filter(row=>{
      const enabled=row.rule.enabled!==false;
      return (status==='all'||(status==='enabled'?enabled:!enabled))
        && (row.rule.key||'').toLowerCase().startsWith(prefix)
        && [row.id,row.name,row.haName,row.rule.key].some(value=>String(value??'').toLowerCase().includes(query));
    });
    const byDestination=(a,b)=>a.destination.name.localeCompare(b.destination.name);
    const byName=(a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true});
    rows.sort((a,b)=>{
      if(grouping==='udp') {
        const groupOrder=a.udpGroup.localeCompare(b.udpGroup);
        if(groupOrder) return groupOrder;
      }
      if(grouping==='destination') {
        const groupOrder=byDestination(a,b)||a.destination.id.localeCompare(b.destination.id);
        if(groupOrder) return groupOrder;
      }
      const order=this.ruleSort==='destination'?byDestination(a,b):byName(a,b)*(this.ruleSort==='name-desc'?-1:1);
      return order||byName(a,b)||a.id.localeCompare(b.id);
    });
    const lastPage=Math.max(0,Math.ceil(rows.length/pageSize)-1);
    this.page=Math.min(this.page,lastPage);
    const first=this.page*pageSize;
    const visible=rows.slice(first,first+pageSize);
    const target=filter||this.selected;
    const destinationOptions=this.destinations.map(item=>`<option value="${escapeHtml(item.id)}" ${item.id===filter?'selected':''}>${escapeHtml(item.name)}</option>`).join('');
    return `<section class="panel" aria-label="Configured entities">
      <div class="line rules-heading"><h2>Configured entities</h2><div class="toolbar">
        <button class="primary" data-act="add" ${target?'':'disabled'}>+ Add entity rule</button>
        <button data-act="export" ${target?'':'disabled'}>Download rules JSON</button>
        <button data-act="import" ${target?'':'disabled'}>Import rules JSON</button>
        <button data-act="save" ${this.draft?'':'disabled'}>Save changes</button>
      </div></div>
      ${target?`<p class="muted">Add, import and download for <strong>${escapeHtml((this.destinations.find(item=>item.id===target)||{}).name)}</strong>.</p>`:''}
      <div class="rule-filters">
        <label>Search<input type="search" data-text-filter="filter" placeholder="Name, entity ID or UDP key" value="${escapeHtml(this.filter)}"></label>
        <label>UDP key starts with<input type="search" data-text-filter="udpPrefix" placeholder="e.g. garage_" value="${escapeHtml(this.udpPrefix)}"></label>
        <label>Destination<select data-rule-filter="destinationFilter"><option value="">All destinations</option>${destinationOptions}</select></label>
        <label>Status<select data-rule-filter="ruleStatus">${[['all','All rules'],['enabled','Enabled'],['paused','Paused']].map(([key,label])=>`<option value="${key}" ${status===key?'selected':''}>${label}</option>`).join('')}</select></label>
        <label>Sort by<select data-rule-filter="ruleSort">${[['name','Name (A–Z)'],['name-desc','Name (Z–A)'],['destination','Destination']].map(([key,label])=>`<option value="${key}" ${this.ruleSort===key?'selected':''}>${label}</option>`).join('')}</select></label>
        <label>Group by<select data-rule-filter="ruleGrouping">${[['','None'],['destination','Destination'],['udp','UDP key prefix']].map(([key,label])=>`<option value="${key}" ${grouping===key?'selected':''}>${label}</option>`).join('')}</select></label>
      </div>
      <div class="tablewrap rules-table"><table><thead><tr><th scope="col">Rule name and entity</th><th scope="col">Destination</th><th scope="col">UDP key</th><th scope="col">Forwarding</th><th scope="col">Actions</th></tr></thead><tbody>
        ${visible.map(({id,name,haName,udpGroup,rule,destination,saved},index)=>{
          const entry=escapeHtml(destination.id);
          const escapedId=escapeHtml(id);
          const enabled=rule.enabled!==false;
          const previous=visible[index-1];
          let heading='';
          if (grouping==='destination'&&previous?.destination.id!==destination.id) heading=destination.name;
          if (grouping==='udp'&&previous?.udpGroup!==udpGroup) heading=udpGroup||'No prefix';
          const group=heading?`<tr class="group-row"><th colspan="5">${escapeHtml(heading)}</th></tr>`:'';
          return `${group}<tr>
            <td><strong class="rule-name">${escapeHtml(name)}</strong>${haName!==name&&haName!==id?`<small class="rule-name">${escapeHtml(haName)}</small>`:''}${name!==id?`<small>${escapedId}</small>`:''}</td>
            <td>${escapeHtml(destination.name)}</td><td><code>${escapeHtml(rule.key)}</code></td>
            <td><label class="rule-state"><input type="checkbox" role="switch" data-enabled="${escapedId}" data-entry="${entry}" aria-label="Forward ${escapedId} to ${escapeHtml(destination.name)}" ${enabled?'checked':''} ${saved?'':'disabled'}>${saved?(enabled?'Enabled':'Paused'):'Unsaved'}</label></td>
            <td><div class="rule-actions"><button data-edit="${escapedId}" data-entry="${entry}">Edit</button><button class="danger" data-remove="${escapedId}" data-entry="${entry}">Remove</button></div></td>
          </tr>`;
        }).join('')||`<tr><td colspan="5">No matching export rules</td></tr>`}
      </tbody></table></div>
      <div class="line pagination"><label>Rows per page
        <select data-rule-filter="pageSize">${[25,50,100].map(size=>`<option value="${size}" ${size===pageSize?'selected':''}>${size}</option>`).join('')}</select>
      </label><span role="status">${rows.length?`${first+1}–${first+visible.length} of ${rows.length}`:'0 rules'}</span>
        <button data-act="previous" ${this.page?'':'disabled'}>Previous</button>
        <button data-act="next" ${this.page<lastPage?'':'disabled'}>Next</button>
      </div>
    </section>`;
  }
  activityHtml() {
    const data=this.activity;
    const query=(this.activitySearch||'').trim().toLowerCase();
    const destinations=new Map(this.destinations.map(item=>[item.id,item.name]));
    for(const item of data?.events??[]) {
      if(!destinations.has(item.destination_id))destinations.set(item.destination_id,item.destination);
    }
    const events=(data?.events??[]).filter(item=>
      (!this.activityDestination||this.activityDestination===item.destination_id)
      && (!this.activityKind||this.activityKind===item.kind)
      && item.message.toLowerCase().includes(query));
    return `<section class="panel" aria-label="Activity">
      <h2>Activity</h2>
      <p class="muted">Outgoing UDP payloads, resend summaries and errors from this Home Assistant session. Select Refresh to get the latest activity. Activity clears on restart${data?` and keeps the latest ${escapeHtml(data.limit)} events`:''}.</p>
      <div class="rule-filters activity-filters">
        <label>Destination<select data-activity-filter="activityDestination">
          <option value="">All destinations</option>
          ${[...destinations].map(([id,name])=>`<option value="${escapeHtml(id)}" ${id===this.activityDestination?'selected':''}>${escapeHtml(name)}</option>`).join('')}
        </select></label>
        <label>Type<select data-activity-filter="activityKind">
          ${[['','All activity'],['send','Outgoing UDP'],['resend','Resend summaries'],['error','Errors']].map(([value,label])=>`<option value="${value}" ${value===this.activityKind?'selected':''}>${label}</option>`).join('')}
        </select></label>
        <label>Search activity<input type="search" data-text-filter="activitySearch" placeholder="UDP key, entity ID or send reason" value="${escapeHtml(this.activitySearch)}"></label>
      </div>
      ${events.length?`<div class="tablewrap activity-table"><table>
        <thead><tr><th scope="col">Time</th><th scope="col">Destination</th><th scope="col">Event</th></tr></thead>
        <tbody>${events.map(item=>`<tr>
          <td><time datetime="${escapeHtml(item.timestamp)}">${escapeHtml(new Date(item.timestamp).toLocaleString())}</time></td>
          <td>${escapeHtml(item.destination)}</td>
          <td class="${item.kind==='error'?'error':''}">${escapeHtml(item.message)}</td>
        </tr>`).join('')}</tbody>
      </table></div>`:`<p role="status">${data?'No matching activity.':'Loading activity…'}</p>`}
    </section>`;
  }
  async openActivity() {
    this.view='activity';
    this.render();
    try {
      this.activity=await this.api('activity');
      if(this.view==='activity')this.render();
    } catch(error) {
      if(this.view==='activity')this.notify('Could not load activity: '+error.message,true);
    }
  }
  settingsHtml() {
    const destination=this.systemSettingsDestination();
    return `<section class="settings-grid" aria-label="Settings">
      <div class="panel">
        <h2>Sidebar shortcut</h2>
        <label class="toggle">
          <input type="checkbox" data-sidebar-visible ${this.sidebarVisible===true?'checked':''} ${this.sidebarVisible===null||this.busy?'disabled':''}>
          Show Entity2UDP in the sidebar
        </label>
        <p class="muted">The management panel stays available from Devices & Services when the shortcut is hidden.</p>
      </div>
      <div class="panel">
        <h2>Home Assistant system options</h2>
        ${destination?`<label>Destination
          <select data-system-destination>${this.destinations.map(item=>`<option value="${escapeHtml(item.id)}" ${item.id===destination.id?'selected':''}>${escapeHtml(item.name)}</option>`).join('')}</select>
        </label>
        <label class="toggle"><input type="checkbox" data-enable-new-entities ${destination.pref_disable_new_entities?'':'checked'}>Enable newly added Home Assistant entities</label>
        <button data-act="save-system" ${this.busy?'disabled':''}>Save system options</button>`:'<p>Add a destination to configure its system options.</p>'}
      </div>
    </section>`;
  }
  systemSettingsDestination() {
    return this.destinations.find(item=>item.id===(this.systemDestination||this.selected))||this.destinations[0];
  }
  async openSettings() {
    this.view='settings';
    this.render();
    try {
      const settings=await this.api('panel_settings');
      this.sidebarVisible=settings.show_in_sidebar;
      if(this.view==='settings')this.render();
    } catch (error) {
      if(this.view==='settings')this.notify('Could not load sidebar settings: '+error.message,true);
    }
  }
  async saveSidebar(input) {
    if(this.busy)return;
    this.busy=true;
    input.disabled=true;
    try {
      const settings=await this.api('panel_settings',{show_in_sidebar:input.checked});
      this.sidebarVisible=settings.show_in_sidebar;
      this.message=settings.show_in_sidebar?'Sidebar shortcut shown.':'Sidebar shortcut hidden.';
      this.error=false;
    } catch (error) {
      this.message=error.message;
      this.error=true;
    } finally {
      this.busy=false;
      this.render();
    }
  }
  async saveSystemSettings() {
    const destination=this.systemSettingsDestination();
    if(!destination)return;
    const fields={
      pref_disable_new_entities:!this.shadowRoot.querySelector('[data-enable-new-entities]').checked,
    };
    this.busy=true;
    try {
      const result=await this._hass.callWS({type:'config_entries/update',entry_id:destination.id,...fields});
      Object.assign(destination,fields);
      if(this.draft?.id===destination.id)Object.assign(this.draft,fields);
      this.message=result.require_restart?'System options saved. Restart Home Assistant to apply them.':'System options saved.';
      this.error=false;
    } catch (error) {
      this.message=error.message;
      this.error=true;
    } finally {
      this.busy=false;
      this.render();
    }
  }
  async setRuleEnabled(input) {
    const entryId=input.dataset.entry;
    const entityId=input.dataset.enabled;
    const enabled=input.checked;
    if (this.busy) {this.render();return;}
    this.busy=true;
    input.disabled=true;
    try {
      await this.api('set_rule_enabled',{entry_id:entryId,entity_id:entityId,enabled});
      const saved=this.destinations.find(item=>item.id===entryId);
      if (saved?.entities[entityId]) saved.entities[entityId].enabled=enabled;
      if (this.selected===entryId&&this.draft?.entities[entityId]) this.draft.entities[entityId].enabled=enabled;
      this.notify(enabled?'Forwarding enabled.':'Forwarding paused.');
    } catch (error) {
      this.notify(error.message,true);
    } finally {
      this.busy=false;
    }
  }
  canDiscard() {
    const saved=this.destinations.find(d=>d.id===this.selected);
    return JSON.stringify(saved)===JSON.stringify(this.draft)||!this.draft
      ||confirm('Discard unsaved destination changes?');
  }
  selectDestination(id) {
    if (id===this.selected) return true;
    if (!this.canDiscard()) return false;
    this.selected=id;
    this.draft=structuredClone(this.destinations.find(d=>d.id===id));
    this.render();
    return true;
  }
  async action(act){if(this.busy)return;try{if (act==='tables') {[this.tables,this.tableDestinations]=await Promise.all([this.api('translation_tables'),this.api('list')]);this.view='tables';this.render();return;}if (act==='new-table'||act==='new-analog'||act.startsWith('table-')) {this.modal={kind:'table',id:act.startsWith('table-')?act.slice(6):null,analog:act==='new-analog'};this.render();return;}if(act==='activity'){await this.openActivity();return;}if(act==='settings'){await this.openSettings();return;}if(act==='save-system'){await this.saveSystemSettings();return;}if(act==='destination-rules'){this.destinationFilter=this.selected;this.page=0;this.view='rules';this.render();return;}if(act==='destinations'||act==='rules'){this.view=act;this.render();return;}if(act==='previous'||act==='next'){this.page+=act==='next'?1:-1;this.render();return;}if(act==='refresh'&&this.view==='activity'){await this.openActivity();return;}if(act==='refresh'){if(this.canDiscard()){await this.load();if(this.view==='settings')await this.openSettings();}return;}if(act==='new'){this.modal={kind:'destination'};this.render();return;}if(act==='delete'){if(confirm('Permanently delete destination '+this.draft.name+' and all its export rules?')){await this.api('delete',{entry_id:this.selected});await this.load();this.notify('Destination removed.');}return;}if(act==='save'){if([...this.shadowRoot.querySelectorAll('[data-setting]')].some(input=>!input.reportValidity()))return;const d=this.draft;await this.api('save',{entry_id:d.id,settings:{name:d.name,host:d.host,port:d.port,invalid_value:d.invalid_value,min_interval_seconds:d.min_interval_seconds,periodic_resend_seconds:d.periodic_resend_seconds??0,startup_resync:d.startup_resync},entities:d.entities});await this.load();this.notify('Saved. Destination reload may take a moment.');return;}if(act==='sync'){const result=await this.api('sync',{entry_id:this.selected});this.notify(`Sent ${result.resend_sent} values${result.resend_failed?` · ${result.resend_failed} failed`:''}.`,Boolean(result.resend_failed));return;}if(['add','export','import'].includes(act)){const target=this.destinationFilter||this.selected;if(!target||!this.selectDestination(target))return;}if(act==='add'){this.openRule();return;}if(act==='export'){this.exportJson();return;}if(act==='import'){if(!this.canDiscard())return;this.modal={kind:'import'};this.render();return;}}catch(e){this.notify(e.message,true);}}
  openRule(id=null){this.modal={kind:'rule',id,entity_id:id||'',rule:structuredClone(id?this.draft.entities[id]:DEFAULT_RULE('sensor.example'))};this.render();}
  modalHtml(){const m=this.modal;if(m.kind==='table')return this.tableHtml(m);if(m.kind==='destination')return `<div class="modalback"><div class="modal"><h2>Add UDP destination</h2><div class="fields"><div><label>Name</label><input id="newname" value="New destination"></div><div><label>Host / IP</label><input id="newhost" placeholder="192.168.1.50"></div><div><label>UDP port</label><input id="newport" type="number" value="7000"></div></div><div class="toolbar"><button class="primary" data-modal="createdest">Create</button><button data-modal="cancel">Cancel</button></div></div></div>`;if(m.kind==='import')return `<div class="modalback"><div class="modal"><h2>Import entity rules</h2><p class="muted">Import a full or partial Entity2UDP JSON export into this destination.</p><label>Mode</label><select id="importmode"><option value="merge">Merge with existing</option><option value="replace">Replace all rules</option></select><label style="margin-top:12px">JSON configuration</label><textarea id="importjson" placeholder='{"schema_version":1,"entities":{...}}'></textarea><div class="toolbar"><button class="primary" data-modal="doimport">Import</button><button data-modal="cancel">Cancel</button></div></div></div>`;
    return this.ruleHtml(m);
  }
  ruleHtml(m) {
    const r=m.rule;
    const initialMappings=this.tables?.[r.translation_table]?.translations??r.translations??{};
    const intervalMode=r.min_interval_seconds==null?'inherit':r.min_interval_seconds>0?'custom':'off';
    return `<div class="modalback"><div class="modal rule-dialog" role="dialog" aria-modal="true" aria-label="Export rule">
      <button type="button" class="rule-dialog-close" data-modal="cancel" aria-label="Close dialog">×</button>
      <div class="rule-layout"><div>
        <h2>${m.id?'Edit':'Add'} export rule</h2>
        <div class="fields">
          <label>Home Assistant entity<input id="entityid" placeholder="Search entity ID" list="haentities" value="${escapeHtml(m.entity_id)}" ${m.id?'disabled':''}></label>
          <datalist id="haentities">${Object.entries(this._hass.states||{}).filter(([id])=>!this.draft.entities[id]).map(([id,state])=>`<option value="${escapeHtml(id)}" label="${escapeHtml(state.attributes?.friendly_name||id)}"></option>`).join('')}</datalist>
          <label>UDP key<input id="key" value="${escapeHtml(r.key)}" required pattern="[A-Za-z][A-Za-z0-9_]*"></label>
          <label>Custom name<input id="rule-label" value="${escapeHtml(r.label)}" placeholder="Use Home Assistant name"></label>
          <label>Type<select id="type">${['auto','number','boolean','text'].map(x=>`<option value="${x}" ${r.type===x?'selected':''}>${x}</option>`).join('')}</select></label>
          <label>Scale<input id="scale" type="number" step="any" value="${r.scale}" required></label>
          <label>Decimal places<input id="precision" type="number" min="0" max="10" value="${r.precision}" required></label>
          <label>Fallback value<input id="invalid_value" pattern="-?[0-9]+([.][0-9]+)?" value="${escapeHtml(r.invalid_value)}" required></label>
        </div>
        ${this.deliveryHtml(r,intervalMode)}
        <details class="translation-group" ${(r.translation_table||Object.keys(r.translations||{}).length)?'open':''}><summary>State translations</summary>
          <p id="cover-defaults" class="muted" hidden>Cover defaults in Auto mode: closed = 0, open = 1, opening = 2, closing = 3. Your mappings override these values.</p>
          <label>Translation source<select id="translation-source">
            <option value="">Individual mappings</option>
            ${Object.entries(this.tables||{}).filter(([,table])=>table.translations).map(([id,table])=>`<option value="${id}" ${id===r.translation_table?'selected':''}>${escapeHtml(table.name)}</option>`).join('')}
            ${r.translation_table&&!this.tables?.[r.translation_table]?`<option value="${escapeHtml(r.translation_table)}" selected>Unavailable table (using stored mappings)</option>`:''}
          </select></label>
          <div id="mapping-rows">${Object.entries(initialMappings).map(([source,value])=>this.mappingRow(source,value)).join('')}</div>
          <div id="shared-rows" hidden></div>
          <p id="shared-help" class="muted" hidden>These rows belong to the selected shared table. Use <strong>Save shared mappings</strong> to update all linked rules, or select <strong>Individual mappings</strong> to edit only this rule.</p>
          <div class="toolbar"><button data-modal="addmapping">Add mapping</button><button data-modal="mapstate" id="map-state">Map current state</button><button data-modal="save-shared" id="save-shared" hidden>Save shared mappings</button><button data-modal="convert-table" id="convert-table">Convert to translation table</button></div>
        </details>
        <details class="translation-group" ${r.analog_table||r.analog_ranges?.length?'open':''}><summary>Analog range translations</summary>
          <p class="muted">Use raw numeric input. Lower bounds are inclusive and upper bounds are exclusive. Leave either end blank for an open range. Exact state mappings take precedence. Choose Text for words such as green or red.</p>
          <label>Analog range source<select id="analog-source">
            <option value="">Individual ranges</option>
            ${Object.entries(this.tables||{}).filter(([,table])=>table.analog_ranges).map(([id,table])=>`<option value="${id}" ${id===r.analog_table?'selected':''}>${escapeHtml(table.name)}</option>`).join('')}
            ${r.analog_table&&!this.tables?.[r.analog_table]?`<option value="${escapeHtml(r.analog_table)}" selected>Unavailable table (using stored ranges)</option>`:''}
          </select></label>
          <p id="analog-summary" class="muted" hidden></p>
          <div id="individual-ranges">
            <div id="analog-ranges">${(this.tables?.[r.analog_table]?.analog_ranges??r.analog_ranges??[]).map(row=>this.analogRow(row)).join('')}</div>
            <div class="toolbar"><button data-modal="add-range">Add range</button><button data-modal="convert-analog" id="convert-analog">Convert to analog range table</button></div>
          </div>
        </details>
      </div><aside class="rule-preview"><section class="panel preview"><h2>Current state</h2>
        <p id="current-state" aria-live="polite"></p><h3>History</h3>
        <label>Lookback<select id="history-lookback"><option value="1">1 hour</option><option value="24">24 hours</option><option value="168">1 week</option></select></label>
        <div id="state-history" class="preview-samples"></div>
        </section><section class="panel preview"><h2>UDP output sandbox</h2>
        <button data-modal="preview-output">Preview outputs</button>
        <div id="output-preview" class="preview-samples" aria-live="polite"></div>
      </section></aside></div>
      <div class="toolbar rule-dialog-actions"><button class="primary" data-modal="saverule">Apply rule</button><button data-modal="cancel">Cancel</button></div>
    </div></div>`;
  }
  deliveryHtml(rule, intervalMode) {
    const delivery=rule.delivery||{};
    const field=(id,label)=>`<div><label for="${id}">${label}</label><input id="${id}" inputmode="decimal" data-delivery-number aria-describedby="${id}-error" value="${escapeHtml(delivery[id])}"><small id="${id}-error" class="field-error" aria-live="polite"></small></div>`;
    return `<fieldset><legend>Filtering and delivery</legend>
      <fieldset><legend>Periodic sends</legend>
        <p class="muted">Send the latest value on a schedule, even if it stays the same. Leave blank or enter zero to send on changes instead.</p>
        ${field('sample_seconds','Send every (seconds)')}
        <p class="muted">Example: enter 300 for a send every five minutes. To also send immediately when the temperature changes by 0.2 °C or more, set the absolute early-send threshold below to 0.2.</p>
      </fieldset>
      <fieldset id="change-delivery" ${delivery.sample_seconds>0?'hidden':''}><legend>Ordinary state changes</legend>
        <p class="muted">The minimum interval limits the rate of changed values. The encoded change filter compares the outgoing numeric value with the last one sent.</p>
        <label>Send on state change<select id="interval-mode">${[['inherit','UDP Destination Default'],['off','Immediately'],['custom','Limit the update rate']].map(([key,label])=>`<option value="${key}" ${key===intervalMode?'selected':''}>${label}</option>`).join('')}</select></label>
        <label>Minimum interval between changed values (seconds)<input id="min_interval_seconds" type="number" min="0.01" max="86400" step="any" value="${rule.min_interval_seconds||1}" ${intervalMode==='custom'?'':'disabled'} required></label>
        <label class="toggle"><input type="checkbox" id="delta-enabled" ${rule.min_delta?'checked':''}>Suppress small changes in the encoded output</label>
        <label>Minimum encoded change<input id="min_delta" type="number" min="0" step="any" value="${rule.min_delta||1}" ${rule.min_delta?'':'disabled'} required></label>
      </fieldset>
      <fieldset><legend>Early sends</legend>
        <p class="muted">Send immediately when either threshold is met, even between periodic sends. Thresholds compare the raw reading with the last successfully sent raw reading. A percentage threshold treats any nonzero change from zero as significant.</p>
        <div class="fields">
          ${field('urgent_delta','Absolute change (source units)')}
          ${field('urgent_percent','Relative change (%)')}
        </div>
      </fieldset>
      <details class="translation-group" ${delivery.lower!=null||delivery.heartbeat_seconds||delivery.stale_seconds?'open':''}><summary>Alert boundaries, keep-alive and expiry</summary>
        <fieldset><legend>Alert boundaries</legend>
          <p class="muted">Enter both boundaries to send immediately when the value leaves or re-enters the normal range. For example, with a low of 18 °C, a high of 25 °C, and a recovery margin of 1 °C, a reading above 25 °C triggers an alert that clears at 24 °C or lower. A reading below 18 °C triggers an alert that clears at 19 °C or higher.</p>
          <div class="fields">${field('lower','Low boundary')}${field('upper','High boundary')}${field('hysteresis','Recovery margin (source units)')}</div>
        </fieldset>
        <fieldset><legend>Keep-alive and expiry</legend>
          <p class="muted">Periodic sends follow their own schedule. A keep-alive only sends after the specified time has passed since the last successful send. For example, an early send at 12:04 leaves a 12:05 periodic send in place. With a keep-alive alone set to 300 seconds, the next repeat is due at 12:09 if nothing else is sent.</p>
          <div class="fields">
            ${field('heartbeat_seconds','Keep-alive after no sends (seconds)')}
            ${field('stale_seconds','Send fallback after no source reports (seconds)')}
          </div>
          <p class="muted">Expiry sends the fallback when Home Assistant stops receiving reports from the source. Leave a timer blank or enter zero to disable it.</p>
        </fieldset>
      </details>
    </fieldset>`;
  }
  analogRow(row={}) {
    return `<div class="mapping-row analog-row">
      <input type="number" step="any" aria-label="Lower inclusive bound" placeholder="From" value="${escapeHtml(row.lower)}">
      <input type="number" step="any" aria-label="Upper exclusive bound" placeholder="To" value="${escapeHtml(row.upper)}">
      <input aria-label="Range output" placeholder="Output" value="${escapeHtml(row.value)}">
      <button type="button" aria-label="Remove range" data-drop-range>×</button>
    </div>`;
  }
  mappingRow(source='',value='') {
    const type=typeof value;
    return `<div class="mapping-row">
      <input aria-label="Home Assistant state" placeholder="HA state" value="${escapeHtml(source)}">
      <input aria-label="UDP value" placeholder="UDP value" value="${escapeHtml(value)}">
      <select aria-label="Mapping value type">${['string','number','boolean'].map(t=>`<option value="${t}" ${type===t?'selected':''}>${{string:'Text',number:'Num',boolean:'Bool'}[t]}</option>`).join('')}</select>
      <button type="button" aria-label="Remove mapping" data-drop-mapping>×</button>
    </div>`;
  }
  bindRuleEditor() {
    const get=id=>this.shadowRoot.getElementById(id);
    const entity=get('entityid');
    if (!entity) return;
    this.shadowRoot.querySelector('.rule-dialog').addEventListener('input',event=>{
      if (event.target.matches('[data-delivery-number],input[type="number"]')) this.validateRuleNumbers();
    });
    entity.addEventListener('input',()=>{
      const key=get('key');
      if (!key.dataset.edited) key.value=entity.value?DEFAULT_RULE(entity.value).key:'';
      this.updateStatePreview();
    });
    get('key').addEventListener('input',()=>{get('key').dataset.edited='true';});
    get('sample_seconds').addEventListener('input',event=>{
      const seconds=Number(event.target.value);
      get('change-delivery').hidden=seconds>=0.01&&seconds<=86400;
    });
    get('interval-mode').addEventListener('change',e=>{
      get('min_interval_seconds').disabled=e.target.value!=='custom';
      this.validateRuleNumbers();
    });
    get('delta-enabled').addEventListener('change',e=>{
      get('min_delta').disabled=!e.target.checked;
      this.validateRuleNumbers();
    });
    const source=get('translation-source');
    let previous=source.value;
    source.addEventListener('change',()=>{
      if (get('shared-rows').dataset.dirty&& !confirm('Discard unsaved shared mappings?')) {
        source.value=previous;
        return;
      }
      previous=source.value;
      this.showTranslationSource();
    });
    get('history-lookback').addEventListener('change',()=>this.updateStatePreview());
    get('state-history').addEventListener('click',event=>{
      const button=event.target.closest('[data-history-sample]');
      if (button) this.addMapping(this.modal.samples[Number(button.dataset.historySample)].s);
      const page=event.target.closest('[data-history-page]');
      if (page) {
        this.modal.historyPage+=Number(page.dataset.historyPage);
        get('output-preview').textContent='';
        this.modal.previewRequest=null;
        this.renderHistorySamples();
      }
    });
    get('analog-source').addEventListener('change',()=>this.showAnalogSource());
    this.showAnalogSource();
    this.showTranslationSource();
    this.updateStatePreview();
  }
  validateRuleNumbers() {
    const dialog=this.shadowRoot.querySelector('.rule-dialog');
    const fields=[...dialog.querySelectorAll('[data-delivery-number],input[type="number"][id]')];
    const get=id=>this.shadowRoot.getElementById(id);
    const errors=new Map();
    for (const input of fields) {
      if (input.disabled||input.closest('[hidden]')) continue;
      const value=input.value.trim();
      const {badInput,rangeUnderflow,rangeOverflow,stepMismatch,valueMissing}=input.validity;
      const number=Number(value);
      if (badInput|| (value&&(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(value)||!Number.isFinite(number)))) errors.set(input.id,'Enter a number.');
      else if (valueMissing) errors.set(input.id,'Enter a value.');
      else if (rangeUnderflow) errors.set(input.id,`Enter ${input.min} or more.`);
      else if (rangeOverflow) errors.set(input.id,`Enter ${input.max} or less.`);
      else if (stepMismatch) errors.set(input.id,'Enter a whole number.');
      else if (input.matches('[data-delivery-number]')) {
        if (input.id!=='lower'&&input.id!=='upper'&&number<0) errors.set(input.id,'Enter zero or a positive number.');
        else if (input.id.endsWith('_seconds')&&number!==0&&(number<0.01||number>86400)) errors.set(input.id,'Enter 0 or a time from 0.01 to 86400 seconds.');
      }
    }
    const low=get('lower').value.trim(),high=get('upper').value.trim();
    if (low&&!high) errors.set('upper','Enter the high boundary too.');
    if (high&&!low) errors.set('lower','Enter the low boundary too.');
    if (low&&high&&!errors.has('lower')&&!errors.has('upper')) {
      if (Number(low)>=Number(high)) errors.set('upper','Enter a value above the low boundary.');
      else if (!errors.has('hysteresis')&&2*Number(get('hysteresis').value)>=Number(high)-Number(low)) {
        errors.set('hysteresis','Enter less than half the distance between the boundaries.');
      }
    }
    for (const input of fields) {
      let message=get(input.id+'-error');
      if (!message&&errors.has(input.id)) {
        message=document.createElement('small');
        message.id=input.id+'-error';
        message.className='field-error';
        message.setAttribute('aria-live','polite');
        input.setAttribute('aria-describedby',message.id);
        input.after(message);
      }
      if (message) message.textContent=errors.get(input.id)||'';
      input.setAttribute('aria-invalid',String(errors.has(input.id)));
    }
    return errors.size===0;
  }
  showTranslationSource() {
    const get=id=>this.shadowRoot.getElementById(id);
    const table=this.tables[get('translation-source').value];
    get('mapping-rows').hidden=Boolean(table);
    const shared=get('shared-rows');
    shared.hidden=!table;
    shared.innerHTML=Object.entries(table?.translations||{}).map(([state,value])=>this.mappingRow(state,value)).join('');
    delete shared.dataset.dirty;
    get('save-shared').hidden=!table;
    get('shared-help').hidden=!table;
    get('convert-table').hidden=Boolean(get('translation-source').value);
  }
  showAnalogSource() {
    const get=id=>this.shadowRoot.getElementById(id);
    const id=get('analog-source').value;
    const ranges=this.tables[id]?.analog_ranges;
    get('individual-ranges').hidden=Boolean(ranges);
    get('convert-analog').hidden=Boolean(id);
    const summary=get('analog-summary');
    summary.hidden=!ranges;
    summary.textContent=ranges?`${ranges.length} ranges. Edit this shared definition in Translation tables.`:'';
  }
  readAnalogRanges() {
    const rows=this.shadowRoot.getElementById('analog-ranges');
    return [...rows.children].map(row=>{
      const inputs=[...row.querySelectorAll('input')];
      if (inputs.some(input=>!input.reportValidity())) throw Error('Check the analog range fields');
      const [low,high,value]=inputs.map(input=>input.value);
      return {lower:low===''?null:Number(low),upper:high===''?null:Number(high),value};
    });
  }
  async convertTable(analog, modal) {
    const get=id=>this.shadowRoot.getElementById(id);
    const field=analog?'analog_ranges':'translations';
    const values=analog?this.readAnalogRanges():this.readMappings(get('mapping-rows'));
    if (!Object.keys(values).length) throw Error('Add at least one entry before converting');
    const name=prompt('Name for the new table',get('key').value.trim().slice(0,100))?.trim();
    if (!name) return;
    modal.inert=true;
    try {
      const {table_id,tables}=await this.api('translation_tables',{name,[field]:values,return_id:true});
      this.tables=tables;
      if (!modal.isConnected) return;
      const source=get(analog?'analog-source':'translation-source');
      source.add(new Option(tables[table_id].name,table_id));
      source.value=table_id;
      source.dispatchEvent(new Event('change'));
    } finally {
      modal.inert=false;
    }
  }
  activeMappingRows() {
    const shared=this.shadowRoot.getElementById('shared-rows');
    return shared&&!shared.hidden?shared:this.shadowRoot.getElementById('mapping-rows');
  }
  addMapping(source='') {
    const rows=this.activeMappingRows();
    if (source&&[...rows.children].some(row=>row.querySelector('input').value===source)) return;
    rows.insertAdjacentHTML('beforeend',this.mappingRow(source));
    if (rows.id==='shared-rows') rows.dataset.dirty='true';
    rows.closest('details')?.setAttribute('open','');
    rows.lastElementChild.querySelector(source?'input:nth-child(2)':'input').focus();
  }
  updateStatePreview() {
    const get=id=>this.shadowRoot.getElementById(id);
    const entityId=get('entityid')?.value.trim();
    const current=get('current-state');
    if (!current) return;
    const state=this._hass.states?.[entityId];
    current.textContent=state?.state??'Current state unavailable.';
    get('map-state').disabled=!state;
    get('cover-defaults').hidden=!entityId?.startsWith('cover.');
    const history=get('state-history');
    const hours=Number(get('history-lookback').value);
    const request=entityId+'|'+hours;
    if (history.dataset.request===request) return;
    history.dataset.request=request;
    const modal=this.modal;
    const token={};
    modal.historyRequest=token;
    modal.samples=[];
    modal.historyPage=0;
    get('output-preview').textContent='';
    if (!entityId?.match(/^[a-z_]+\.[a-z0-9_]+$/)) {
      history.textContent='Select a Home Assistant entity.';
      return;
    }
    history.textContent='Loading history…';
    this._hass.callWS({type:'history/history_during_period',
      start_time:new Date(Date.now()-hours*3600000).toISOString(),entity_ids:[entityId],
      minimal_response:true,no_attributes:true,significant_changes_only:false
    }).then(result=>{
      if (!history.isConnected||modal.historyRequest!==token) return;
      const distinct=new Map();
      for (const row of result[entityId]||[]) {
        if (typeof row.s==='string') distinct.set(row.s,row);
      }
      modal.samples=[...distinct.values()].sort((a,b)=>(b.lc??b.lu??0)-(a.lc??a.lu??0));
      this.renderHistorySamples();
    }).catch(()=>{if(history.isConnected&&modal.historyRequest===token)history.textContent='History unavailable.';});
  }
  renderHistorySamples() {
    const history=this.shadowRoot.getElementById('state-history');
    const {samples,historyPage}=this.modal;
    const start=historyPage*100;
    history.innerHTML=samples.length?`<p>Latest occurrence of each raw state. Click on a value to add to translation config...</p>
      ${samples.length>100?`<div class="line"><button type="button" data-history-page="-1" ${start?'':'disabled'}>Previous</button>
        <small>${start+1}–${Math.min(start+100,samples.length)} of ${samples.length}</small>
        <button type="button" data-history-page="1" ${start+100<samples.length?'':'disabled'}>Next</button></div>`:''}
      <ul>${samples.slice(start,start+100).map((row,index)=>{
        const timestamp=row.lc??row.lu;
        const time=timestamp?new Date(timestamp*1000).toLocaleString():'';
        return `<li><button type="button" data-history-sample="${start+index}"><code>${escapeHtml(row.s)}</code></button> <small>${escapeHtml(time)}</small></li>`;
      }).join('')}</ul>`:'No recorded states in this period.';
    history.scrollTop=0;
  }
  async previewOutputs() {
    const get=id=>this.shadowRoot.getElementById(id);
    const output=get('output-preview');
    const modal=this.modal;
    const historyRequest=modal.historyRequest;
    const start=modal.historyPage*100;
    const samples=modal.samples.slice(start,start+100).map(row=>row.s);
    const entity_id=get('entityid').value.trim();
    const current=this._hass.states?.[entity_id]?.state;
    if (!samples.length&&typeof current==='string') samples.push(current);
    if (!samples.length) {output.textContent='No raw states to preview.';return;}
    const rule=this.readRuleFields(this.activeMappingRows());
    const token={};
    modal.previewRequest=token;
    output.textContent='Calculating outputs…';
    try {
      const results=await this.api('preview',{entity_id,rule,states:samples});
      if (!output.isConnected||modal.previewRequest!==token||modal.historyRequest!==historyRequest) return;
      output.innerHTML=`<ul>${results.map(([value,invalid],index)=>`<li><code>${escapeHtml(samples[index])}</code> → <code>${escapeHtml(rule.key)}=${escapeHtml(value)}</code>${invalid?' (fallback)':''}</li>`).join('')}</ul>`;
    } catch (error) {
      if (output.isConnected&&modal.previewRequest===token&&modal.historyRequest===historyRequest) output.textContent=error.message;
    }
  }
  readMappings(rows) {
    const mappings=new Map();
    for (const row of rows.children) {
      const [source, target, type]=[...row.querySelectorAll('input,select')].map(input=>input.value);
      if (!source||mappings.has(source)) throw Error('Enter a unique Home Assistant state for each mapping');
      let value=target;
      if (type==='number') {
        value=Number(target);
        if (!target.trim()||!Number.isFinite(value)) throw Error('Enter a valid numeric mapping');
      }
      if (type==='boolean') {
        if (!['true','false'].includes(target)) throw Error('Boolean mappings accept true or false');
        value=target==='true';
      }
      mappings.set(source,value);
    }
    return Object.fromEntries(mappings);
  }
  readRuleFields(rows) {
    const get=id=>this.shadowRoot.getElementById(id);
    if (!this.validateRuleNumbers()) throw Error('Check the highlighted number fields');
    for (const input of this.shadowRoot.querySelectorAll('.modal input')) {
      if (!input.closest('[hidden]')&&!input.reportValidity()) throw Error('Check the highlighted rule fields');
    }
    const rule={key:get('key').value.trim(),type:get('type').value,label:get('rule-label').value.trim(),
      scale:Number(get('scale').value),precision:Number(get('precision').value),
      min_delta:get('delta-enabled').checked?Number(get('min_delta').value):0,
      invalid_value:get('invalid_value').value,translations:this.readMappings(rows)};
    const mode=get('interval-mode').value;
    if (mode!=='inherit') rule.min_interval_seconds=mode==='custom'?Number(get('min_interval_seconds').value):0;
    const delivery={};
    for (const key of ['sample_seconds','heartbeat_seconds','stale_seconds','urgent_delta','urgent_percent','lower','upper','hysteresis']) {
      if (get(key).value.trim()!=='') delivery[key]=Number(get(key).value);
    }
    if (Object.keys(delivery).length) rule.delivery=delivery;
    const ranges=this.tables[get('analog-source').value]?.analog_ranges??this.readAnalogRanges();
    const analogTable=get('analog-source').value;
    if (ranges.length||analogTable) rule.analog_ranges=ranges;
    if (analogTable) rule.analog_table=analogTable;
    return rule;
  }
  readRule() {
    const get=id=>this.shadowRoot.getElementById(id);
    const id=get('entityid').value.trim();
    if (!id || (!this.modal.id&&!this._hass.states?.[id])) throw Error('Select a Home Assistant entity');
    if (!this.modal.id&&this.draft.entities[id]) throw Error('Entity already configured');
    if (get('shared-rows').dataset.dirty) throw Error('Save shared mappings before applying this rule');
    const source=get('translation-source').value;
    const rule=this.readRuleFields(this.activeMappingRows());
    if (source) rule.translation_table=source;
    if (typeof this.draft.entities[id]?.enabled==='boolean') rule.enabled=this.draft.entities[id].enabled;
    this.draft.entities[id]=rule;
  }
  bindModal() {
    const modal=this.shadowRoot.querySelector('.modal');
    if (!modal) return;
    const get=id=>this.shadowRoot.getElementById(id);
    modal.addEventListener('input',event=>{
      if (event.target.closest('#shared-rows')) get('shared-rows').dataset.dirty='true';
    });
    modal.addEventListener('change',event=>{
      if (event.target.closest('#shared-rows')) get('shared-rows').dataset.dirty='true';
    });
    modal.addEventListener('click',async event=>{
      const removeRange=event.target.closest('[data-drop-range]');
      if (removeRange) {
        removeRange.closest('.analog-row').remove();
        return;
      }
      const remove=event.target.closest('[data-drop-mapping]');
      if (remove) {
        const row=remove.closest('.mapping-row');
        if (row.parentElement.id==='shared-rows') row.parentElement.dataset.dirty='true';
        row.remove();
        return;
      }
      const button=event.target.closest('[data-modal]');
      if (!button||button.disabled) return;
      const action=button.dataset.modal;
      try {
        if (action==='cancel') {
          if (get('shared-rows')?.dataset.dirty&&!confirm('Discard unsaved shared mappings?')) return;
          this.modal=null;
          this.render();
        } else if (action==='createdest') {
          await this.api('create',{settings:{name:get('newname').value,host:get('newhost').value,port:Number(get('newport').value),invalid_value:'-9999',min_interval_seconds:0,startup_resync:true}});
          this.modal=null;
          await this.load();
          this.notify('Destination created.');
        } else if (action==='addmapping'||action==='mapstate') {
          this.addMapping(action==='mapstate'?this._hass.states?.[get('entityid').value.trim()]?.state:'');
        } else if (action==='add-range') {
          const ranges=get('analog-ranges');
          ranges.insertAdjacentHTML('beforeend',this.analogRow());
          ranges.lastElementChild.querySelector('input').focus();
        } else if (action==='convert-table'||action==='convert-analog') {
          await this.convertTable(action==='convert-analog',modal);
        } else if (action==='preview-output') {
          await this.previewOutputs();
        } else if (action==='delete-table') {
          const table_id=this.modal.id;
          const previous=this.tables[table_id];
          if (!confirm(`Delete the translation table "${previous.name}"?`)) return;
          modal.inert=true;
          try {
            this.tables=await this.api('delete_translation_table',{table_id,previous});
          } finally {
            modal.inert=false;
          }
          this.modal=null;
          this.notify('Translation table deleted.');
        } else if (action==='save-table'||action==='save-shared') {
          const shared=action==='save-shared';
          const table_id=shared?get('translation-source').value:this.modal.id;
          const values=get('mapping-rows')?{translations:this.readMappings(this.activeMappingRows())}:
            {analog_ranges:this.readAnalogRanges()};
          const name=shared?this.tables[table_id].name:get('table-name').value;
          if (table_id&&!confirm(`Update "${this.tables[table_id].name}" for every rule that uses this table?`)) return;
          modal.inert=true;
          try {
            const revision=table_id?{table_id,previous:this.tables[table_id]}:{};
            this.tables=await this.api('translation_tables',{name,...values,...revision});
          } finally {
            modal.inert=false;
          }
          if (!modal.isConnected) return;
          if (shared) {
            delete get('shared-rows').dataset.dirty;
          } else {
            this.modal=null;
            this.notify('Translation table saved.');
          }
        } else if (action==='saverule') {
          this.readRule();
          this.modal=null;
          this.render();
        } else if (action==='doimport') {
          const document=JSON.parse(get('importjson').value);
          await this.api('import',{entry_id:this.selected,document,mode:get('importmode').value});
          this.modal=null;
          await this.load();
          this.notify('Configuration imported.');
        }
      } catch (error) {
        button.disabled=false;
        alert('Invalid configuration: '+error.message);
      }
    });
  }
  exportJson(){const d=this.draft;const doc={schema_version:1,project:'Entity2UDP',destinations:[{name:d.name,host:d.host,port:d.port,entities:Object.fromEntries(Object.entries(d.entities).map(([id,rule])=>{
    const {translation_table,analog_table,...portable}=rule;
    if (this.tables[translation_table]?.translations) portable.translations=this.tables[translation_table].translations;
    if (this.tables[analog_table]?.analog_ranges) portable.analog_ranges=this.tables[analog_table].analog_ranges;
    return [id,portable];
  }))}]};const blob=new Blob([JSON.stringify(doc,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='entity2udp-'+d.name.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
}
customElements.define('entity2udp-panel',Entity2UDPPanel);
