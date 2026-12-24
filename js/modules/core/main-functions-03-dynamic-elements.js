/* js/main-functions-03-dynamic-elements.js */
/*
 * Automatically split from js/main.js.
 * Top-level function declarations are preloaded to preserve classic-script hoisting.
 * Keep these files in the order defined by index.html.
 */

function saveAtrakDynamicElements(items, sync=true){
    const safe = Array.isArray(items) ? items : [];
    localStorage.setItem(ATRAK_DYNAMIC_STORAGE_KEY, JSON.stringify(safe));
    if(sync && typeof syncStateToCloud === 'function') syncStateToCloud();
}

function getAtrakDynamicView(){
    return (typeof state !== 'undefined' && state.currentView) ? state.currentView : 'home';
}

function createAtrakDynamicId(){
    return 'dyn-' + Date.now() + '-' + Math.random().toString(36).slice(2,9);
}

function escDyn(v){
    return String(v ?? '')
        .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
        .replace(/"/g,'&quot;').replace(/'/g,'&#039;');
}

function dynIsAutoColor(v, legacyDefault){
    const x = String(v || '').trim().toLowerCase();
    return !x || x === legacyDefault;
}

function safeDynColor(v, fallback=''){
    const x=String(v||'').trim();
    return /^#[0-9a-fA-F]{6}$/.test(x) || /^#[0-9a-fA-F]{3}$/.test(x) ? x : fallback;
}

function clampDyn(v,min,max){
    const n=Number(v);
    return Number.isFinite(n) ? Math.max(min,Math.min(max,n)) : min;
}

function normalizeDynamicItem(item){
    const x={...item};
    x.x=Math.max(0,Number(x.x)||0); x.y=Math.max(0,Number(x.y)||0);
    x.w=Math.max(70,Number(x.w)||240); x.h=Math.max(45,Number(x.h)||120);
    x.opacity=clampDyn(x.opacity==null?1:x.opacity,0.05,1);
    return x;
}

function openDynamicElementMenu(){
    if(!state.isAdmin) return;
    let menu=document.getElementById('atrakDynamicElementMenu');
    if(!menu){
        menu=document.createElement('div'); menu.id='atrakDynamicElementMenu';
        menu.className='atrak-dynamic-menu'; document.body.appendChild(menu);
    }
    menu.innerHTML=`
      <div class="atrak-dynamic-menu-card">
        <button type="button" onclick="closeDynamicElementMenu()" style="float:left;border:0;border-radius:50%;width:34px;height:34px;cursor:pointer;font-size:20px;">×</button>
        <h2 style="margin:0;color:var(--primary-purple);">افزودن عنصر به صفحه</h2>
        <p style="color:var(--text-muted);font-size:13px;margin:7px 0 0;">هر عنصر بعد از افزودن قابل جابه‌جایی، تغییر اندازه و ویرایش است.</p>
        <div class="atrak-dynamic-menu-grid">
          <button class="atrak-dynamic-menu-btn" onclick="startDynamicCreate('box')" type="button">▣<br>کادر</button>
          <button class="atrak-dynamic-menu-btn" onclick="startDynamicCreate('image')" type="button">▧<br>تصویر</button>
          <button class="atrak-dynamic-menu-btn" onclick="startDynamicCreate('table')" type="button">▤<br>جدول</button>
          <button class="atrak-dynamic-menu-btn" onclick="startDynamicCreate('icon')" type="button">✦<br>آیکون</button>
          <button class="atrak-dynamic-menu-btn" onclick="startDynamicCreate('text')" type="button">T<br>متن</button>
        </div>
      </div>`;
    menu.style.display='flex';
}

function closeDynamicElementMenu(){const m=document.getElementById('atrakDynamicElementMenu');if(m)m.style.display='none';}

function startDynamicCreate(type){
    closeDynamicElementMenu();
    if(type==='box'||type==='text') return openDynamicForm(type);
    if(type==='image') return openDynamicImageForm();
    if(type==='table') return openDynamicTableForm();
    if(type==='icon') return openDynamicIconPicker();
}

function ensureDynamicLayer(){
    const host=document.getElementById('mainAppContent'); if(!host)return null;
    host.classList.add('atrak-dynamic-host');
    let layer=host.querySelector(':scope > .atrak-dynamic-layer');
    if(!layer){layer=document.createElement('div');layer.className='atrak-dynamic-layer';host.appendChild(layer);}
    return layer;
}

function dynamicDefaultPosition(){
    const host=document.getElementById('mainAppContent');
    const n=getAtrakDynamicElements().filter(x=>x.view===getAtrakDynamicView()).length;
    const hostW=host?.clientWidth||900;
    const w=Math.min(360,Math.max(240,hostW-40));
    const col=Math.min(2,Math.floor(hostW/390));
    return {x:20+(n%Math.max(1,col))*Math.min(380,w+20),y:35+Math.floor(n/Math.max(1,col))*185,w,h:150};
}

function addDynamicElement(item){
    const all=getAtrakDynamicElements(); all.push(normalizeDynamicItem(item));
    saveAtrakDynamicElements(all); renderAtrakDynamicElements();
}

function updateDynamicElement(id,patch,sync=true){
    const all=getAtrakDynamicElements(); const i=all.findIndex(x=>x.id===id); if(i<0)return;
    all[i]=normalizeDynamicItem({...all[i],...patch}); saveAtrakDynamicElements(all,sync); renderAtrakDynamicElements();
}

function removeDynamicElement(id){
    if(!confirm('این عنصر حذف شود؟'))return;
    saveAtrakDynamicElements(getAtrakDynamicElements().filter(x=>x.id!==id));
    atrakDynamicSelectedId=null; renderAtrakDynamicElements();
}

function editDynamicElement(id){
    const item=getAtrakDynamicElements().find(x=>x.id===id); if(!item)return;
    if(item.type==='box'||item.type==='text')return openDynamicForm(item.type,item);
    if(item.type==='image')return openDynamicImageForm(item);
    if(item.type==='table')return openDynamicTableForm(item);
    if(item.type==='icon')return openDynamicIconPicker(item);
}

function openDynamicForm(type,item=null){
    let m=document.getElementById('atrakDynamicFormModal');
    if(!m){m=document.createElement('div');m.id='atrakDynamicFormModal';m.className='atrak-dynamic-menu';document.body.appendChild(m);}
    const title=item?'ویرایش '+(type==='box'?'کادر':'متن'):'افزودن '+(type==='box'?'کادر':'متن');
    m.innerHTML=`<div class="atrak-dynamic-menu-card">
      <button type="button" onclick="closeDynamicFormModal()" style="float:left;border:0;border-radius:50%;width:34px;height:34px;cursor:pointer;font-size:20px;">×</button>
      <h2 style="margin:0;color:var(--primary-purple);">${title}</h2>
      <div class="atrak-dynamic-form">
        <label>متن
          <textarea id="dynFormText" placeholder="متن مورد نظر...">${escDyn(item?.text||'')}</textarea>
        </label>
        ${type==='box'?`<label>لینک هنگام کلیک (اختیاری)
          <input aria-label="آدرس لینک عنصر" id="dynFormHref" value="${escDyn(item?.href||'')}" placeholder="آدرس، view:home یا news:شناسه خبر">
        </label>`:''}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <label>رنگ متن<input type="color" aria-label="رنگ متن عنصر" id="dynTextColor" value="${safeDynColor(item?.color,'#4a154b')}"></label>
          ${type==='box'?`<label>رنگ پس‌زمینه<input type="color" aria-label="رنگ پس‌زمینه عنصر" id="dynBgColor" value="${safeDynColor(item?.bg,'#ffffff')}"></label>`:''}
        </div>
                <label style="display:flex;align-items:center;gap:8px;">
          <input type="checkbox" id="dynTextColorAuto" style="width:auto;margin:0;" ${dynIsAutoColor(item?.color,'#4a154b')?'checked':''}>
          رنگ متن خودکار (با تغییر تم، تغییر کند)
        </label>
        ${type==='box'?`<label style="display:flex;align-items:center;gap:8px;">
          <input type="checkbox" id="dynBgColorAuto" style="width:auto;margin:0;" ${dynIsAutoColor(item?.bg,'#ffffff')?'checked':''}>
          پس‌زمینه خودکار (با تغییر تم، تغییر کند)
        </label>`:''}
        <label>شفافیت <input type="range" aria-label="شفافیت عنصر" id="dynOpacity" min="0.05" max="1" step="0.05" value="${item?.opacity??1}"></label>
        <div class="atrak-dynamic-actions">
          <button style="background:#7c3aed;color:#fff;" onclick="saveDynamicForm('${type}','${item?.id||''}')" type="button">ذخیره</button>
          <button style="background:var(--card-hover-bg);color:var(--text-color);" onclick="closeDynamicFormModal()" type="button">انصراف</button>
        </div>
      </div></div>`;
    m.style.display='flex';
}

function closeDynamicFormModal(){const m=document.getElementById('atrakDynamicFormModal');if(m)m.style.display='none';}

function saveDynamicForm(type,id){
    const text=document.getElementById('dynFormText')?.value||'';
    if(!text.trim()){alert('لطفاً متن را وارد کنید.');return;}
     const textAuto=document.getElementById('dynTextColorAuto')?.checked;
    const patch={text,color:textAuto?'':(document.getElementById('dynTextColor')?.value||''),opacity:Number(document.getElementById('dynOpacity')?.value||1)};
    if(type==='box'){
        const bgAuto=document.getElementById('dynBgColorAuto')?.checked;
        patch.href=document.getElementById('dynFormHref')?.value.trim()||'';
        patch.bg=bgAuto?'':(document.getElementById('dynBgColor')?.value||'');
    }
    if(id)updateDynamicElement(id,patch); else {const p=dynamicDefaultPosition();addDynamicElement({id:createAtrakDynamicId(),view:getAtrakDynamicView(),type,...p,...patch});}
    closeDynamicFormModal();
}

function openDynamicImageForm(item=null){
    let m=document.getElementById('atrakDynamicImageModal');
    if(!m){m=document.createElement('div');m.id='atrakDynamicImageModal';m.className='atrak-dynamic-menu';document.body.appendChild(m);}
    m.innerHTML=`<div class="atrak-dynamic-menu-card">
      <button type="button" onclick="closeDynamicImageModal()" style="float:left;border:0;border-radius:50%;width:34px;height:34px;cursor:pointer;font-size:20px;">×</button>
      <h2 style="margin:0;color:var(--primary-purple);">${item?'ویرایش تصویر':'افزودن تصویر'}</h2>
      <div class="atrak-dynamic-form">
        <label>انتخاب تصویر از دستگاه <input type="file" aria-label="انتخاب تصویر عنصر" id="dynImageFile" accept="image/*"></label>
        <label>یا آدرس تصویر <input aria-label="آدرس تصویر عنصر" id="dynImageUrl" value="${escDyn(item?.image||'')}" placeholder="https://..."></label>
        <label>لینک هنگام کلیک (اختیاری) <input aria-label="لینک تصویر عنصر" id="dynImageHref" value="${escDyn(item?.href||'')}" placeholder="آدرس یا view:home"></label>
        <label>شفافیت <input aria-label="شفافیت تصویر عنصر" type="range" id="dynImageOpacity" min="0.05" max="1" step="0.05" value="${item?.opacity??1}"></label>
        <div class="atrak-dynamic-actions"><button style="background:#7c3aed;color:#fff;" onclick="saveDynamicImage('${item?.id||''}')" type="button">ذخیره تصویر</button><button style="background:var(--card-hover-bg);color:var(--text-color);" onclick="closeDynamicImageModal()" type="button">انصراف</button></div>
      </div></div>`;
    m.style.display='flex';
}

function closeDynamicImageModal(){const m=document.getElementById('atrakDynamicImageModal');if(m)m.style.display='none';}

function compressDynamicImage(file,cb){
    const r=new FileReader();
    r.onload=e=>{const img=new Image();img.onload=()=>{const max=1600,scale=Math.min(1,max/img.width);const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));c.getContext('2d').drawImage(img,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.88));};img.src=e.target.result;};
    r.onerror=()=>cb(''); r.readAsDataURL(file);
}

