(function(){
  'use strict';
  if(window.__atrakEngineeringCalculatorInstalled) return;
  window.__atrakEngineeringCalculatorInstalled=true;

  var FUNCTIONS={
    sin:1,cos:1,tan:1,asin:1,acos:1,atan:1,sinh:1,cosh:1,tanh:1,asinh:1,acosh:1,atanh:1,
    ln:1,log:1,log10:1,log2:1,exp:1,sqrt:1,cbrt:1,abs:1,floor:1,ceil:1,round:1,sign:1,
    min:1,max:1,pow:1,root:1,hypot:1,atan2:1,clamp:1,gcd:1,lcm:1,comb:1,perm:1,avg:1,mean:1,fact:1,factorial:1,deg:1,rad:1
  };
  function normalizeDigits(s){
    return String(s).replace(/[۰-۹]/g,function(c){return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c));})
      .replace(/[٠-٩]/g,function(c){return String('٠١٢٣٤٥٦٧٨٩'.indexOf(c));})
      .replace(/[٫]/g,'.').replace(/[×·]/g,'*').replace(/[÷]/g,'/').replace(/[−–]/g,'-')
      .replace(/[π]/g,'pi').replace(/[٬]/g,'');
  }
  function tokenize(source){
    var s=normalizeDigits(source).replace(/\s+/g,'');
    var tokens=[],i=0;
    while(i<s.length){
      var rest=s.slice(i),m;
      if((m=rest.match(/^(?:(?:\d+(?:\.\d*)?)|(?:\.\d+))(?:[eE][+-]?\d+)?/))){
        var n=Number(m[0]); if(!Number.isFinite(n)) throw Error('عدد واردشده معتبر نیست.');
        tokens.push({t:'num',v:n});i+=m[0].length;continue;
      }
      if(rest.slice(0,3).toLowerCase()==='mod'&&(rest.length===3||/[0-9.(+-]/.test(rest[3]))){tokens.push({t:'mod',v:'mod'});i+=3;continue;}
      if((m=rest.match(/^[A-Za-z_][A-Za-z0-9_]*/))){tokens.push({t:'id',v:m[0].toLowerCase()});i+=m[0].length;continue;}
      var c=s[i];
      if('+-*/^()%!,'.indexOf(c)>=0){tokens.push({t:c,v:c});i++;continue;}
      throw Error('نماد «'+c+'» شناخته نشد.');
    }
    // Engineering-style implicit multiplication: 2pi, 3(4+1), (2)(3).
    var expanded=[];
    function endsValue(t){return !!t&&(t.t==='num'||(t.t==='id'&&!FUNCTIONS[t.v])||t.t===')'||t.t==='!'||t.t==='%');}
    function startsValue(t){return !!t&&(t.t==='num'||t.t==='id'||t.t==='(');}
    for(var k=0;k<tokens.length;k++){
      var prev=expanded[expanded.length-1],cur=tokens[k];
      var functionCall=prev&&prev.t==='id'&&FUNCTIONS[prev.v]&&cur.t==='(';
      if(endsValue(prev)&&startsValue(cur)&&!functionCall) expanded.push({t:'*',v:'*'});
      expanded.push(cur);
    }
    return expanded;
  }
  function finite(n){if(!Number.isFinite(n)) throw Error('نتیجه در محدودهٔ اعداد قابل محاسبه نیست.');return n;}
  function integer(n,label){if(!Number.isInteger(n)) throw Error((label||'این مقدار')+' باید عدد صحیح باشد.');return n;}
  function factorial(n){integer(n,'فاکتوریل');if(n<0||n>170)throw Error('فاکتوریل فقط برای اعداد صحیح صفر تا ۱۷۰ پشتیبانی می‌شود.');var r=1;for(var i=2;i<=n;i++)r*=i;return r;}
  function gcd(a,b){integer(a);integer(b);a=Math.abs(a);b=Math.abs(b);while(b){var t=a%b;a=b;b=t;}return a;}
  function choose(n,r,permutation){integer(n);integer(r);if(n<0||r<0||r>n||n>170)throw Error('برای ترکیب و جایگشت، ۰ ≤ r ≤ n ≤ ۱۷۰ لازم است.');var v=1;for(var i=0;i<r;i++)v*=n-i;return permutation?v:v/factorial(r);}
  function callFunction(name,args,angle){
    var x=args[0],r=Math.PI/180,toRad=function(v){return angle==='DEG'?v*r:v;},fromRad=function(v){return angle==='DEG'?v/r:v;};
    function count(min,max){if(args.length<min||args.length>(max||min))throw Error('تعداد ورودی تابع '+name+' درست نیست.');}
    var y;
    switch(name){
      case 'sin':case 'cos':case 'tan':count(1);var a=toRad(x);if(name==='tan'&&Math.abs(Math.cos(a))<1e-14)throw Error('تانژانت در این زاویه تعریف نشده است.');y=Math[name](a);break;
      case 'asin':case 'acos':case 'atan':count(1);y=fromRad(Math[name](x));break;
      case 'sinh':case 'cosh':case 'tanh':case 'asinh':case 'acosh':case 'atanh':count(1);y=Math[name](x);break;
      case 'ln':count(1);if(x<=0)throw Error('لگاریتم طبیعی فقط برای عدد مثبت تعریف می‌شود.');y=Math.log(x);break;
      case 'log':case 'log10':count(1,2);if(x<=0)throw Error('لگاریتم فقط برای عدد مثبت تعریف می‌شود.');y=args.length===2?Math.log(x)/Math.log(args[1]):Math.log10(x);break;
      case 'log2':count(1);if(x<=0)throw Error('لگاریتم فقط برای عدد مثبت تعریف می‌شود.');y=Math.log2(x);break;
      case 'exp':count(1);y=Math.exp(x);break;
      case 'sqrt':count(1);if(x<0)throw Error('ریشهٔ دوم عدد منفی در اعداد حقیقی تعریف نمی‌شود.');y=Math.sqrt(x);break;
      case 'cbrt':count(1);y=Math.cbrt(x);break;
      case 'abs':count(1);y=Math.abs(x);break;
      case 'floor':count(1);y=Math.floor(x);break;
      case 'ceil':count(1);y=Math.ceil(x);break;
      case 'round':count(1,2);var d=args.length===2?integer(args[1]):0;if(d<-12||d>12)throw Error('دقت گردکردن باید بین ۱۲- تا ۱۲ باشد.');y=Math.round(x*Math.pow(10,d))/Math.pow(10,d);break;
      case 'sign':count(1);y=Math.sign(x);break;
      case 'min':count(1,100);y=Math.min.apply(Math,args);break;
      case 'max':count(1,100);y=Math.max.apply(Math,args);break;
      case 'pow':count(2);y=Math.pow(args[0],args[1]);break;
      case 'root':count(2);if(args[1]===0)throw Error('درجهٔ ریشه نمی‌تواند صفر باشد.');if(args[0]<0&&Number.isInteger(args[1])&&Math.abs(args[1]%2)===1)y=-Math.pow(-args[0],1/args[1]);else y=Math.pow(args[0],1/args[1]);break;
      case 'hypot':count(1,100);y=Math.hypot.apply(Math,args);break;
      case 'atan2':count(2);y=fromRad(Math.atan2(args[0],args[1]));break;
      case 'clamp':count(3);if(args[1]>args[2])throw Error('حد پایین نباید از حد بالا بزرگ‌تر باشد.');y=Math.min(Math.max(args[0],args[1]),args[2]);break;
      case 'gcd':count(2,100);y=args.reduce(function(a,b){return gcd(a,b);});break;
      case 'lcm':count(2,100);y=args.reduce(function(a,b){integer(a);integer(b);return a===0||b===0?0:Math.abs(a/gcd(a,b)*b);});break;
      case 'comb':count(2);y=choose(args[0],args[1],false);break;
      case 'perm':count(2);y=choose(args[0],args[1],true);break;
      case 'avg':case 'mean':count(1,100);y=args.reduce(function(a,b){return a+b;},0)/args.length;break;
      case 'fact':case 'factorial':count(1);y=factorial(x);break;
      case 'deg':count(1);y=x*180/Math.PI;break;
      case 'rad':count(1);y=x*Math.PI/180;break;
      default:throw Error('تابع '+name+' پشتیبانی نمی‌شود.');
    }
    return finite(y);
  }
  function evaluate(source,angle,ans,memory){
    var ts=tokenize(source),p=0;
    if(!ts.length)throw Error('یک عبارت ریاضی وارد کنید.');
    function peek(){return ts[p]||null;}function take(t){var a=peek();if(!a||a.t!==t)throw Error('ساختار عبارت یا پرانتزها درست نیست.');p++;return a;}
    function primary(){
      var t=peek();if(!t)throw Error('عبارت کامل نیست.');
      if(t.t==='num'){p++;return t.v;}
      if(t.t==='('){p++;var v=add();take(')');return v;}
      if(t.t==='id'){
        p++;var name=t.v;
        if(FUNCTIONS[name]&&peek()&&peek().t==='('){p++;var args=[];if(!peek()||peek().t!==')'){args.push(add());while(peek()&&peek().t===','){p++;args.push(add());}}take(')');return callFunction(name,args,angle);}
        if(name==='pi')return Math.PI;if(name==='e')return Math.E;if(name==='ans')return finite(ans||0);if(name==='mem')return finite(memory||0);
        throw Error('ثابت یا تابع «'+name+'» شناخته نشد.');
      }
      throw Error('در این قسمت عدد یا پرانتز لازم است.');
    }
    function post(){var v=primary();while(peek()&&(peek().t==='!'||peek().t==='%')){var op=peek().t;p++;v=op==='!'?factorial(v):v/100;}return finite(v);}
    function power(){var v=post();if(peek()&&peek().t==='^'){p++;var exp=unary();v=Math.pow(v,exp);}return finite(v);}
    function unary(){if(peek()&&(peek().t==='+'||peek().t==='-')){var op=peek().t;p++;var v=unary();return op==='-'?-v:v;}return power();}
    function mul(){var v=unary();while(peek()&&(peek().t==='*'||peek().t==='/'||peek().t==='mod')){var op=peek();p++;var b=unary();if(op.t==='/'){if(b===0)throw Error('تقسیم بر صفر امکان‌پذیر نیست.');v/=b;}else if(op.t==='mod'){if(b===0)throw Error('باقی‌مانده بر صفر تعریف نشده است.');v%=b;}else v*=b;v=finite(v);}return v;}
    function add(){var v=mul();while(peek()&&(peek().t==='+'||peek().t==='-')){var op=peek().t;p++;var b=mul();v=op==='+'?v+b:v-b;v=finite(v);}return v;}
    var result=add();if(p!==ts.length)throw Error('بخش اضافه یا عملگر ناقص در عبارت وجود دارد.');return finite(result);
  }
  function fmt(n){
    if(Object.is(n,-0))n=0;
    if(Math.abs(n)>=1e13||Math.abs(n)>0&&Math.abs(n)<1e-9)return n.toExponential(9).replace(/\.?0+e/,'e');
    var v=Number(n.toPrecision(13));return String(v);
  }
  function fa(s){return String(s).replace(/[0-9]/g,function(c){return '۰۱۲۳۴۵۶۷۸۹'[Number(c)];}).replace(/\./g,'٫').replace(/-/g,'−');}
  function svg(name){
    var paths={calculator:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 7h8M8 12h2m4 0h2M8 16h2m4 0h2"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',trash:'<path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6"/>',minimize:'<path d="M5 12h14"/>',back:'<path d="M19 12H5m7 7-7-7 7-7"/>'};
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name]||'')+'</svg>';
  }
  var root=null,launcher=null,overlay=null,input=null,resultEl=null,memoryEl=null,historyEl=null,angle='DEG',memory=0,lastAns=0,history=[];
  function addButton(parent,label,kind,action,aria){var b=document.createElement('button');b.type='button';b.className='aec-key'+(kind?' '+kind:'');b.textContent=label;b.setAttribute('aria-label',aria||label);b.addEventListener('click',action);parent.appendChild(b);return b;}
  function markup(){
    root=document.createElement('div');root.id='atrakEngineeringCalculatorRoot';
    root.innerHTML='<button id="atrakEngineeringCalculatorLauncher" type="button" title="ابزارهای محاسباتی اترک" aria-label="باز کردن ابزارهای محاسباتی اترک" aria-haspopup="dialog" aria-expanded="false">'+svg('calculator')+'</button>'+
    '<div id="atrakEngineeringCalculatorOverlay" aria-hidden="true"><section id="atrakEngineeringCalculatorPanel" role="dialog" aria-modal="true" aria-labelledby="aecTitle">'+
      '<header class="aec-head"><div class="aec-brand-icon">'+svg('calculator')+'</div><div class="aec-head-title"><strong id="aecTitle">ماشین حساب مهندسی اترک</strong><small>محاسبات علمی، مهندسی و عددی · کاملاً آفلاین</small></div><div class="aec-head-actions"><button type="button" id="aecBackToHub" title="بازگشت به ابزارهای اترک" aria-label="بازگشت به انتخاب حالت ماشین‌حساب">'+svg('back')+'</button><button type="button" id="aecHistoryTop" title="نمایش تاریخچه" aria-label="نمایش تاریخچه">'+svg('clock')+'</button><button type="button" id="aecClose" title="بستن" aria-label="بستن ماشین حساب">'+svg('close')+'</button></div></header>'+
      '<div class="aec-main"><div class="aec-workspace"><div class="aec-display"><div class="aec-status"><span class="aec-mode-chip" id="aecAngleChip">حالت درجه · DEG</span><span class="aec-memory-state" id="aecMemoryState">حافظه خالی است</span></div><input class="aec-expression" id="aecExpression" type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="مثلاً: sin(30) + 2^3" aria-label="عبارت ریاضی"/><div class="aec-result-row"><div style="min-width:0;flex:1"><div class="aec-result-label">نتیجه</div><div class="aec-result" id="aecResult" aria-live="polite">۰</div></div><button type="button" class="aec-copy" id="aecCopy" title="کپی نتیجه" aria-label="کپی نتیجه">'+svg('copy')+'</button></div></div><div class="aec-keys" id="aecKeys"></div></div>'+
      '<aside class="aec-side"><section class="aec-side-card"><h3 class="aec-side-title">حافظهٔ ماشین حساب</h3><div class="aec-memory-value" id="aecMemoryValue">0</div><div class="aec-memory-note">برای ذخیره از MS یا M+ و برای فراخوانی از MR استفاده کن.</div></section><section class="aec-side-card" id="aecHistoryCard"><h3 class="aec-side-title"><span>تاریخچهٔ محاسبات</span><button type="button" id="aecClearHistory">پاک‌کردن</button></h3><div class="aec-history-list" id="aecHistoryList"><div class="aec-history-empty">هنوز محاسبه‌ای انجام نشده است.</div></div></section><section class="aec-side-card"><h3 class="aec-side-title">راهنمای سریع</h3><div class="aec-help">• sin و cos و tan در حالت درجه یا رادیان محاسبه می‌شوند.<br>• برای توان از xʸ و برای باقی‌مانده از mod استفاده کن.<br>• ضرب ضمنی پشتیبانی می‌شود؛ مثل 2π یا 3(4+1).<br>• توابعی مثل gcd، lcm، comb و perm نیز قابل تایپ هستند.</div></section></aside></div>'+
      '<div class="aec-footnote">این ماشین‌حساب محاسبات را روی دستگاه خودت انجام می‌دهد و برای محاسبه به اینترنت یا ارسال اطلاعات نیاز ندارد. نتایج اعشاری با دقت عددی JavaScript نمایش داده می‌شوند.</div></section></div>';
    document.body.appendChild(root);
    launcher=root.querySelector('#atrakEngineeringCalculatorLauncher');overlay=root.querySelector('#atrakEngineeringCalculatorOverlay');input=root.querySelector('#aecExpression');resultEl=root.querySelector('#aecResult');memoryEl=root.querySelector('#aecMemoryState');historyEl=root.querySelector('#aecHistoryList');
    launcher.addEventListener('click',open);root.querySelector('#aecClose').addEventListener('click',close);root.querySelector('#aecBackToHub').addEventListener('click',function(){close();if(window.AtrakMathToolbox&&typeof window.AtrakMathToolbox.open==='function')window.AtrakMathToolbox.open('calculatorModes');});
    overlay.addEventListener('click',function(e){if(e.target===overlay)close();});
    root.querySelector('#aecAngleChip').addEventListener('click',toggleAngle);
    root.querySelector('#aecHistoryTop').addEventListener('click',function(){root.querySelector('#aecHistoryCard').scrollIntoView({behavior:'smooth',block:'nearest'});});
    root.querySelector('#aecClearHistory').addEventListener('click',clearHistory);
    root.querySelector('#aecCopy').addEventListener('click',copyResult);
    input.addEventListener('input',preview);input.addEventListener('keydown',onKeyboard);
    buildKeys();updateMemory();renderHistory();
  }
  function buildKeys(){
    var keys=root.querySelector('#aecKeys');
    var defs=[
      ['MC','aec-memory',function(){memory=0;updateMemory();}],['MR','aec-memory',function(){insert(fmt(memory));}],['M+','aec-memory',function(){try{memory=finite(memory+currentValue());updateMemory();}catch(e){showError(e);}}],['M−','aec-memory',function(){try{memory=finite(memory-currentValue());updateMemory();}catch(e){showError(e);}}],['MS','aec-memory',function(){try{memory=currentValue();updateMemory();}catch(e){showError(e);}}],['DEG/RAD','aec-fn',toggleAngle],
      ['sin','aec-fn',function(){insert('sin(');}],['cos','aec-fn',function(){insert('cos(');}],['tan','aec-fn',function(){insert('tan(');}],['asin','aec-fn',function(){insert('asin(');}],['acos','aec-fn',function(){insert('acos(');}],['atan','aec-fn',function(){insert('atan(');}],
      ['sinh','aec-fn',function(){insert('sinh(');}],['cosh','aec-fn',function(){insert('cosh(');}],['tanh','aec-fn',function(){insert('tanh(');}],['ln','aec-fn',function(){insert('ln(');}],['log','aec-fn',function(){insert('log(');}],['log₂','aec-fn',function(){insert('log2(');}],
      ['√','aec-fn',function(){insert('sqrt(');}],['∛','aec-fn',function(){insert('cbrt(');}],['exp','aec-fn',function(){insert('exp(');}],['abs','aec-fn',function(){insert('abs(');}],['floor','aec-fn',function(){insert('floor(');}],['ceil','aec-fn',function(){insert('ceil(');}],
      ['π','aec-fn',function(){insert('pi');}],['e','aec-fn',function(){insert('e');}],['x²','aec-op',function(){insert('^2');}],['xʸ','aec-op',function(){insert('^');}],['n!','aec-op',function(){insert('!');}],['1/x','aec-op',function(){if(input.value.trim()){input.value='1/('+input.value+')';input.focus();input.setSelectionRange(input.value.length,input.value.length);preview();}else insert('1/(');}],
      ['(','aec-fn',function(){insert('(');}],[')','aec-fn',function(){insert(')');}],['%','aec-op',function(){insert('%');}],['mod','aec-op',function(){insert(' mod ');}],['÷','aec-op',function(){insert('/');}],['×','aec-op',function(){insert('*');}],
      ['7','',function(){insert('7');}],['8','',function(){insert('8');}],['9','',function(){insert('9');}],['⌫','aec-danger',backspace],['AC','aec-danger',clearInput],['−','aec-op',function(){insert('-');}],
      ['4','',function(){insert('4');}],['5','',function(){insert('5');}],['6','',function(){insert('6');}],['Ans','aec-fn',function(){insert('Ans');}],['±','aec-op',toggleSign],['+','aec-op',function(){insert('+');}],
      ['1','',function(){insert('1');}],['2','',function(){insert('2');}],['3','',function(){insert('3');}],['0','',function(){insert('0');}],['.','',function(){insert('.');}],['=','aec-equals',calculate]
    ];
    defs.forEach(function(d){addButton(keys,d[0],d[1],d[2]);});
  }
  function updateMemory(){root.querySelector('#aecMemoryValue').textContent=fmt(memory);memoryEl.textContent=memory===0?'حافظه خالی است':'حافظه فعال · '+fa(fmt(memory));}
  function toggleAngle(){angle=angle==='DEG'?'RAD':'DEG';var chip=root.querySelector('#aecAngleChip');chip.textContent=angle==='DEG'?'حالت درجه · DEG':'حالت رادیان · RAD';chip.setAttribute('aria-label',chip.textContent);preview();}
  function insert(text){var a=input.selectionStart==null?input.value.length:input.selectionStart,b=input.selectionEnd==null?input.value.length:input.selectionEnd;var v=input.value;input.value=v.slice(0,a)+text+v.slice(b);var pos=a+text.length;input.focus();input.setSelectionRange(pos,pos);preview();}
  function backspace(){var a=input.selectionStart==null?input.value.length:input.selectionStart,b=input.selectionEnd==null?input.value.length:input.selectionEnd;if(a===b&&a>0)a--;input.value=input.value.slice(0,a)+input.value.slice(b);input.focus();input.setSelectionRange(a,a);preview();}
  function clearInput(){input.value='';input.focus();resultEl.classList.remove('aec-error');resultEl.textContent=fa('0');}
  function toggleSign(){if(!input.value.trim()){insert('-');return;}var a=input.selectionStart||0,b=input.selectionEnd||input.value.length;if(a!==b){var selected=input.value.slice(a,b);input.setRangeText('-('+selected+')',a,b,'select');}else{input.value='-('+input.value+')';input.setSelectionRange(input.value.length,input.value.length);}input.focus();preview();}
  function currentValue(){try{return evaluate(input.value,angle,lastAns,memory);}catch(e){if(resultEl.dataset.value)return Number(resultEl.dataset.value);if(lastAns!==0)return lastAns;throw Error('ابتدا یک عبارت معتبر وارد و محاسبه کن.');}}
  function preview(){var val=input.value.trim();if(!val){resultEl.classList.remove('aec-error');resultEl.textContent=fa(fmt(lastAns));resultEl.dataset.value=String(lastAns);return;}try{var v=evaluate(val,angle,lastAns,memory);resultEl.classList.remove('aec-error');resultEl.textContent=fa(fmt(v));resultEl.dataset.value=String(v);}catch(e){/* Keep the last valid preview while the user is typing. */}}
  function showError(e){resultEl.classList.add('aec-error');resultEl.textContent=(e&&e.message)||'عبارت قابل محاسبه نیست.';}
  function calculate(){var expression=input.value.trim();if(!expression)return;try{var v=evaluate(expression,angle,lastAns,memory);lastAns=v;resultEl.classList.remove('aec-error');resultEl.textContent=fa(fmt(v));resultEl.dataset.value=String(v);history.unshift({expression:expression,value:v,angle:angle});if(history.length>30)history.pop();renderHistory();}catch(e){showError(e);}}
  function renderHistory(){if(!historyEl)return;if(!history.length){historyEl.innerHTML='<div class="aec-history-empty">هنوز محاسبه‌ای انجام نشده است.</div>';return;}historyEl.innerHTML='';history.slice(0,15).forEach(function(h){var b=document.createElement('button');b.type='button';b.className='aec-history-item';var e=document.createElement('span');e.textContent=h.expression;var v=document.createElement('strong');v.textContent='= '+fa(fmt(h.value));b.appendChild(e);b.appendChild(v);b.addEventListener('click',function(){input.value=h.expression;lastAns=h.value;resultEl.classList.remove('aec-error');resultEl.textContent=fa(fmt(h.value));resultEl.dataset.value=String(h.value);input.focus();});historyEl.appendChild(b);});}
  function clearHistory(){history=[];renderHistory();}
  function copyResult(){var v=resultEl.dataset.value;if(v==null)return;var text=fmt(Number(v));try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(function(){var b=root.querySelector('#aecCopy');b.title='کپی شد';setTimeout(function(){b.title='کپی نتیجه';},1200);}).catch(function(){fallbackCopy(text);});}else fallbackCopy(text);}catch(e){fallbackCopy(text);}}
  function fallbackCopy(text){var t=document.createElement('textarea');t.value=text;t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();try{document.execCommand('copy');}catch(e){}t.remove();}
  function onKeyboard(e){if(e.key==='Enter'||e.key==='='){e.preventDefault();calculate();}else if(e.key==='Escape'){e.preventDefault();close();}}
  var previousOverflow='';
  function open(){overlay.classList.add('is-open');overlay.setAttribute('aria-hidden','false');launcher.setAttribute('aria-expanded','true');previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';setTimeout(function(){input.focus();},40);}
  function close(){if(!overlay||!overlay.classList.contains('is-open'))return;overlay.classList.remove('is-open');overlay.setAttribute('aria-hidden','true');launcher.setAttribute('aria-expanded','false');document.body.style.overflow=previousOverflow;launcher.focus();}
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&overlay&&overlay.classList.contains('is-open'))close();});
  function init(){markup();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
  window.AtrakEngineeringCalculatorCore={evaluate:evaluate,tokenize:tokenize,format:fmt};
  window.AtrakEngineeringCalculator={open:open,close:close};
})();
