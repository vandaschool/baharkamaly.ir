'use strict';
(() => {
  const menuButton=document.querySelector('[data-menu-toggle]');
  const menu=document.querySelector('[data-menu]');
  if(menuButton&&menu){
    const closeMenu=()=>{menu.dataset.open='false';menuButton.setAttribute('aria-expanded','false');};
    menuButton.addEventListener('click',()=>{const open=menu.dataset.open!=='true';menu.dataset.open=String(open);menuButton.setAttribute('aria-expanded',String(open));});
    menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
    document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
    document.addEventListener('click',e=>{if(!menu.contains(e.target)&&!menuButton.contains(e.target))closeMenu();});
  }
  const listing=document.getElementById('journal-list');
  if(listing && document.getElementById('journal-search')){
    const search=document.getElementById('journal-search');
    const filters=[...document.querySelectorAll('[data-filter]')];
    const items=[...listing.querySelectorAll('[data-article]')];
    const empty=document.getElementById('journal-empty');
    let category='all';
    const update=()=>{
      const phrase=(search.value||'').trim().toLocaleLowerCase('fa');
      let found=0;
      items.forEach(item=>{const visible=(category==='all'||item.dataset.category===category)&&item.textContent.toLocaleLowerCase('fa').includes(phrase);item.hidden=!visible;if(visible)found++;});
      empty.hidden=found>0;
    };
    filters.forEach(btn=>btn.addEventListener('click',()=>{category=btn.dataset.filter;filters.forEach(x=>x.setAttribute('aria-pressed',String(x===btn)));update();}));
    search.addEventListener('input',update);update();
  }
  const app=document.getElementById('discovery-app');
  if(!app)return;
  const intro=app.querySelector('[data-exercise-intro]');
  const form=app.querySelector('[data-exercise-form]');
  const result=app.querySelector('[data-exercise-result]');
  const progress=app.querySelector('[data-progress]');
  const progressLabel=app.querySelector('[data-progress-label]');
  const questionTitle=app.querySelector('[data-question]');
  const answer=app.querySelector('[data-answer]');
  const back=app.querySelector('[data-back]');
  const next=app.querySelector('[data-next]');
  const skip=app.querySelector('[data-skip]');
  const answerList=app.querySelector('[data-answer-list]');
  const sharedQuestions=[
    'کدام کارها آن‌قدر برایت جذاب‌اند که گذشت زمان را کمتر متوجه می‌شوی؟',
    'چه موضوعی هست که دوست داری بیشتر درباره‌اش یاد بگیری؟',
    'آخرین باری که از انجام کاری احساس رضایت کردی، چه اتفاقی افتاده بود؟',
    'دوست داری اطرافیانت تو را با چه ویژگی‌هایی بشناسند؟',
    'اگر قرار باشد یک تجربه تازه امتحان کنی، چه چیزی انتخاب می‌کنی؟'
  ];
  const questionSets={'13-15':sharedQuestions,'16-18':sharedQuestions};
  let age=null,index=0;let responses=Array(5).fill('');
  const show=(part)=>{intro.hidden=part!=='intro';form.hidden=part!=='form';result.hidden=part!=='result';};
  const paint=()=>{
    const questions=questionSets[age];
    questionTitle.textContent=questions[index];answer.value=responses[index];
    progress.style.width=`${((index+1)/5)*100}%`;
    progressLabel.textContent=`پرسش ${index+1} از ۵`;
    back.disabled=index===0;
    next.textContent=index===4?'ببینم چه چیزهایی درباره خودم نوشتم':'بعدی';
    answer.focus();
  };
  const escapeHtml=(s)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
  const finish=()=>{
    answerList.innerHTML=questionSets[age].map((q,i)=>`<li><strong>${i+1}. ${escapeHtml(q)}</strong><span>${escapeHtml(responses[i].trim()||'فعلاً پاسخی نوشته نشده است.')}</span></li>`).join('');
    // Reflective follow-ups, no scoring, no server transmission.
    let followUp=result.querySelector('[data-reflection]');
    if(!followUp){followUp=document.createElement('div');followUp.dataset.reflection='';followUp.className='notice';followUp.innerHTML='<strong>برای فکرکردن بیشتر</strong><ul class="numberless"><li>در پاسخ‌هایت چه موضوعی بیشتر تکرار شده است؟</li><li>کدام علاقه یا مهارت را می‌توانی همین هفته با یک تجربه کوچک بررسی کنی؟</li><li>اگر بعداً نظرت تغییر کرد، چه چیز تازه‌ای یاد گرفته‌ای؟</li></ul>';answerList.insertAdjacentElement('afterend',followUp);}
    const pathLink=app.querySelector('[data-related-path]');
    if(pathLink)pathLink.href=age==='16-18'?'teen-16-18.html':'teen-13-15.html';
    show('result');result.querySelector('h2').focus();
  };
  app.querySelectorAll('[data-age]').forEach(btn=>btn.addEventListener('click',()=>{age=btn.dataset.age;index=0;responses=Array(5).fill('');show('form');paint();}));
  next.addEventListener('click',()=>{responses[index]=answer.value.slice(0,1200);if(index===4)finish();else{index++;paint();}});
  skip.addEventListener('click',()=>{responses[index]='';if(index===4)finish();else{index++;paint();}});
  back.addEventListener('click',()=>{responses[index]=answer.value.slice(0,1200);if(index>0){index--;paint();}});
  app.querySelector('[data-download]').addEventListener('click',()=>{
    const data=`یادداشت شخصی من برای تأمل — بهار کمالی\nگروه سنی: ${age}\n\n`+questionSets[age].map((q,i)=>`${i+1}. ${q}\n${responses[i].trim()||'(بدون پاسخ)'}\n`).join('\n')+'\nاین یادداشت یک تمرین تأملی است؛ آزمون یا تشخیص نیست.\n';
    const blob=new Blob(['\ufeff',data],{type:'text/plain;charset=utf-8'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');a.href=url;a.download='yaddasht-khodshenasi.txt';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1200);
  });
  app.querySelector('[data-restart]').addEventListener('click',()=>{age=null;index=0;responses=Array(5).fill('');show('intro');app.querySelector('[data-exercise-intro] h2').focus();});
  show('intro');
})();