function saveDynamicImage(id){
    const file=document.getElementById('dynImageFile')?.files?.[0];
    const url=document.getElementById('dynImageUrl')?.value.trim()||'';
    const href=document.getElementById('dynImageHref')?.value.trim()||'';
    const opacity=Number(document.getElementById('dynImageOpacity')?.value||1);
    const finish=image=>{
        if(!image){alert('لطفاً تصویر را انتخاب کنید یا آدرس تصویر بدهید.');return;}
        if(id)updateDynamicElement(id,{image,href,opacity});
        else {const p=dynamicDefaultPosition();addDynamicElement({id:createAtrakDynamicId(),view:getAtrakDynamicView(),type:'image',image,href,...p,w:Math.min(380,p.w),h:230,opacity});}
        closeDynamicImageModal();
    };
    if(file)compressDynamicImage(file,finish);else finish(url);
}

function openDynamicTableForm(item=null){
    let m=document.getElementById('atrakDynamicTableModal');
    if(!m){m=document.createElement('div');m.id='atrakDynamicTableModal';m.className='atrak-dynamic-menu';document.body.appendChild(m);}
    m._editingItem=item||null;
    const rows=item?.rows||3,cols=item?.cols||3;
    m.innerHTML=`<div class="atrak-dynamic-menu-card" style="width:min(1100px,97vw);">
      <button type="button" onclick="closeDynamicTableModal()" style="float:left;border:0;border-radius:50%;width:34px;height:34px;cursor:pointer;font-size:20px;">×</button>
      <h2 style="margin:0;color:var(--primary-purple);">${item?'ویرایش جدول':'افزودن جدول'}</h2>
      <p style="font-size:12px;color:var(--text-muted);">متن، رنگ، شفافیت و اندازه هر سلول را جداگانه تنظیم کن.</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <label>تعداد ردیف<input aria-label="تعداد ردیف‌های جدول" type="number" id="dynRows" min="1" max="100" value="${rows}"></label>
        <label>تعداد ستون<input aria-label="تعداد ستون‌های جدول" type="number" id="dynCols" min="1" max="50" value="${cols}"></label>
      </div>
      <div id="dynTableEditor"></div>
      <div class="atrak-dynamic-actions"><button style="background:#7c3aed;color:#fff;" onclick="saveDynamicTable('${item?.id||''}')" type="button">ذخیره جدول</button><button style="background:var(--card-hover-bg);color:var(--text-color);" onclick="closeDynamicTableModal()" type="button">انصراف</button></div>
    </div>`;
    m.style.display='flex';
    document.getElementById('dynRows').oninput=buildDynamicTableEditor;
    document.getElementById('dynCols').oninput=buildDynamicTableEditor;
    buildDynamicTableEditor();
}

