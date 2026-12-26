// All grant rules below are fictional and must never be treated as official.
const flowKey='angelina-project-data-v1';
let projectData=JSON.parse(localStorage.getItem(flowKey)||'{}');
const demos=[
 {id:'social',name:'Социальный проект',org:'Пример ФПГ',area:'Социальные проекты',status:'НКО',max:1000000,months:12,share:40},
 {id:'culture',name:'Культурные инициативы',org:'Пример ПФКИ',area:'Культура',status:'НКО',max:1500000,months:18,share:50},
 {id:'youth',name:'Молодёжная инициатива',org:'Пример Росмолодёжи',area:'Молодёжные проекты',status:'Физлицо',max:800000,months:12,share:50},
 {id:'tech',name:'Технологический старт',org:'Демо-программа',area:'Технологии',status:'ООО',max:1200000,months:12,share:60},
 {id:'eco',name:'Экологический пилот',org:'Демо-программа',area:'Экология',status:'НКО',max:900000,months:10,share:45},
 {id:'edu',name:'Образовательные решения',org:'Демо-программа',area:'Образование',status:'ИП',max:700000,months:9,share:50}
];
const specs={
 name:['Название проекта'],area:['Направление',demos.map(g=>g.area).concat('Другое')],
 region:['Регион проекта в РФ'],status:['Статус заявителя',['НКО','Физлицо','ООО','ИП','Другое']],
 months:['Срок, мес.',1],request:['Запрос гранта, ₽',1],cofinance:['Софинансирование, ₽',0],
 teamText:['Команда и роли'],monthlyPay:['Оплата всей команды в месяц, ₽',0],
 other:['Оборудование и прочие расходы, ₽',0],
 description:['Продукт'],stage:['Стадия'],clients:['Клиенты'],financeText:['Исходный фрагмент о финансах (для справки)'],rightsText:['Права']
};
const docKeys=['description','stage','teamText','clients','financeText','rightsText'];
const requiredKeys=['area','status','region','months','request'];
const money=v=>Number(v).toLocaleString('ru-RU')+' ₽';
const present=v=>String(v??'').trim()!=='';
let flowStep=Number(projectData.step)||0;
function parseProject(s){
 const p={};
 const region=s.match(/(?:регион(?: проекта)?|география|город)\s*[:—-]?\s*([А-Яа-яЁё -]{2,55}?)(?=\s+(?:статус|срок|заявитель|сумма|команда|бюджет|направление)|[\n;,.]|$)/i);
 if(region)p.region=region[1].trim();
 const area=s.match(/направление\s*[:—-]?\s*([^;\n]+)/i)?.[1]||s;
 const patterns=[/социальн/i,/культур|искусств/i,/молод[её]ж/i,/технолог|программное обеспечение|it[- ]|agrotech|датчик/i,/эколог|переработк/i,/образован|обучен/i];
 const idx=patterns.findIndex(r=>r.test(area));if(idx>=0)p.area=demos[idx].area;
 const status=(s.match(/(?:статус(?: заявителя)?|заявитель)\s*[:—-]?\s*([^;\n]+)/i)?.[1]||s).match(/(?:^|[^а-яё])(ооо|нко|ип|физлицо|физическое лицо)(?![а-яё])/i)?.[1];
 if(status)p.status=/физ/i.test(status)?'Физлицо':status.toUpperCase();
 const months=s.match(/(\d{1,3})\s*мес/i);if(months)p.months=months[1];
 for(const [k,re] of Object.entries({request:/запрашиваемая сумма|сумма гранта|запрос(?: гранта)?|необходимо привлечь|требуется финансирование|запрашиваем|грант(?![а-я])/i,cofinance:/софинансирование|собственные средства/i,monthlyPay:/ежемесячный фот|фот(?: в месяц)?|оплата (?:труда|команды) в месяц/i,other:/прочие расходы/i})){
 const m=s.match(new RegExp('(?:'+re.source+')\\s*[:—=-]?\\s*(\\d+(?:[ \\u00a0\\u202f]\\d{3})*(?:[.,]\\d+)?)\\s*(млн|миллион|тыс)?','i'));
 if(m)p[k]=String(Math.round(Number(m[1].replace(/\s/g,'').replace(',','.'))*(m[2]?/тыс/i.test(m[2])?1000:1e6:1)));
 }
 return p;
}
function fromDoc(values,file,s=''){
 const p={name:file.replace(/\.[^.]+$/,''),...parseProject(s+'\n'+values.join('\n'))};
 docKeys.forEach((k,i)=>p[k]=values[i]||'');return p;
}
function flowSave(){
 projectData.step=flowStep;
 if(data.document||docKeys.some(k=>present(projectData[k])))data.document=docKeys.map(k=>projectData[k]||'');
 try{localStorage.setItem(flowKey,JSON.stringify(projectData));save()}catch{toast('Не удалось сохранить данные в браузере')}
}
if(!projectData.schema){
 if(data.document)projectData={...fromDoc(data.document,data.sourceName||''),...projectData};
 if(present(projectData.labor)&&+projectData.months>0)projectData.monthlyPay=String(Math.round(+projectData.labor/+projectData.months));
 projectData.schema=2;flowSave();
}
function clearFlow(){projectData={schema:2};flowStep=0;localStorage.removeItem(flowKey)}
function field(k,p){
 const [title,opt]=specs[k],v=p[k]??'',attr=' name="'+k+'" data-field="'+k+'"';
 let input=Array.isArray(opt)?'<select'+attr+'><option value="">Выберите</option>'+opt.map(x=>'<option '+(x===v?'selected':'')+'>'+x+'</option>').join('')+'</select>':
 docKeys.includes(k)?'<textarea rows="2"'+attr+'>'+esc(v)+'</textarea>':
 '<input'+attr+' value="'+esc(v)+'" '+(typeof opt==='number'?'type="number" step="1" min="'+opt+'"':'')+'>';
 return '<label>'+title+input+'</label>';
}
const grid=(keys,p)=>'<div class="fg">'+keys.map(k=>field(k,p)).join('')+'</div>';
function passportFields(p){
 return '<h3>Параметры для подбора</h3>'+grid(['name',...requiredKeys],p)+'<h3>Команда и бюджет</h3>'+grid(['teamText','monthlyPay','cofinance','other'],p)+'<small>Суммы в рублях. Если софинансирования нет, укажите 0.</small><details '+(p!==projectData?'open':'')+'><summary>Описание и материалы проекта</summary>'+grid(docKeys.filter(k=>k!=='teamText'),p)+'</details>';
}
function reviewUpload(s,name){
 draftName=name;
 const p=fromDoc(draft,name,s);
 modal('Проверьте паспорт','<form id="doc" class="stack"><p>Поиск по тексту файла. Проверьте найденные значения и дополните пропуски. Сохранение заменит текущий проект и его бюджет.</p>'+passportFields(p)+'<button class="primary">Сохранить и подобрать гранты</button></form>',2);
}
function commitUpload(form){
 projectData={schema:2,...Object.fromEntries(new FormData(form))};
 data.sourceName=draftName;data.document=[];flowGo(1);
}
function passport(){return '<div class="panel project-flow" id="project-flow"></div><details id="ecoDemo"><summary>Демо · Паспорт EcoSense</summary>'+ecoPassport()+'</details>'}
function showEco(){const x=$('#ecoDemo');x.open=true;x.scrollIntoView()}
function flowGo(i){flowStep=i;flowSave();go('passport')}
function criteria(g,p=projectData){
 const regions={eco:['Москва','Московская область','Калужская область'],edu:['Москва','Санкт-Петербург']}[g.id];
 const r=String(p.region||'').trim().toLowerCase().replace(/^г\.?\s+/,'').replace('обл.','область');
 return requiredKeys.map(k=>{
 const v=p[k], rule={area:g.area,status:g.status,region:regions?.join(', ')||'Любой регион РФ',months:'до '+g.months+' мес.',request:'до '+money(g.max)}[k];
 const ok=!present(v)?null:k==='region'?(!regions||regions.some(x=>x.toLowerCase()===r)):k==='request'?+v>0&&+v<=g.max:k==='months'?+v>0&&+v<=g.months:v===g[k];
 return {k,ok,rule,value:present(v)?k==='request'?money(v):v:'Нет данных'};
 });
}
function assessment(g){
 const checks=criteria(g),n=checks.filter(c=>c.ok).length;
 return {g,checks,n};
}
function grantCard({g,checks,n}){
 return '<article class="flow-card"><small>'+g.org+'</small><h3>'+g.name+'</h3><b class="score">'+n*20+'% · '+n+' из 5</b><div class="meter"><i style="width:'+n*20+'%"></i></div>'+checks.map(c=>'<div class="criterion"><b class="'+(c.ok?'pass':'warn')+'">'+(c.ok?'✓ Подходит':c.ok===null?'Заполните поле':'Не подходит')+'</b> · '+specs[c.k][0]+'<small>'+esc(c.value)+' → '+c.rule+'</small></div>').join('')+'<button class="'+(n===5?'primary':'secondary')+'" data-pick="'+g.id+'">'+(projectData.grant===g.id?'К бюджету':n===5?'Выбрать грант':'Выбрать грант и проверить ограничения')+'</button></article>';
}
const stepBtn=(i,t,cl='secondary')=>'<button type="button" class="'+cl+'" data-step="'+i+'">'+t+'</button>';
function budget(g){
 const p=projectData,labor=+p.months*+p.monthlyPay||0,income=(+p.request||0)+(+p.cofinance||0),cost=labor+(+p.other||0),diff=income-cost;
 let issues=[];
 if(!g)issues.push([1,'Выберите грант, чтобы проверить условия.']);
 else for(const c of criteria(g))if(!c.ok)issues.push([c.k==='request'?2:0,specs[c.k][0]+' · '+(c.ok===null?'заполните поле':c.k==='request'&&+p.request>g.max?'превышение на '+money(p.request-g.max):c.value+' → '+c.rule)]);
 for(const k of ['cofinance','monthlyPay','other'])if(!present(p[k])||+p[k]<0)issues.push([2,specs[k][0]+' · укажите сумму от 0']);
 if(!present(p.teamText))issues.push([2,'Добавьте роли команды.']);
 if(g&&cost>0&&labor*100>cost*g.share)issues.push([2,'Оплата труда составляет '+(100*labor/cost).toFixed(1)+'% расходов. Лимит '+g.share+'%. Максимум при текущих расходах — '+money(Math.floor(cost*g.share/100))+'.']);
 if(diff)issues.push([2,(diff>0?'Не распределено ':'Не хватает ')+money(Math.abs(diff))]);
 return {labor,income,cost,diff,issues};
}
function feedback(g){
 const {labor,income,cost,issues}=budget(g);
 return '<div class="figures">'+[['Источники',income],['Расходы',cost],['Из них оплата труда',labor]].map(([t,v])=>'<div><small>'+t+'</small><b>'+money(v)+'</b></div>').join('')+'</div>'+(issues.length?'<h3>Что исправить · '+issues.length+'</h3>'+issues.map(([i,t])=>'<div class="fix">'+esc(t)+(i!==flowStep?stepBtn(i,['К паспорту','К грантам','К бюджету'][i],'link'):'')+'</div>').join(''):'<b class="pass">Все 5 критериев совпали. Бюджет сходится и укладывается в демо-лимиты.</b>');
}
function flowRender(){
 const el=$('#project-flow');if(!el)return;
 const p=projectData,g=demos.find(x=>x.id===p.grant);
 const missing=requiredKeys.filter(k=>!present(p[k]));
 const notice='<small>Учебные условия. Совпадение показывает долю выполненных критериев, а не вероятность одобрения.</small>';
 let body='';
 if(flowStep===0)body='<h2>Мой проект</h2>'+primary('upload','Загрузить презентацию','Upload')+'<form class="stack" id="manual">'+passportFields(p)+'<button class="primary">Подобрать гранты</button></form>'+link('removeDoc','Удалить мой проект');
 if(flowStep===1)body='<h2>Подбор грантов</h2>'+notice+(missing.length?'<div class="flow-notice">Для полной проверки заполните поля «'+missing.map(k=>specs[k][0]).join('», «')+'». Каждый критерий даёт 20%.</div>':'')+stepBtn(0,missing.length?'Дополнить паспорт':'Изменить паспорт')+'<div class="fg">'+demos.map(assessment).sort((a,b)=>b.n-a.n).map(grantCard).join('')+'</div>';
 if(flowStep>=2){
 body='<h2>'+(flowStep===2?'Бюджет проекта':'Итог проверки')+'</h2>'+notice+(g?'<h3 id="grantTitle">'+g.name+' · '+assessment(g).n*20+'%</h3><small>До '+money(g.max)+' · Оплата труда до '+g.share+'% расходов</small>':'')+stepBtn(1,g?'Сравнить гранты':'Выбрать грант');
 const keys=['months','teamText','monthlyPay','other','request','cofinance'];
 body+=flowStep===2?'<form class="stack" id="financeFlow">'+grid(keys,p)+'<div id="flow-warnings" aria-live="polite"></div><button class="primary">Проверить итог</button></form>':
 '<div class="fg">'+['area','status','region',...keys].map(k=>'<div><small>'+specs[k][0]+'</small><b>'+(!present(p[k])?'Не указано':specs[k][1]===0||k==='request'?money(p[k]):esc(p[k]))+'</b></div>').join('')+'</div><div id="flow-warnings"></div>'+stepBtn(2,'Изменить бюджет')+primary('exportFlow','Скачать итог · TXT');
 }
 el.innerHTML='<div class="flow-stepper">'+['Паспорт','Гранты','Финансы','Итог'].map((t,i)=>stepBtn(i,(i+1)+'. '+t,i===flowStep?'current':'')).join('')+'</div>'+(flowStep?'<b>'+esc(p.name||'Мой проект')+'</b>':'')+body+(data.document?'<details><summary>Оценка описания · MB Hub и ОСП</summary>'+evaluation()+'</details>':'');
 refreshBudget();
}
function refreshBudget(){const out=$('#flow-warnings');const g=demos.find(x=>x.id===projectData.grant);if(out)out.innerHTML=feedback(g);if(g&&$('#grantTitle'))$('#grantTitle').textContent=g.name+' · '+assessment(g).n*20+'%'}
function updateField(e){
 const x=e.target,k=x.dataset.field;if(!k||!x.closest('#project-flow'))return;
 projectData[k]=x.value;flowSave();refreshBudget();
}
for(const ev of ['input','change'])document.addEventListener(ev,updateField);
document.addEventListener('submit',e=>{
 if(['manual','financeFlow'].includes(e.target.id)){
 Object.assign(projectData,Object.fromEntries(new FormData(e.target)));flowGo(e.target.id==='manual'?1:3)
 }
});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.a==='exportFlow')download('Angelina-project.txt',exportSummary());
 if(b.dataset.step==null&&!b.dataset.pick)return;
 const form=$('#project-flow form');if(form&&!form.reportValidity())return;
 if(b.dataset.pick){projectData.grant=b.dataset.pick;flowGo(2)}else flowGo(+b.dataset.step);
});
const baseRender=render;
render=function(){baseRender();if(page==='passport')flowRender()};
function sampleFlow(){
 const txt=`Продукт: сервис мониторинга оборудования
Стадия: MVP
Команда: инженер и разработчик
Клиенты: производственные предприятия
Направление: Технологии
Статус заявителя: ООО
Регион: Москва
Срок: 6 месяцев
Запрос гранта: 1 300 000 ₽
Софинансирование: 100 000 ₽
Оплата команды в месяц: 100 000 ₽
Прочие расходы: 700 000 ₽`;
 extract(new File([txt],'Демо · Датчик.txt',{type:'text/plain'}));
}
function exportSummary(){
 const p=projectData,g=demos.find(x=>x.id===p.grant),b=budget(g);
 return ['Ангелина AI · Учебная проверка',p.name||'Мой проект',g?g.name+' · '+assessment(g).n*20+'%':'Грант не выбран',
 ...['area','status','region','months','teamText','monthlyPay','request','cofinance','other'].map(k=>specs[k][0]+': '+(p[k]||'—')),
 'Источники: '+money(b.income),'Расходы: '+money(b.cost),'Оплата труда: '+money(b.labor),
 ...(b.issues.length?b.issues.map(x=>x[1]):['Бюджет сходится, все учебные критерии выполнены.'])].join('\n');
}
