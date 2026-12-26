const prompts=["Привет! Я Ангелина. Расскажете, что придумали? Если уже есть презентация, давайте начнём с неё.", "Загрузите презентацию. Если её пока нет, можно открыть пример.", "Проверьте, как описан ваш продукт.", "Уже выбрали программу? Сверьте условия и поставьте напоминание.", "Сколько вы заработали за месяц? А сколько потратили?", "Когда вам заплатят клиенты? Сравните эти даты со сроками ваших платежей.", "Кто получит деньги и когда? Начните с этих двух вопросов.", "Начните с команд, которым нужна помощь.", "Какие требования можно объединить? Для начала соберите договоры и акты."]
const labels=['Голосовое приветствие','Как начать разбор','Что проверить в паспорте','Как не пропустить срок','Как заполнить финмодель','Как проверить платежи','Что уточнить до выпуска','Как выбрать команду',"Как подготовиться к объединению требований"]
Object.assign(prompts,{"5": "Попробуйте изменить процент в последнем поле. Видите, как меняется остаток?", "9": "Давайте выберем цель для пилота. Для начала решите, какой результат вы хотите получить.", "10": "Хватит ли денег на месяц? Что будет, если оплата придёт через неделю?", "11": "Ищете деньги на испытания? Откройте карточку гранта и проверьте условия участия.", "12": "Готовы выступить? Начните с проблемы клиента и покажите ваше решение.", "13": "Вам нужен первый клиент? Посмотрите, как программа поможет провести пилот.", "14": "Здесь можно найти партнёра для испытаний. Начните с задачи, которую он хочет решить.", "15": "Хотите помогать другим командам? Посмотрите, чему можно научиться в школе трекеров.", "16": "Сколько стоит ваш пилот? Включите в смету оборудование и монтаж.", "17": "У вас три минуты. Покажите, как работает продукт, и задайте экспертам один вопрос.", "18": "С кем вы хотите провести тест? Опишите, что вы хотите проверить.", "19": "Предложите партнёру план полива. Сколько воды вы сможете сэкономить?", "20": "Вспомните один проект. С какой проблемой к вам пришла команда? Как вы ей помогли?"})
labels.push('Как выбрать цель пилота','Как проверить запас денег','Как выбрать грант','Как подготовиться к питчу','Когда нужен акселератор','Как найти партнёра','Кому подойдёт обучение','Смета для гранта «Пилот»','Три минуты на выступление','План испытаний','Предложение для теплицы','Пример для школы трекеров')
function listenButton(i){
 if(i==null)return ''
 return '<button type="button" class="voice listen" data-a="voice'+i+'" aria-pressed="false">'+ico('Mic',30)+'<span>'+(i?'Подсказка Ангелины':'Послушать Ангелину')+'<small>'+labels[i]+'</small></span></button>'
}
let currentGuide
function stopGuide(){
 const a=currentGuide
 if(!a)return
 currentGuide=null
 a.player.pause()
 a.button.innerHTML=a.html
 a.button.setAttribute('aria-pressed','false')
}
function playGuide(button,i){
 const same=currentGuide?.button===button
 stopGuide()
 if(same)return
 const player=new Audio('audio/guide'+i+'.mp3?v=8')
 currentGuide={player,button,html:button.innerHTML}
 button.setAttribute('aria-pressed','true')
 button.innerHTML=ico('Pause',30)+'<span>Остановить<small>'+labels[i]+'</small></span>'
 player.onended=()=>{if(currentGuide?.player===player)stopGuide()}
 const fail=()=>{
 if(currentGuide?.player!==player)return
 stopGuide()
 const p=document.createElement('p')
 p.className='spoken-text'
 p.setAttribute('role','status')
 p.textContent=prompts[i]
 if(!button.nextElementSibling?.matches('.spoken-text'))button.after(p)
 }
 player.onerror=fail
 player.play().catch(fail)
}
dlg.addEventListener('close',()=>{if(currentGuide&&dlg.contains(currentGuide.button))stopGuide()})
window.addEventListener('pagehide',stopGuide)
new MutationObserver(()=>{if(currentGuide&&!currentGuide.button.isConnected)stopGuide()}).observe(document.body,{childList:true,subtree:true})