function closeDynamicTableModal(){const m=document.getElementById('atrakDynamicTableModal');if(m)m.style.display='none';}

function buildDynamicTableEditor(){
    const wrap=document.getElementById('dynTableEditor');if(!wrap)return;
    const r=clampDyn(document.getElementById('dynRows')?.value,1,100),c=clampDyn(document.getElementById('dynCols')?.value,1,50);
    const m=document.getElementById('atrakDynamicTableModal');const item=m?m._editingItem:null;const old=item?.cells||[];
    const rowHeights=item?.rowHeights||[],colWidths=item?.colWidths||[];
    let html='<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0;"><label>عرض ستون‌ها (پیکسل، با ویرگول)<input id="dynColWidths" aria-label="عرض ستون‌های جدول" value="'+escDyn(colWidths.join(','))+'" placeholder="120,180,120"></label><label>ارتفاع ردیف‌ها (پیکسل، با ویرگول)<input id="dynRowHeights" aria-label="ارتفاع ردیف‌های جدول" value="'+escDyn(rowHeights.join(','))+'" placeholder="55,70,55"></label></div>';
    html+='<div class="atrak-table-editor-grid" style="grid-template-columns:repeat('+c+',minmax(155px,1fr));">';
    for(let i=0;i<r*c;i++){
        const cell=old[i]||{};
        html+=`<div class="atrak-table-editor-card" data-cell-index="${i}">
          <div style="font-size:10px;color:var(--text-muted);margin-bottom:4px;">سلول ${i+1}</div>
          <textarea class="atrak-table-editor-cell" data-cell-index="${i}" placeholder="متن سلول" aria-label="متن سلول">${escDyn(cell.text||'')}</textarea>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;margin-top:5px;">
            <label style="font-size:10px;">متن<input type="color" class="dyn-cell-color" aria-label="رنگ متن سلول جدول" value="${safeDynColor(cell.color,'#4a154b')}"></label>
            <label style="font-size:10px;">زمینه<input type="color" class="dyn-cell-bg" aria-label="رنگ پس‌زمینه سلول جدول" value="${safeDynColor(cell.bg,'#ffffff')}"></label>
            <label style="font-size:10px;">شفافیت<input aria-label="شفافیت سلول" type="range" class="dyn-cell-opacity" min="0.05" max="1" step="0.05" value="${cell.opacity??1}"></label>
          </div>
        </div>`;
    }
    wrap.innerHTML=html+'</div>';
}

