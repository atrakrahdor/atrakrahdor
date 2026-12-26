(function(){
'use strict';
var API='https://ynbtegberxjesxvjevoi.supabase.co/functions/v1/atrak-news-engine';
var FALLBACK='assets/images/atrak-social-preview.jpg';
var state={items:[],runs:[],counts:{},settings:{},filter:'all',selectedId:null,loading:false};
var root=null,button=null;
function adminOn(){try{return typeof window.atrakIsAdminNow==='function'&&window.atrakIsAdminNow()===true}catch(e){return false}}
function writeHeaders(){
 if(typeof window.getSupabaseWriteHeaders!=='function')throw new Error('اتصال امن مدیریت در دسترس نیست؛ دوباره وارد مدیریت شوید.');
 var h=window.getSupabaseWriteHeaders()||{};
 if(!h.apikey)throw new Error('کلید اتصال مدیریت پیدا نشد.');
 h['Content-Type']='application/json';
 return h;
}
async function call(action,data){
 if(!adminOn())throw new Error('برای مدیریت اخبار باید وارد حساب مدیریت باشید.');
 var response=await fetch(API,{method:'POST',headers:writeHeaders(),body:JSON.stringify(Object.assign({action:action},data||{})),cache:'no-store'});
 var raw=await response.text(),payload={};
 try{payload=raw?JSON.parse(raw):{}}catch(e){throw new Error('پاسخ سرور قابل‌خواندن نیست.')}
 if(!response.ok||payload.ok!==true)throw new Error(payload.error||('خطای سرور: '+response.status));
 return payload.data;
}
function el(tag,cls,txt){var node=document.createElement(tag);if(cls)node.className=cls;if(txt!==undefined)node.textContent=txt;return node}
function faDate(value){
 if(!value)return 'زمان نامشخص';
 var d=new Date(value);if(Number.isNaN(d.getTime()))return String(value);
 try{return new Intl.DateTimeFormat('fa-IR',{dateStyle:'medium',timeStyle:'short'}).format(d)}catch(e){return d.toLocaleString()}
}
function statusLabel(s){return ({draft:'آماده انتشار',needs_ai:'در صف پردازش',published:'منتشرشده',rejected:'ردشده',error:'نیازمند بررسی'})[s]||s||'نامشخص'}
function setMessage(message,type){
 var box=root&&root.querySelector('[data-news-engine-message]');if(!box)return;
 box.textContent=message||'';box.className='anie-message'+(type?' is-'+type:'');box.hidden=!message;
}
function renderStats(){
 var box=root.querySelector('[data-news-engine-stats]');box.replaceChildren();
 var data=[
  ['همه خبرها',state.counts.all||0,'all'],
  ['آماده انتشار',state.counts.draft||0,'draft'],
  ['نیازمند پردازش',state.counts.needs_ai||0,'needs_ai'],
  ['خطای پردازش',state.counts.error||0,'error'],
  ['منتشرشده',state.counts.published||0,'published']
 ];
 data.forEach(function(row){
  var card=el('button','anie-stat'+(state.filter===row[2]?' is-active':''));card.type='button';card.dataset.filter=row[2];
  card.append(el('span','anie-stat-value',String(row[1])));card.append(el('span','anie-stat-label',row[0]));box.append(card);
 });
}
function visibleItems(){return state.filter==='all'?state.items:state.items.filter(x=>x.status===state.filter)}
function renderList(){
 var box=root.querySelector('[data-news-engine-list]');box.replaceChildren();
 var items=visibleItems();
 if(!items.length){box.append(el('div','anie-empty','در این دسته خبری وجود ندارد. برای دریافت تازه‌ترین اخبار وزارت، دکمهٔ «دریافت اخبار جدید» را بزنید.'));return}
 items.forEach(function(item){
  var card=el('button','anie-item'+(state.selectedId===item.id?' is-selected':''));card.type='button';card.dataset.id=item.id;
  var image=el('img','anie-item-image');image.loading='lazy';image.alt='تصویر خبر';image.src=item.cover_image_url||item.source_image_url||FALLBACK;image.onerror=function(){this.onerror=null;this.src=FALLBACK};
  var body=el('span','anie-item-body');
  body.append(el('strong','anie-item-title',item.ai_title||item.original_title||'خبر بدون عنوان'));
  body.append(el('span','anie-item-meta',(item.ai_category||'دسته‌بندی نشده')+' · '+statusLabel(item.status)));
  body.append(el('span','anie-item-date',faDate(item.source_published_at||item.collected_at||item.created_at)));
  card.append(image,body);box.append(card);
 });
}
function renderRuns(){
 var box=root.querySelector('[data-news-engine-runs]');box.replaceChildren();
 if(!state.runs.length){box.append(el('p','anie-muted','هنوز گزارشی از اجرای سامانه ثبت نشده است.'));return}
 state.runs.slice(0,8).forEach(function(run){
  var row=el('div','anie-run');
  row.append(el('strong','',run.status==='success'?'موفق':run.status==='partial'?'نیمه‌کامل':run.status==='error'?'خطا':'در حال اجرا'));
  row.append(el('span','',faDate(run.started_at)));
  row.append(el('span','',String(run.posts_found||0)+' خبر بررسی · '+String(run.drafts_created||0)+' پیش‌نویس · '+String(run.duplicates_skipped||0)+' تکراری'));
  if(run.error_message)row.append(el('small','anie-run-error',run.error_message));
  box.append(row);
 });
}
function clearEditor(){
 state.selectedId=null;
 var editor=root.querySelector('[data-news-engine-editor]');
 editor.classList.add('is-empty');
 editor.innerHTML='<div class="anie-empty-editor"><span class="anie-empty-icon">✦</span><strong>یک خبر را انتخاب کنید</strong><small>پیش‌نویس را ببینید، ویرایش کنید و پس از بررسی منتشر کنید.</small></div>';
}
function currentItem(){return state.items.find(x=>x.id===state.selectedId)||null}
function makeField(label,name,value,tag){
 var wrap=el('label','anie-field');wrap.append(el('span','anie-field-label',label));
 var control=tag==='textarea'?el('textarea','anie-input'):el('input','anie-input');
 control.name=name;if(tag!=='textarea')control.type='text';control.value=value||'';wrap.append(control);return wrap;
}
function renderEditor(item){
 if(!item){clearEditor();return}
 state.selectedId=item.id;
 var editor=root.querySelector('[data-news-engine-editor]');editor.classList.remove('is-empty');editor.replaceChildren();
 var head=el('div','anie-editor-head');
 var tit=el('div','');tit.append(el('span','anie-eyebrow','پیش‌نویس خبری'),el('h3','',item.ai_title||item.original_title||'خبر جدید'));
 head.append(tit,el('span','anie-status anie-status-'+item.status,statusLabel(item.status)));editor.append(head);
 var source=el('div','anie-source-box');
 source.append(el('strong','','منبع رسمی'));
 source.append(el('span','',item.source_name||'وزارت آموزش و پرورش'));
 var sourceLink=el('a','',item.source_url||item.source_post_url||'مشاهده منبع');sourceLink.href=item.source_url||item.source_post_url||'#';sourceLink.target='_blank';sourceLink.rel='noopener noreferrer';source.append(sourceLink);
 if(item.source_published_at)source.append(el('small','', 'تاریخ منبع: '+faDate(item.source_published_at)));
 editor.append(source);
 var original=el('details','anie-original');var sum=el('summary','','متن دریافت‌شده از منبع');original.append(sum,el('p','',item.original_text||'متن منبع ثبت نشده است.'));editor.append(original);
 var form=el('div','anie-form');form.dataset.editorForm='true';
 form.append(makeField('عنوان خبر','ai_title',item.ai_title||item.original_title));
 form.append(makeField('خلاصه خبر','ai_summary',item.ai_summary,'textarea'));
 var cat=el('label','anie-field');cat.append(el('span','anie-field-label','دسته‌بندی'));
 var select=el('select','anie-input');select.name='ai_category';
 ['اخبار وزارت','امور مدارس','دانش‌آموزان','امتحانات و ارزشیابی','معلمان','فرهنگی و پرورشی','مسابقات و رویدادها','فناوری آموزشی','سایر'].forEach(function(x){var o=el('option','',x);o.value=x;if(x===(item.ai_category||'اخبار وزارت'))o.selected=true;select.append(o)});cat.append(select);form.append(cat);
 form.append(makeField('متن کامل خبر','ai_content',item.ai_content||item.original_text,'textarea'));
 form.append(makeField('برچسب‌ها (با ویرگول جدا کنید)','ai_tags',(item.ai_tags||[]).join('، ')));
 var importance=el('label','anie-field');importance.append(el('span','anie-field-label','اهمیت خبر'));
 var imp=el('select','anie-input');imp.name='ai_importance';
 ['۱ · عادی','۲ · معمولی','۳ · مهم','۴ · خیلی مهم','۵ · فوری'].forEach(function(v,i){var o=el('option','',v);o.value=String(i+1);if(Number(item.ai_importance||2)===i+1)o.selected=true;imp.append(o)});importance.append(imp);form.append(importance);
 form.append(makeField('نشانی تصویر (در صورت نیاز به تغییر)','cover_image_url',item.cover_image_url||item.source_image_url||''));
 var notes=el('div','anie-note');notes.textContent=item.ai_error?'خطای پردازش: '+item.ai_error:'منبع اصلی و متن اولیه برای مقایسه در بخش بالای فرم موجود است.';form.append(notes);
 editor.append(form);
 var actions=el('div','anie-editor-actions');
 function button(label,cls,action){var b=el('button',cls,label);b.type='button';b.dataset.action=action;return b}
 actions.append(button('ذخیره تغییرات','anie-btn anie-btn-secondary','save'));
 actions.append(button('تلاش دوباره با هوش مصنوعی','anie-btn anie-btn-ghost','retry'));
 actions.append(button('رد کردن خبر','anie-btn anie-btn-danger','reject'));
 actions.append(button('تأیید و انتشار','anie-btn anie-btn-primary','publish'));
 editor.append(actions);
 var preview=el('div','anie-image-preview');
 var img=el('img','');img.alt='پیش‌نمایش تصویر';img.src=item.cover_image_url||item.source_image_url||FALLBACK;img.onerror=function(){this.onerror=null;this.src=FALLBACK};preview.append(img,el('span','',item.cover_image_kind==='source'?'تصویر دریافت‌شده از منبع':'تصویر پیش‌فرض؛ در صورت نبود تصویر رسمی'));editor.append(preview);
}
function getEditorPayload(){
 var form=root.querySelector('[data-editor-form]');if(!form)throw new Error('فرم ویرایش در دسترس نیست.');
 var payload={};
 ['ai_title','ai_summary','ai_content','ai_category','cover_image_url'].forEach(function(key){var field=form.querySelector('[name="'+key+'"]');payload[key]=field?field.value.trim():''});
 var tags=form.querySelector('[name="ai_tags"]');payload.ai_tags=tags?tags.value.split(/[،,]/).map(x=>x.trim()).filter(Boolean):[];
 var importance=form.querySelector('[name="ai_importance"]');payload.ai_importance=importance?Number(importance.value):2;
 return payload;
}
async function reload(selectId){
 state.loading=true;setMessage('در حال دریافت فهرست خبرها…','info');
 try{
  var data=await call('list');state.items=data.items||[];state.runs=data.runs||[];state.counts=data.counts||{};state.settings=data.settings||{};
  renderStats();renderList();renderRuns();
  var target=selectId||state.selectedId;var item=target&&state.items.find(x=>x.id===target);
  if(item)renderEditor(item);else if(!state.selectedId||!state.items.some(x=>x.id===state.selectedId))clearEditor();
  setMessage('اطلاعات با موفقیت به‌روز شد.','success');
 }catch(e){setMessage(e.message||'دریافت خبرها ناموفق بود.','error')}
 finally{state.loading=false}
}
function buildPanel(){
 if(root)return root;
 root=el('div','anie-overlay');root.id='atrakNewsEngineOverlay';root.hidden=true;
 root.innerHTML='<div class="anie-dialog" role="dialog" aria-modal="true" aria-labelledby="anieTitle"><header class="anie-header"><div class="anie-brand"><span class="anie-brand-icon">✦</span><div><span class="anie-eyebrow">ATRAK · INTELLIGENT NEWSROOM</span><h2 id="anieTitle">تحریریه هوشمند اترک</h2><p>گردآوری رسمی، آماده‌سازی هوشمند، انتشار با تأیید مدیر</p></div></div><div class="anie-header-actions"><button type="button" class="anie-btn anie-btn-ghost" data-action="refresh">به‌روزرسانی</button><button type="button" class="anie-close" data-action="close" aria-label="بستن">×</button></div></header><div class="anie-toolbar"><div class="anie-source-status"><span class="anie-live-dot"></span><span>منبع اصلی: روابط عمومی رسمی وزارت آموزش‌وپرورش</span><a href="https://t.me/irimedu" target="_blank" rel="noopener noreferrer">مشاهده کانال رسمی ↗</a></div><div class="anie-toolbar-actions"><button type="button" class="anie-btn anie-btn-primary" data-action="collect">دریافت اخبار جدید</button><span class="anie-interval-note">اجرای دستی؛ زمان‌بندی خودکار هنوز تأیید نشده</span></div></div><div class="anie-message" data-news-engine-message hidden></div><div class="anie-stats" data-news-engine-stats></div><div class="anie-content-grid"><section class="anie-list-pane"><div class="anie-section-heading"><div><h3>صف خبرها</h3><p>خبرهای دریافت‌شده و پیش‌نویس‌های آماده انتشار</p></div><span class="anie-count" data-news-engine-count>۰ خبر</span></div><div class="anie-list" data-news-engine-list></div><div class="anie-history"><h4>گزارش آخرین اجراها</h4><div data-news-engine-runs></div></div></section><aside class="anie-editor-pane is-empty" data-news-engine-editor><div class="anie-empty-editor"><span class="anie-empty-icon">✦</span><strong>یک خبر را انتخاب کنید</strong><small>پیش‌نویس را ببینید، ویرایش کنید و پس از بررسی منتشر کنید.</small></div></aside></div><footer class="anie-footer"><span>هیچ خبری بدون تأیید مدیر منتشر نمی‌شود.</span><span>اخبار رسمی · جلوگیری از تکرار · بازبینی انسانی</span></footer></div>';
 document.body.append(root);
 root.addEventListener('click',handleClick);
 root.addEventListener('change',function(e){if(e.target&&e.target.dataset.filter){state.filter=e.target.dataset.filter;renderStats();renderList()}});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&root&&!root.hidden)closePanel()});
 return root;
}
function openPanel(){
 if(!adminOn()){alert('ابتدا وارد مدیریت سایت شوید.');return}
 buildPanel();root.hidden=false;document.body.classList.add('anie-lock');reload();
}
function closePanel(){if(root)root.hidden=true;document.body.classList.remove('anie-lock')}
async function handleClick(e){
 var filter=e.target.closest('[data-filter]');if(filter){state.filter=filter.dataset.filter;renderStats();renderList();return}
 var card=e.target.closest('.anie-item');if(card){var it=state.items.find(x=>x.id===card.dataset.id);if(it)renderEditor(it);renderList();return}
 var btn=e.target.closest('[data-action]');if(!btn)return;
 var action=btn.dataset.action;
 if(action==='close'){closePanel();return}
 if(action==='refresh'){await reload();return}
 if(action==='collect'){
  btn.disabled=true;btn.textContent='در حال دریافت…';setMessage('در حال بررسی منابع رسمی وزارت و آماده‌سازی خبرهای تازه…','info');
  try{var result=await call('collect');await reload();setMessage('گردآوری پایان یافت: '+(result.posts_found||0)+' خبر بررسی شد، '+(result.drafts_created||0)+' پیش‌نویس آماده شد، '+(result.duplicates_skipped||0)+' مورد تکراری بود.',result.status==='success'?'success':'error');}
  catch(err){setMessage(err.message||'گردآوری اخبار ناموفق بود.','error')}
  finally{btn.disabled=false;btn.textContent='دریافت اخبار جدید'}return;
 }
 var item=currentItem();if(!item){setMessage('ابتدا یک خبر را از فهرست انتخاب کنید.','error');return}
 if(action==='save'||action==='publish'){
  try{
   var payload=getEditorPayload();
   await call('update',Object.assign({id:item.id},payload));
   if(action==='publish'){
    if(!confirm('این خبر پس از تأیید شما در بخش اخبار عمومی اترک منتشر شود؟')){await reload(item.id);return}
    await call('publish',{id:item.id});
    setMessage('خبر با موفقیت به اخبار عمومی اترک منتقل شد.','success');
   }else setMessage('تغییرات پیش‌نویس ذخیره شد.','success');
   await reload(item.id);
  }catch(err){setMessage(err.message||'ذخیره یا انتشار ناموفق بود.','error')}
  return;
 }
 if(action==='retry'){
  btn.disabled=true;btn.textContent='در حال پردازش…';
  try{await call('retry_ai',{id:item.id});await reload(item.id);setMessage('پیش‌نویس دوباره با هوش مصنوعی آماده شد.','success')}
  catch(err){setMessage(err.message||'پردازش دوباره ناموفق بود.','error')}
  finally{btn.disabled=false;btn.textContent='تلاش دوباره با هوش مصنوعی'}return;
 }
 if(action==='reject'){
  if(!confirm('این خبر از صف انتشار رد شود؟'))return;
  try{await call('reject',{id:item.id});state.selectedId=null;await reload();setMessage('خبر از صف انتشار خارج شد.','success')}
  catch(err){setMessage(err.message||'رد خبر ناموفق بود.','error')}return;
 }
}
function syncAdminButton(){
 var bar=document.getElementById('adminBanner');if(!bar)return;
 var slot=bar.querySelector(':scope > div')||bar;
 if(!button){button=el('button','anie-admin-trigger','✦ اخبار هوشمند');button.type='button';button.addEventListener('click',openPanel)}
 if(!button.isConnected||button.parentElement!==slot)slot.append(button);
 button.hidden=!adminOn();
 if(root&&!root.hidden&&!adminOn())closePanel();
}
function init(){
 syncAdminButton();
 var bar=document.getElementById('adminBanner');
 if(bar&&typeof MutationObserver!=='undefined'){new MutationObserver(syncAdminButton).observe(bar,{attributes:true,attributeFilter:['style','class'],childList:true,subtree:false})}
 if(typeof window.toggleAdmin==='function'&&!window.toggleAdmin.__anieWrapped){
  var original=window.toggleAdmin;
  var wrapped=function(){var r=original.apply(this,arguments);setTimeout(syncAdminButton,60);return r};
  wrapped.__anieWrapped=true;window.toggleAdmin=wrapped;
 }
 setTimeout(syncAdminButton,500);setTimeout(syncAdminButton,1500);setTimeout(syncAdminButton,3500);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.openAtrakNewsIntelligence=openPanel;
})();