function saveDynamicTable(id){
    const r=clampDyn(document.getElementById('dynRows')?.value,1,100),c=clampDyn(document.getElementById('dynCols')?.value,1,50);
    const cells=[...document.querySelectorAll('#dynTableEditor .atrak-table-editor-card')].map(card=>({
        text:card.querySelector('.atrak-table-editor-cell')?.value||'',
        color:card.querySelector('.dyn-cell-color')?.value||'#4a154b',
        bg:card.querySelector('.dyn-cell-bg')?.value||'#ffffff',
        opacity:Number(card.querySelector('.dyn-cell-opacity')?.value||1)
    }));
    const colWidths=(document.getElementById('dynColWidths')?.value||'').split(',').map(v=>Math.max(50,Number(v.trim())||0)).filter(v=>v>0).slice(0,c);
    const rowHeights=(document.getElementById('dynRowHeights')?.value||'').split(',').map(v=>Math.max(35,Number(v.trim())||0)).filter(v=>v>0).slice(0,r);
    if(id)updateDynamicElement(id,{rows:r,cols:c,cells,colWidths,rowHeights});
    else {const p=dynamicDefaultPosition();addDynamicElement({id:createAtrakDynamicId(),view:getAtrakDynamicView(),type:'table',rows:r,cols:c,cells,colWidths,rowHeights,...p,w:Math.min(700,Math.max(360,p.w+220)),h:260});}
    closeDynamicTableModal();
}

function openDynamicIconPicker(item=null){
    let m=document.getElementById('atrakDynamicIconModal');
    if(!m){m=document.createElement('div');m.id='atrakDynamicIconModal';m.className='atrak-dynamic-menu';document.body.appendChild(m);}
    m._editingItem=item||null;
    m.innerHTML=`<div class="atrak-dynamic-menu-card" style="width:min(850px,97vw);">
      <button type="button" onclick="closeDynamicIconModal()" style="float:left;border:0;border-radius:50%;width:34px;height:34px;cursor:pointer;font-size:20px;">×</button>
      <h2 style="margin:0;color:var(--primary-purple);">انتخاب آیکون از ۱۰۰ آیکون</h2>
      <p style="color:var(--text-muted);font-size:13px;">هر آیکون رنگ مستقل خودش را دارد و تغییر یک آیکون روی بقیه اثر نمی‌گذارد.</p>
      <div class="atrak-icon-picker-grid">${iconLibrary100.map((x,i)=>`<button class="atrak-icon-picker-cell" type="button" onclick="selectDynamicIcon(${i})"><svg viewBox="0 0 24 24">${x}</svg></button>`).join('')}</div>
    </div>`;
    m.style.display='flex';
}

function closeDynamicIconModal(){const m=document.getElementById('atrakDynamicIconModal');if(m)m.style.display='none';}

function selectDynamicIcon(index){
    const m=document.getElementById('atrakDynamicIconModal');const item=m?m._editingItem:null;
    if(item)updateDynamicElement(item.id,{iconIndex:Number(index)});
    else {const p=dynamicDefaultPosition();addDynamicElement({id:createAtrakDynamicId(),view:getAtrakDynamicView(),type:'icon',iconIndex:Number(index),...p,w:120,h:120,color:'#ec4899'});}
    closeDynamicIconModal();
}

function changeDynamicIconColor(id){
    const item=getAtrakDynamicElements().find(x=>x.id===id);if(!item)return;
    const m=document.createElement('div');m.className='atrak-dynamic-menu';m.style.display='flex';
    m.innerHTML=`<div class="atrak-dynamic-menu-card" style="max-width:360px;"><h3 style="margin-top:0;">رنگ آیکون</h3><input aria-label="رنگ آیکون عنصر" id="oneDynamicIconColor" type="color" value="${safeDynColor(item.color,'#ec4899')}" style="width:100%;height:55px;"><div class="atrak-dynamic-actions"><button style="background:#7c3aed;color:#fff;" id="saveOneDynamicIconColor" type="button">ذخیره</button><button style="background:var(--card-hover-bg);color:var(--text-color);" id="cancelOneDynamicIconColor" type="button">انصراف</button></div></div>`;
    document.body.appendChild(m);
    m.querySelector('#saveOneDynamicIconColor').onclick=()=>{updateDynamicElement(id,{color:m.querySelector('#oneDynamicIconColor').value});m.remove();};
    m.querySelector('#cancelOneDynamicIconColor').onclick=()=>m.remove();
}

function renderDynamicTableHTML(item){
    const rows=Math.max(1,Number(item.rows)||1),cols=Math.max(1,Number(item.cols)||1),cells=item.cells||[];
    let html='<div class="atrak-drag-surface atrak-dynamic-table-wrap"><table class="atrak-dynamic-table"><tbody>';
    for(let r=0;r<rows;r++){
        html+='<tr>';
        for(let c=0;c<cols;c++){
            const cell=cells[r*cols+c]||{};
            const bg=safeDynColor(cell.bg,'');const color=safeDynColor(cell.color,'');const op=clampDyn(cell.opacity==null?1:cell.opacity,.05,1);
            const cw=Number((item.colWidths||[])[c])||0; const rh=Number((item.rowHeights||[])[r])||0;
            html+=`<td style="${cw?'width:'+cw+'px;':''}${rh?'height:'+rh+'px;':''}${bg?'background:'+bg+';':''}${color?'color:'+color+';':''}opacity:${op};">${escDyn(cell.text||'')}</td>`;
        }
        html+='</tr>';
    }
    return html+'</tbody></table></div>';
}

function dynamicNavigate(href){
    const x=String(href||'').trim();if(!x)return false;
    if(x.indexOf('news:')===0 && typeof openAtrakNews==='function'){openAtrakNews(x.slice(5));return true;}
    if(x.indexOf('view:')===0 && typeof navigateTo==='function'){navigateTo(x.slice(5));return true;}
    return false;
}

function renderAtrakDynamicElements(){
    const layer=ensureDynamicLayer();if(!layer)return;
    layer.innerHTML='';
    const view=getAtrakDynamicView();
    const items=getAtrakDynamicElements().filter(x=>x.view===view);
    const host=document.getElementById('mainAppContent');
    let maxBottom=Math.max(500,host?.clientHeight||500);
    items.forEach(raw=>{
        const item=normalizeDynamicItem(raw);
        const el=document.createElement('div');
        el.className='atrak-dynamic-item'+(item.id===atrakDynamicSelectedId?' admin-selected':'');el.dataset.id=item.id;
        el.style.left=item.x+'px';el.style.top=item.y+'px';el.style.width=item.w+'px';el.style.height=item.h+'px';el.style.zIndex=String(item.z||40);el.style.opacity=item.opacity;
        let inner='';
                if(item.type==='box')inner=`<div class="atrak-drag-surface atrak-dynamic-box" style="${!dynIsAutoColor(item.bg,'#ffffff')&&safeDynColor(item.bg)?'background:'+safeDynColor(item.bg)+';':''}${!dynIsAutoColor(item.color,'#4a154b')&&safeDynColor(item.color)?'color:'+safeDynColor(item.color)+';':''}">${escDyn(item.text||'')}</div>`;
        if(item.type==='text')inner=`<div class="atrak-drag-surface atrak-dynamic-text" style="${!dynIsAutoColor(item.color,'#4a154b')&&safeDynColor(item.color)?'color:'+safeDynColor(item.color)+';':''}">${escDyn(item.text||'')}</div>`;
        if(item.type==='image')inner=`<div class="atrak-drag-surface atrak-dynamic-image-wrap"><img class="atrak-dynamic-image" src="${escDyn(item.image||'')}" alt="" onerror="this.style.opacity='.25'" decoding="async" loading="lazy"></div>`;
        if(item.type==='icon')inner=`<div class="atrak-drag-surface atrak-dynamic-icon" style="color:${safeDynColor(item.color,'#ec4899')};"><svg viewBox="0 0 24 24">${iconLibrary100[Number(item.iconIndex)||0]||iconLibrary100[0]}</svg></div>`;
        if(item.type==='table')inner=renderDynamicTableHTML(item);
        el.innerHTML=inner+`<div class="atrak-dynamic-toolbar"><button type="button" data-action="edit">ویرایش</button><button type="button" data-action="delete">حذف</button>${item.type==='icon'?'<button type="button" data-action="color">رنگ</button>':''}</div><span class="atrak-resize-handle"></span>`;
        const surface=el.querySelector('.atrak-drag-surface');
        if(item.href){
            const a=document.createElement('a');a.className='atrak-dynamic-link';a.href=item.href;a.target='_blank';a.rel='noopener';
            a.addEventListener('click',ev=>{if(state.isAdmin){ev.preventDefault();selectDynamicItem(item.id);}else if(dynamicNavigate(item.href))ev.preventDefault();});
            if(surface){surface.replaceWith(a);a.appendChild(surface);}
        }
        el.addEventListener('pointerdown',e=>beginDynamicDrag(e,item.id));
        el.addEventListener('click',e=>{if(state.isAdmin){e.stopPropagation();selectDynamicItem(item.id);}});
        el.querySelector('[data-action="edit"]')?.addEventListener('click',e=>{e.stopPropagation();editDynamicElement(item.id);});
        el.querySelector('[data-action="delete"]')?.addEventListener('click',e=>{e.stopPropagation();removeDynamicElement(item.id);});
        el.querySelector('[data-action="color"]')?.addEventListener('click',e=>{e.stopPropagation();changeDynamicIconColor(item.id);});
        el.querySelector('.atrak-resize-handle')?.addEventListener('pointerdown',e=>beginDynamicResize(e,item.id));
        el.querySelectorAll('button').forEach(b=>b.addEventListener('pointerdown',e=>e.stopPropagation()));
        layer.appendChild(el);
        maxBottom=Math.max(maxBottom,item.y+item.h+50);
    });
    layer.style.minHeight=maxBottom+'px';
}

function selectDynamicItem(id){atrakDynamicSelectedId=id;renderAtrakDynamicElements();}

function beginDynamicDrag(e,id){
    if(!state.isAdmin||e.button!==0||e.target.closest('button')||e.target.classList.contains('atrak-resize-handle'))return;
    const item=getAtrakDynamicElements().find(x=>x.id===id);if(!item)return;
    atrakDynamicSelectedId=id;atrakDynamicDrag={id,startX:e.clientX,startY:e.clientY,x:Number(item.x)||0,y:Number(item.y)||0};
    document.addEventListener('pointermove',moveDynamicDrag);document.addEventListener('pointerup',endDynamicDrag,{once:true});
}

function moveDynamicDrag(e){
    if(!atrakDynamicDrag)return;
    const dx=e.clientX-atrakDynamicDrag.startX,dy=e.clientY-atrakDynamicDrag.startY;
    const all=getAtrakDynamicElements(),i=all.findIndex(x=>x.id===atrakDynamicDrag.id);if(i<0)return;
    all[i]={...all[i],x:Math.max(0,Math.round(atrakDynamicDrag.x+dx)),y:Math.max(0,Math.round(atrakDynamicDrag.y+dy))};
    localStorage.setItem(ATRAK_DYNAMIC_STORAGE_KEY,JSON.stringify(all));renderAtrakDynamicElements();
}

function endDynamicDrag(){if(atrakDynamicDrag)saveAtrakDynamicElements(getAtrakDynamicElements());atrakDynamicDrag=null;document.removeEventListener('pointermove',moveDynamicDrag);}

function beginDynamicResize(e,id){
    if(!state.isAdmin)return;e.preventDefault();e.stopPropagation();
    const item=getAtrakDynamicElements().find(x=>x.id===id);if(!item)return;
    atrakDynamicSelectedId=id;atrakDynamicResize={id,startX:e.clientX,startY:e.clientY,w:Number(item.w)||200,h:Number(item.h)||120};
    document.addEventListener('pointermove',moveDynamicResize);document.addEventListener('pointerup',endDynamicResize,{once:true});
}

function moveDynamicResize(e){
    if(!atrakDynamicResize)return;
    const all=getAtrakDynamicElements(),i=all.findIndex(x=>x.id===atrakDynamicResize.id);if(i<0)return;
    all[i]={...all[i],w:Math.max(70,Math.round(atrakDynamicResize.w+e.clientX-atrakDynamicResize.startX)),h:Math.max(45,Math.round(atrakDynamicResize.h+e.clientY-atrakDynamicResize.startY))};
    localStorage.setItem(ATRAK_DYNAMIC_STORAGE_KEY,JSON.stringify(all));renderAtrakDynamicElements();
}

function endDynamicResize(){if(atrakDynamicResize)saveAtrakDynamicElements(getAtrakDynamicElements());atrakDynamicResize=null;document.removeEventListener('pointermove',moveDynamicResize);}

;
