/*
 * Atrak Math Studio v3
 * Independent, client-side math workspace for statistics, graphing,
 * polynomial and linear-system solving, matrices and vectors.
 * No eval(), no external API, no third-party runtime dependency.
 */
(function (window, document) {
  'use strict';
  if (window.__AtrakMathCenterV1) return;
  window.__AtrakMathCenterV1 = true;

  var ICON = {
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    statistics: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V5M4 19h17"/><path d="M7 15l4-4 3 2 6-7"/><path d="M7 8v7m4-8v4m4-1v6m5-9v9" opacity=".35"/></svg>',
    graph: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3v18h18"/><path d="M5 16c3-10 5 5 8-4s4-6 7-6"/><path d="M5 7h.01M17 18h.01"/></svg>',
    equation: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3.5" y="3.5" width="25" height="25" rx="6"/><path d="m7.5 12 6 6m0-6-6 6"/><path d="M15.1 8.3c.9-1.3 3.8-1.4 4.3.1.5 1.5-1.8 2.4-3.7 4.1h4.2"/><path d="M18.5 15.4h6m-6 3.7h6"/><path d="M7.4 23.3h5.2l1.5-2.2 1.4 2.2h9.1"/></svg>',
    matrix: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h2M17 3h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-2"/><path d="M9 8h2m4 0h.01M9 12h2m4 0h.01M9 16h2m4 0h.01"/></svg>'
  };
  var TAB_LABELS = { home: 'شروع', statistics: 'آمار و احتمال', graph: 'رسم نمودار', equation: 'حل معادله', matrix: 'ماتریس و بردار' };
  var root = null, overlay = null, panel = null, activeTab = 'home', previousOverflow = '', activeEqMode = 'polynomial', activeMatrixMode = 'matrix';
  var recentActivity = [], lastFocus = null, matrixInputDims = null;
  var graphExpressions = { cartesian: ['x^2',''], implicit: ['x^2+y^2-25',''], polar: ['2+sin(5t)',''], parametric: ['cos(t)','sin(t)'] };
  var graphState = { xmin: -10, xmax: 10, ymin: -8, ymax: 8, angle: 'RAD', dragging: null, raf: 0 };
  var graphCache = Object.create(null);
  var copyBuffer = '';
  var lastGraphType = 'cartesian';

  function $(sel, base) { return (base || panel || document).querySelector(sel); }
  function $all(sel, base) { return Array.prototype.slice.call((base || panel || document).querySelectorAll(sel)); }
  function faDigits(value) { return String(value).replace(/[0-9]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[Number(d)]; }); }
  function enDigits(value) {
    return String(value == null ? '' : value)
      .replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); })
      .replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); })
      .replace(/[٫،]/g, '.')
      .replace(/[٬،]/g, ',')
      .replace(/[−–]/g, '-');
  }
  function finiteNumber(raw, label) {
    var s = enDigits(raw).replace(/,/g, '').trim();
    if (!s || !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(s)) throw new Error((label || 'مقدار') + ' باید یک عدد معتبر باشد.');
    var n = Number(s);
    if (!Number.isFinite(n)) throw new Error((label || 'مقدار') + ' خارج از محدودهٔ عددی است.');
    return n;
  }
  function formatNumber(n, digits) {
    digits = Math.max(0, Math.min(16, Number(digits == null ? 8 : digits)));
    if (!Number.isFinite(n)) return 'تعریف‌نشده';
    if (Math.abs(n) < Math.pow(10, -digits - 2)) n = 0;
    var s;
    if (n !== 0 && (Math.abs(n) >= 1e12 || Math.abs(n) < 1e-7)) s = n.toExponential(Math.min(8, Math.max(2, digits))).replace(/(?:\.0+|(?:(\.\d*?)0+))e/, '$1e');
    else s = Number(n.toFixed(digits)).toString();
    return faDigits(s);
  }
  function setText(el, value) { if (el) el.textContent = String(value == null ? '' : value); }
  function showStatus(el, message, error) {
    if (!el) return;
    el.hidden = false; el.classList.toggle('is-error', !!error); setText(el, message);
  }

  /* Complex number primitives. All polynomial/matrix coefficients may be complex. */
  function C(re, im) { return { re: Number(re) || 0, im: Number(im) || 0 }; }
  function asC(a) { return typeof a === 'number' ? C(a, 0) : a; }
  function cAdd(a,b) { a=asC(a); b=asC(b); return C(a.re+b.re,a.im+b.im); }
  function cSub(a,b) { a=asC(a); b=asC(b); return C(a.re-b.re,a.im-b.im); }
  function cMul(a,b) { a=asC(a); b=asC(b); return C(a.re*b.re-a.im*b.im,a.re*b.im+a.im*b.re); }
  function cDiv(a,b) { a=asC(a); b=asC(b); var d=b.re*b.re+b.im*b.im; if (d < 1e-300) throw new Error('تقسیم بر صفر امکان‌پذیر نیست.'); return C((a.re*b.re+a.im*b.im)/d,(a.im*b.re-a.re*b.im)/d); }
  function cAbs(a) { a=asC(a); return Math.hypot(a.re,a.im); }
  function cNeg(a) { a=asC(a); return C(-a.re,-a.im); }
  function cConj(a) { a=asC(a); return C(a.re,-a.im); }
  function cExp(a) { a=asC(a); var e=Math.exp(a.re); return C(e*Math.cos(a.im),e*Math.sin(a.im)); }
  function cLog(a) { a=asC(a); return C(Math.log(cAbs(a)),Math.atan2(a.im,a.re)); }
  function cSqrt(a) { a=asC(a); var r=cAbs(a), re=Math.sqrt(Math.max(0,(r+a.re)/2)), im=Math.sqrt(Math.max(0,(r-a.re)/2)); if(a.im<0) im=-im; return C(re,im); }
  function cPow(a,b) { a=asC(a); b=asC(b); if(cAbs(a)===0 && cAbs(b)===0)return C(1,0); if(cAbs(a)===0)return C(0,0); return cExp(cMul(b,cLog(a))); }
  function cSin(a) { a=asC(a); return C(Math.sin(a.re)*Math.cosh(a.im),Math.cos(a.re)*Math.sinh(a.im)); }
  function cCos(a) { a=asC(a); return C(Math.cos(a.re)*Math.cosh(a.im),-Math.sin(a.re)*Math.sinh(a.im)); }
  function cTan(a) { return cDiv(cSin(a),cCos(a)); }
  function isAlmostReal(a, tol) { a=asC(a); return Math.abs(a.im) <= (tol || 1e-10) * Math.max(1,Math.abs(a.re)); }
  function formatComplex(a, digits) {
    a=asC(a); var tol=Math.pow(10,-Math.max(3,Math.min(14,digits==null?8:digits)));
    var re=Math.abs(a.re)<tol?0:a.re, im=Math.abs(a.im)<tol?0:a.im;
    if(im===0)return formatNumber(re,digits);
    if(re===0){ if(Math.abs(im-1)<tol)return 'i'; if(Math.abs(im+1)<tol)return '−i'; return formatNumber(im,digits)+'i'; }
    var sign=im<0?' − ':' + ', mag=Math.abs(im), imText=Math.abs(mag-1)<tol?'i':formatNumber(mag,digits)+'i';
    return formatNumber(re,digits)+sign+imText;
  }

  /* Safe expression parser: arithmetic and functions, never JavaScript eval. */
  var FUNCTION_NAMES = ['sin','cos','tan','asin','acos','atan','sinh','cosh','tanh','asinh','acosh','atanh','sqrt','cbrt','abs','floor','ceil','round','ln','log','exp','sign','min','max','pow','re','im','conj'];
  function normalizeExpr(s) {
    return enDigits(s).replace(/π/g,'pi').replace(/θ/g,'t').replace(/\u03c0/g,'pi').replace(/×/g,'*').replace(/÷/g,'/').replace(/·/g,'*').replace(/²/g,'^2').replace(/³/g,'^3').replace(/\[/g,'(').replace(/\]/g,')').replace(/−/g,'-').trim();
  }
  function tokenizeExpression(source) {
    var s=normalizeExpr(source), raw=[], i=0;
    while(i<s.length){
      if(/\s/.test(s[i])){i++;continue;}
      var rest=s.slice(i), nm=rest.match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?/i), id=rest.match(/^[a-zA-Z_]+/);
      if(nm){raw.push({t:'num',v:Number(nm[0])});i+=nm[0].length;continue;}
      if(id){raw.push({t:'id',v:id[0].toLowerCase()});i+=id[0].length;continue;}
      var ch=s[i]; if('+-*/^(),'.indexOf(ch)>=0){raw.push({t:ch,v:ch});i++;continue;}
      throw new Error('نماد نامعتبر در عبارت: «'+ch+'».');
    }
    var out=[];
    for(var k=0;k<raw.length;k++){
      var a=raw[k], b=raw[k+1]; out.push(a);
      if(!b)continue;
      var aEnd=a.t==='num'||a.t===')'||a.t==='id';
      var bStart=b.t==='num'||b.t==='id'||b.t==='(';
      var functionCall=a.t==='id'&&FUNCTION_NAMES.indexOf(a.v)>=0&&b.t==='(';
      if(aEnd&&bStart&&!functionCall&&a.t!==','&&b.t!==')'&&b.t!==',')out.push({t:'*',v:'*'});
    }
    return out;
  }
  function parseExpression(source, complexMode, angleMode) {
    var tokens=tokenizeExpression(source), pos=0, angle=angleMode||'RAD';
    if(!tokens.length)throw new Error('ابتدا یک عبارت وارد کن.');
    function peek(){return tokens[pos];}
    function eat(t){if(peek()&&peek().t===t){pos++;return true;}return false;}
    function real(n){if(complexMode)return C(n,0);return n;}
    function add(a,b){return complexMode?cAdd(a,b):a+b;}
    function sub(a,b){return complexMode?cSub(a,b):a-b;}
    function mul(a,b){return complexMode?cMul(a,b):a*b;}
    function div(a,b){return complexMode?cDiv(a,b):a/b;}
    function neg(a){return complexMode?cNeg(a):-a;}
    function pow(a,b){return complexMode?cPow(a,b):Math.pow(a,b);}
    function magnitude(a){return complexMode?cAbs(a):Math.abs(a);}
    function call(name,args){
      var a=args[0], b=args[1], isC=complexMode;
      function trig(v,fn){return isC?fn(v):fn(angle==='DEG'?v*Math.PI/180:v);}
      function inv(v,fn){var r=isC?fn(v):fn(v);return (!isC&&angle==='DEG')?r*180/Math.PI:r;}
      if(name==='sin')return trig(a,cSinOrMathSin);
      if(name==='cos')return trig(a,cCosOrMathCos);
      if(name==='tan')return isC?cTan(a):Math.tan(angle==='DEG'?a*Math.PI/180:a);
      if(name==='asin'||name==='acos'||name==='atan'){if(isC)throw new Error('توابع مثلثاتی معکوس برای ورودی مختلط در این نسخه پشتیبانی نمی‌شوند.');return inv(a,Math[name]);}
      if(name==='sqrt')return isC?cSqrt(a):Math.sqrt(a); if(name==='cbrt')return isC?cPow(a,C(1/3,0)):Math.cbrt(a);
      if(name==='abs')return isC?cAbs(a):Math.abs(a);
      if(name==='floor'||name==='ceil'||name==='round'||name==='sign'){if(isC&&a.im!==0)throw new Error('این تابع فقط برای مقدار حقیقی تعریف شده است.');return Math[name](isC?a.re:a);}
      if(name==='ln'||name==='log'){if(isC){var logarithm=cLog(a);return name==='log'?cDiv(logarithm,C(Math.LN10,0)):logarithm;}return name==='log'?Math.log10(a):Math.log(a);}
      if(name==='exp')return isC?cExp(a):Math.exp(a);
      if(name==='sinh')return isC?cMul(C(.5,0),cSub(cExp(a),cExp(cNeg(a)))):Math.sinh(a);
      if(name==='cosh')return isC?cMul(C(.5,0),cAdd(cExp(a),cExp(cNeg(a)))):Math.cosh(a);
      if(name==='tanh')return isC?cDiv(cSub(cExp(a),cExp(cNeg(a))),cAdd(cExp(a),cExp(cNeg(a)))):Math.tanh(a);
      if(name==='asinh'||name==='acosh'||name==='atanh'){if(isC)throw new Error('تابع معکوس هذلولوی در ورودی مختلط در این نسخه پشتیبانی نمی‌شود.');return Math[name](a);}
      if(name==='min'||name==='max'){if(isC&&args.some(function(v){return v.im!==0;}))throw new Error('min و max فقط برای مقادیر حقیقی هستند.');var nums=args.map(function(v){return isC?v.re:v;});return Math[name].apply(Math,nums);}
      if(name==='pow')return pow(a,b); if(name==='re')return isC?a.re:a; if(name==='im')return isC?a.im:0; if(name==='conj')return isC?cConj(a):a;
      throw new Error('تابع '+name+' شناخته‌شده نیست.');
    }
    function cSinOrMathSin(v){return complexMode?cSin(v):Math.sin(v);}
    function cCosOrMathCos(v){return complexMode?cCos(v):Math.cos(v);}
    function primary(){
      var tk=peek(); if(!tk)throw new Error('عبارت کامل نیست.');
      if(eat('+')){var plusValue=expression(25);return {evaluator:function(env){return plusValue(env||{});}};}
      if(eat('-')){var minusValue=expression(25);return {evaluator:function(env){return neg(minusValue(env||{}));}};}
      if(eat('(')){var v=expression(0);if(!eat(')'))throw new Error('پرانتز بسته نشده است.');return {evaluator:function(env){return v(env||{});}};}
      if(tk.t==='num'){pos++;return real(tk.v);}
      if(tk.t==='id'){
        pos++;var name=tk.v;
        if(FUNCTION_NAMES.indexOf(name)>=0&&eat('(')){
          var args=[];if(!eat(')')){do{args.push(expression(0));}while(eat(','));if(!eat(')'))throw new Error('پرانتز تابع بسته نشده است.');}
          if((name==='pow'&&args.length!==2)||(['min','max'].indexOf(name)>=0?args.length<1:args.length!==1&&name!=='pow'))throw new Error('تعداد ورودی‌های تابع '+name+' درست نیست.');
          return {evaluator:function(env){return call(name,args.map(function(argument){return argument(env||{});}));}};
        }
        if(name==='pi')return real(Math.PI);if(name==='e')return real(Math.E);if(name==='i'){if(!complexMode)throw new Error('واحد موهومی i در نمودار دوبعدی قابل استفاده نیست.');return C(0,1);}
        return {variable:name};
      }
      throw new Error('عبارت از این قسمت قابل خواندن نیست.');
    }
    function expression(minPrec){
      var left=primary();
      if(left&&left.evaluator){left=left.evaluator;}
      else if(left&&left.variable){var variable=left.variable;left=function(env){if(!Object.prototype.hasOwnProperty.call(env||{},variable))throw new Error('متغیر '+variable+' برای این عبارت تعریف نشده است.');return complexMode?asC(env[variable]):Number(env[variable]);};}
      else {var constant=left;left=function(){return constant;};}
      while(peek()){
        var op=peek().t, prec=op==='+'||op==='-'?10:op==='*'||op==='/'?20:op==='^'?30:-1;
        if(prec<minPrec)break;pos++;
        var right=expression(op==='^'?prec:prec+1), prior=left;
        left=(function(op,prior,right){return function(env){var a=prior(env),b=right(env);if(op==='+')return add(a,b);if(op==='-')return sub(a,b);if(op==='*')return mul(a,b);if(op==='/')return div(a,b);if(op==='^')return pow(a,b);};})(op,prior,right);
      }
      return left;
    }
    var fn=expression(0);if(pos!==tokens.length)throw new Error('بخشی از عبارت قابل پردازش نیست.');
    return function(env){var result=fn(env||{});if(complexMode){result=asC(result);if(!Number.isFinite(result.re)||!Number.isFinite(result.im))throw new Error('نتیجهٔ عبارت عددی و محدود نیست.');return result;}if(!Number.isFinite(result))throw new Error('نتیجهٔ عبارت عددی و محدود نیست.');return result;};
  }
  function parseComplex(raw,label){return parseComplexInput(raw,label);}
  function parseComplexInput(raw,label){try{return parseExpression(String(raw),true,'RAD')({});}catch(e){throw new Error((label?label+'؛ ':'')+(e.message||'عبارت معتبر نیست.'));}}
  function parseRealInput(raw,label){var z=parseComplexInput(raw,label);if(!isAlmostReal(z,1e-12))throw new Error((label?label+'؛ ':'')+'در این قسمت عدد حقیقی لازم است.');return z.re;}
  function compileReal(raw,angle){return parseExpression(raw,false,angle||'RAD');}

  /* A deliberately small polynomial parser for direct equation entry (no eval). */
  function polynomialTextCoefficients(source){
    var sides=String(source||'').split('=');if(sides.length>2)throw new Error('معادله فقط باید یک علامت مساوی داشته باشد.');
    function parsePoly(expr){var tokens=tokenizeExpression(expr),pos=0;if(!tokens.length)throw new Error('هر دو طرف معادله باید عبارت داشته باشند.');
      function peek(){return tokens[pos];}function eat(t){if(peek()&&peek().t===t){pos++;return true;}return false;}
      function trim(a){while(a.length>1&&Math.abs(a[a.length-1])<1e-13)a.pop();return a;}
      function plus(a,b,sgn){var n=Math.max(a.length,b.length),r=Array(n).fill(0);for(var i=0;i<n;i++)r[i]=(a[i]||0)+sgn*(b[i]||0);return trim(r);}
      function multiply(a,b){var r=Array(a.length+b.length-1).fill(0);for(var i=0;i<a.length;i++)for(var j=0;j<b.length;j++)r[i+j]+=a[i]*b[j];if(r.length>5)throw new Error('درجهٔ عبارت نباید از چهار بیشتر باشد.');return trim(r);}
      function primary(){var tk=peek();if(!tk)throw new Error('عبارت کامل نیست.');if(eat('(')){var v=expression();if(!eat(')'))throw new Error('پرانتز بسته نشده است.');return v;}if(tk.t==='num'){pos++;return [tk.v];}if(tk.t==='id'){pos++;if(tk.v==='x')return [0,1];if(tk.v==='pi')return [Math.PI];if(tk.v==='e')return [Math.E];throw new Error('در ورود مستقیم، فقط متغیر x و ثابت‌های عددی مجازند.');}throw new Error('عبارت معادله قابل خواندن نیست.');}
      function power(){var a=primary();if(eat('^')){var tk=peek();if(!tk||tk.t!=='num'||!Number.isInteger(tk.v)||tk.v<0||tk.v>4)throw new Error('توان باید عدد صحیحی بین صفر و چهار باشد.');pos++;var n=tk.v,r=[1];for(var k=0;k<n;k++)r=multiply(r,a);return r;}return a;}
      function unary(){if(eat('+'))return unary();if(eat('-'))return unary().map(function(v){return -v;});return power();}
      function product(){var a=unary();while(peek()&&(peek().t==='*'||peek().t==='/')){var op=peek().t;pos++;var b=unary();if(op==='*')a=multiply(a,b);else{if(b.length!==1||Math.abs(b[0])<1e-14)throw new Error('تقسیم چندجمله‌ای فقط بر عدد ثابتِ غیرصفر مجاز است.');a=a.map(function(v){return v/b[0];});}}return a;}
      function expression(){var a=product();while(peek()&&(peek().t==='+'||peek().t==='-')){var op=peek().t;pos++;a=plus(a,product(),op==='+'?1:-1);}return a;}
      var result=expression();if(pos!==tokens.length)throw new Error('از توابع غیرچندجمله‌ای در ورودی مستقیم استفاده نکن.');return trim(result);
    }
    var left=parsePoly(sides[0]),right=sides.length===2?parsePoly(sides[1]):[0],result=left.slice();for(var i=0;i<right.length;i++)result[i]=(result[i]||0)-(right[i]||0);while(result.length>1&&Math.abs(result[result.length-1])<1e-11)result.pop();if(result.length===1){if(Math.abs(result[0])<1e-11)throw new Error('این تساوی برای همهٔ مقادیر x برقرار است؛ ریشهٔ یکتا یا محدود ندارد.');throw new Error('این معادله ناسازگار است و ریشه‌ای ندارد.');}if(result.length>5)throw new Error('حداکثر درجهٔ قابل حل چهار است.');return result.reverse();
  }

  /* Polynomial root solver: simultaneous Aberth-Ehrlich iterations for degree 1–4. */
  function polyEval(coefs,z){var v=asC(coefs[0]);for(var i=1;i<coefs.length;i++)v=cAdd(cMul(v,z),asC(coefs[i]));return v;}
  function polyDerivative(coefs){var n=coefs.length-1;return coefs.slice(0,-1).map(function(c,i){return cMul(c,n-i);});}
  function polynomialRoots(coefs){
    coefs=coefs.map(asC);var degree=coefs.length-1;if(degree<1||degree>4)throw new Error('درجهٔ معادله باید بین ۱ تا ۴ باشد.');
    var scale=cAbs(coefs[0]);if(scale<1e-14)throw new Error('ضریب جملهٔ دارای بالاترین توان نباید صفر باشد.');
    coefs=coefs.map(function(c){return cDiv(c,coefs[0]);});coefs[0]=C(1,0);
    if(degree===1)return [cNeg(coefs[1])];
    if(degree===2){var disc=cSub(cMul(coefs[1],coefs[1]),cMul(C(4,0),coefs[2])),sq=cSqrt(disc),den=C(2,0);return [cDiv(cAdd(cNeg(coefs[1]),sq),den),cDiv(cSub(cNeg(coefs[1]),sq),den)];}
    var radius=1;
    for(var k=1;k<coefs.length;k++)radius=Math.max(radius,1+cAbs(coefs[k]));
    var center=cMul(C(-1/degree,0),coefs[1]);
    var roots=[];
    for(var j=0;j<degree;j++){var theta=2*Math.PI*(j+.37)/degree;roots.push(cAdd(center,C(radius*Math.cos(theta),radius*Math.sin(theta))));}
    var deriv=polyDerivative(coefs), converged=false;
    for(var iter=0;iter<2400;iter++){
      var maxDelta=0, next=roots.map(function(r){return C(r.re,r.im);});
      for(var i=0;i<degree;i++){
        var zi=roots[i], p=polyEval(coefs,zi), dp=polyEval(deriv,zi);
        if(cAbs(dp)<1e-24)continue;
        var w=cDiv(p,dp), sum=C(0,0);
        for(var q=0;q<degree;q++)if(q!==i){var diff=cSub(zi,roots[q]);if(cAbs(diff)>1e-24)sum=cAdd(sum,cDiv(C(1,0),diff));}
        var den=cSub(C(1,0),cMul(w,sum));if(cAbs(den)<1e-18)continue;
        var delta=cDiv(w,den);if(cAbs(delta)>radius*2)delta=cMul(delta,C(radius*2/cAbs(delta),0));
        next[i]=cSub(zi,delta);maxDelta=Math.max(maxDelta,cAbs(delta));
      }
      roots=next;
      if(maxDelta<2e-13){converged=true;break;}
    }
    /* Polish simple roots, then collapse numerically split repeated roots only
       when a multiplicity-aware Newton step verifies a genuinely tiny residual. */
    for(var p=0;p<degree;p++){for(var n=0;n<12;n++){var f=polyEval(coefs,roots[p]),df=polyEval(deriv,roots[p]);if(cAbs(df)<1e-18)break;var d=cDiv(f,df);if(cAbs(d)>1)break;roots[p]=cSub(roots[p],d);if(cAbs(d)<1e-14)break;}}
    var clustered=Array(degree).fill(false);
    for(var ci=0;ci<degree;ci++){
      if(clustered[ci])continue;
      var group=[ci];clustered[ci]=true;
      for(var cj=ci+1;cj<degree;cj++)if(!clustered[cj]&&cAbs(cSub(roots[ci],roots[cj]))<1e-3*Math.max(1,cAbs(roots[ci]))){group.push(cj);clustered[cj]=true;}
      if(group.length>1){
        var z=C(0,0);group.forEach(function(idx){z=cAdd(z,roots[idx]);});z=cMul(z,C(1/group.length,0));
        for(var mi=0;mi<100;mi++){var mf=polyEval(coefs,z),md=polyEval(deriv,z);if(cAbs(md)<1e-25)break;var mstep=cDiv(cMul(mf,C(group.length,0)),md);if(cAbs(mstep)>1)break;z=cSub(z,mstep);if(cAbs(mstep)<1e-14)break;}
        if(cAbs(polyEval(coefs,z))<1e-18)group.forEach(function(idx){roots[idx]=C(z.re,z.im);});
      }
    }
    roots.sort(function(a,b){if(Math.abs(a.re-b.re)>1e-9)return a.re-b.re;return a.im-b.im;});
    var maxResidual=roots.reduce(function(m,z){return Math.max(m,cAbs(polyEval(coefs,z)));},0);
    if(!converged&&maxResidual>1e-7)throw new Error('حل عددی به دقت کافی نرسید؛ ضرایب را بررسی یا ساده‌تر وارد کن.');
    if(maxResidual>1e-6)throw new Error('دقت جواب برای این ضرایب کافی نیست؛ ممکن است ریشه‌ها بسیار نزدیک یا چندگانه باشند.');
    return roots;
  }

  /* Pivoted complex Gaussian elimination and matrix operations. */
  function cloneMatrix(A){return A.map(function(row){return row.map(asC);});}
  function determinant(A){
    var n=A.length;if(!n||A.some(function(r){return r.length!==n;}))throw new Error('ماتریس باید مربعی باشد.');
    var M=cloneMatrix(A), sign=1, det=C(1,0), scale=1;
    M.forEach(function(r){r.forEach(function(v){scale=Math.max(scale,cAbs(v));});});var eps=1e-13*scale;
    for(var k=0;k<n;k++){
      var pivot=k;for(var i=k+1;i<n;i++)if(cAbs(M[i][k])>cAbs(M[pivot][k]))pivot=i;
      if(cAbs(M[pivot][k])<eps)return C(0,0);
      if(pivot!==k){var tmp=M[k];M[k]=M[pivot];M[pivot]=tmp;sign=-sign;}
      var pv=M[k][k];det=cMul(det,pv);
      for(var r=k+1;r<n;r++){var factor=cDiv(M[r][k],pv);for(var c=k+1;c<n;c++)M[r][c]=cSub(M[r][c],cMul(factor,M[k][c]));}
    }
    return cMul(det,C(sign,0));
  }
  function inverseMatrix(A){
    var n=A.length;if(!n||A.some(function(r){return r.length!==n;}))throw new Error('فقط ماتریس مربعی معکوس‌پذیر است.');
    var M=cloneMatrix(A), I=Array.from({length:n},function(_,r){return Array.from({length:n},function(_,c){return C(r===c?1:0,0);});});
    var scale=1;M.forEach(function(r){r.forEach(function(v){scale=Math.max(scale,cAbs(v));});});var eps=1e-13*scale;
    for(var k=0;k<n;k++){
      var pivot=k;for(var i=k+1;i<n;i++)if(cAbs(M[i][k])>cAbs(M[pivot][k]))pivot=i;
      if(cAbs(M[pivot][k])<eps)throw new Error('دترمینان ماتریس صفر یا بسیار نزدیک به صفر است؛ معکوس وجود ندارد.');
      if(pivot!==k){var tmp=M[k];M[k]=M[pivot];M[pivot]=tmp;tmp=I[k];I[k]=I[pivot];I[pivot]=tmp;}
      var pv=M[k][k];for(var j=0;j<n;j++){M[k][j]=cDiv(M[k][j],pv);I[k][j]=cDiv(I[k][j],pv);}
      for(var r=0;r<n;r++)if(r!==k){var f=M[r][k];for(var c=0;c<n;c++){M[r][c]=cSub(M[r][c],cMul(f,M[k][c]));I[r][c]=cSub(I[r][c],cMul(f,I[k][c]));}}
    }
    return I;
  }
  function solveLinearComplex(A,b){
    var n=A.length;if(!n||A.some(function(r){return r.length!==n;})||b.length!==n)throw new Error('ابعاد دستگاه درست نیست.');
    var M=cloneMatrix(A).map(function(r,i){r.push(asC(b[i]));return r;}), scale=1;
    M.forEach(function(r){r.forEach(function(v){scale=Math.max(scale,cAbs(v));});});var eps=1e-12*scale, pivots=[], row=0;
    for(var col=0;col<n&&row<n;col++){
      var pivot=row;for(var i=row+1;i<n;i++)if(cAbs(M[i][col])>cAbs(M[pivot][col]))pivot=i;
      if(cAbs(M[pivot][col])<eps)continue;
      if(pivot!==row){var tmp=M[row];M[row]=M[pivot];M[pivot]=tmp;}
      var pv=M[row][col];for(var c=col;c<=n;c++)M[row][c]=cDiv(M[row][c],pv);
      for(var r=0;r<n;r++)if(r!==row){var f=M[r][col];if(cAbs(f)<eps)continue;for(var j=col;j<=n;j++)M[r][j]=cSub(M[r][j],cMul(f,M[row][j]));}
      pivots.push(col);row++;
    }
    var rankA=pivots.length, inconsistent=false;
    for(var rr=rankA;rr<n;rr++){var norm=0;for(var cc=0;cc<n;cc++)norm=Math.max(norm,cAbs(M[rr][cc]));if(norm<eps&&cAbs(M[rr][n])>=eps)inconsistent=true;}
    if(inconsistent)return {status:'none',rank:rankA};
    if(rankA<n)return {status:'infinite',rank:rankA};
    var x=Array.from({length:n},function(){return C(0,0);});for(var p=0;p<rankA;p++)x[pivots[p]]=M[p][n];
    var det=determinant(A);
    return {status:'unique',rank:rankA,x:x,det:det};
  }
  function matrixMultiply(A,B){var n=A.length,m=B.length,p=B[0].length;if(A[0].length!==m)throw new Error('تعداد ستون‌های ماتریس اول باید با تعداد سطرهای ماتریس دوم برابر باشد.');return A.map(function(row){return Array.from({length:p},function(_,j){var s=C(0,0);for(var k=0;k<m;k++)s=cAdd(s,cMul(row[k],B[k][j]));return s;});});}
  function matrixAdd(A,B,sign){return A.map(function(row,i){return row.map(function(v,j){return sign===-1?cSub(v,B[i][j]):cAdd(v,B[i][j]);});});}
  function transposeMatrix(A){return A[0].map(function(_,j){return A.map(function(row){return row[j];});});}

  /* Weighted descriptive statistics. */
  function weightedStatistics(rows){
    rows.forEach(function(r){if(!Number.isFinite(r.x)||!Number.isFinite(r.w)||r.w<0)throw new Error('داده باید عدد محدود و وزن باید عدد نامنفی باشد.');});
    var vals=rows.filter(function(r){return r.w>0;});if(!vals.length)throw new Error('حداقل یک وزن مثبت وارد کن.');
    var sw=0,sx=0,min=Infinity,max=-Infinity,allPositive=true,logSum=0,recip=0;
    vals.forEach(function(r){if(!Number.isFinite(r.x)||!Number.isFinite(r.w)||r.w<0)throw new Error('داده و وزن باید عدد محدود و وزن نامنفی باشد.');sw+=r.w;sx+=r.w*r.x;min=Math.min(min,r.x);max=Math.max(max,r.x);if(r.x<=0)allPositive=false;if(r.x>0)logSum+=r.w*Math.log(r.x);if(r.x!==0)recip+=r.w/r.x;});
    var mean=sx/sw, variance=vals.reduce(function(s,r){return s+r.w*Math.pow(r.x-mean,2);},0)/sw, sd=Math.sqrt(Math.max(0,variance));
    var geometric=allPositive?Math.exp(logSum/sw):null, harmonic=(allPositive&&Math.abs(recip)>1e-15)?sw/recip:null, cv=mean>0?sd/mean*100:null;
    var ordered=vals.slice().sort(function(a,b){return a.x-b.x;}),half=sw/2,cumulative=0,median=ordered[ordered.length-1].x;
    for(var oi=0;oi<ordered.length;oi++){cumulative+=ordered[oi].w;if(cumulative>half+1e-12){median=ordered[oi].x;break;}if(Math.abs(cumulative-half)<=1e-12&&oi+1<ordered.length){median=(ordered[oi].x+ordered[oi+1].x)/2;break;}}
    var modeWeights=new Map();ordered.forEach(function(r){modeWeights.set(r.x,(modeWeights.get(r.x)||0)+r.w);});var maxModeWeight=Math.max.apply(Math,Array.from(modeWeights.values())),modes=modeWeights.size===ordered.length?[]:Array.from(modeWeights.entries()).filter(function(e){return Math.abs(e[1]-maxModeWeight)<1e-12;}).map(function(e){return e[0];});
    return {count:vals.length,sumWeight:sw,mean:mean,geometric:geometric,harmonic:harmonic,variance:variance,sd:sd,range:max-min,cv:cv,min:min,max:max,median:median,modes:modes};
  }

  /* Probability, combinatorics and binomial distribution utilities. */
  function logFactorial(n){var total=0;for(var i=2;i<=n;i++)total+=Math.log(i);return total;}
  function logCombination(n,r){r=Math.min(r,n-r);return logFactorial(n)-logFactorial(r)-logFactorial(n-r);}
  function formatFromLog(logValue){if(logValue===-Infinity)return '۰';var exponent=Math.floor(logValue/Math.LN10),mantissa=Math.exp(logValue-exponent*Math.LN10);if(exponent<15&&exponent>-7)return formatNumber(Math.exp(logValue),10);return formatNumber(mantissa,8)+' × ۱۰^'+faDigits(exponent);}
  function probabilityEvents(a,b,intersection){
    [a,b,intersection].forEach(function(v){if(!Number.isFinite(v)||v<0||v>1)throw new Error('احتمال‌ها باید بین صفر و یک باشند.');});
    if(intersection>Math.min(a,b)+1e-12)throw new Error('احتمال اشتراک نمی‌تواند از احتمال هیچ‌یک از دو رویداد بیشتر باشد.');
    var union=a+b-intersection;if(union>1+1e-12)throw new Error('مقادیر واردشده با قانون احتمال سازگار نیستند؛ احتمال اجتماع از یک بیشتر شده است.');
    return {complementA:1-a,complementB:1-b,union:Math.min(1,union),conditionalAonB:b>0?intersection/b:null,conditionalBonA:a>0?intersection/a:null,independent:Math.abs(intersection-a*b)<1e-10};
  }
  function binomialDistribution(n,k,p){
    if(!Number.isInteger(n)||n<0||n>2000)throw new Error('تعداد آزمایش‌ها باید عدد صحیحی بین صفر و ۲۰۰۰ باشد.');
    if(!Number.isInteger(k)||k<0||k>n)throw new Error('تعداد موفقیت‌ها باید عدد صحیحی بین صفر و n باشد.');
    if(!Number.isFinite(p)||p<0||p>1)throw new Error('احتمال موفقیت باید بین صفر و یک باشد.');
    function logP(j){if(p===0)return j===0?0:-Infinity;if(p===1)return j===n?0:-Infinity;return logCombination(n,j)+j*Math.log(p)+(n-j)*Math.log1p(-p);}
    var exactLog=logP(k), lowerLogs=[], upperLogs=[];for(var j=0;j<=k;j++)lowerLogs.push(logP(j));for(var u=k;u<=n;u++)upperLogs.push(logP(u));
    function logSumExp(values){var m=Math.max.apply(Math,values);if(m===-Infinity)return 0;return Math.exp(m)*values.reduce(function(sum,v){return sum+Math.exp(v-m);},0);}
    var lower=logSumExp(lowerLogs),upper=logSumExp(upperLogs);
    return {exact:exactLog<-745?0:Math.exp(exactLog),cumulative:Math.min(1,lower),upper:Math.min(1,upper),mean:n*p,variance:n*p*(1-p),sd:Math.sqrt(n*p*(1-p)),exactText:formatFromLog(exactLog),cumulativeText:formatNumber(lower,12),upperText:formatNumber(upper,12)};
  }
  function combinatorics(n,r){
    if(!Number.isInteger(n)||!Number.isInteger(r)||n<0||r<0||r>n||n>10000)throw new Error('n و r باید اعداد صحیح باشند و ۰ ≤ r ≤ n ≤ ۱۰۰۰۰ باشد.');
    var logN=logFactorial(n),logP=logN-logFactorial(n-r),logC=logP-logFactorial(r);
    return {factorial:formatFromLog(logN),permutations:formatFromLog(logP),combinations:formatFromLog(logC)};
  }

  /* Modal view builders: the Math Center is launched from the shared tools dock. */
  function modalMarkup(){
    return '<header class="amc-modal-head"><div class="amc-modal-mark" aria-hidden="true">∑</div><div class="amc-modal-title"><strong>مرکز ریاضی اترک</strong><small>محیط یکپارچهٔ محاسبات و ابزارهای علمی</small></div><div class="amc-head-tools"><span class="amc-local-tag"><i></i> پردازش روی دستگاه</span><button class="amc-copy-last" type="button" data-act="copy-last-result" title="کپی آخرین نتیجه" aria-label="کپی آخرین نتیجه">کپی نتیجه</button><span class="amc-head-copy-status" id="amcHeadCopyStatus" aria-live="polite"></span></div><button class="amc-close" id="amcClose" type="button" aria-label="بستن ابزارهای ریاضی">×</button></header>'+    '<nav class="amc-tabs" role="tablist" aria-label="ابزارهای ریاضی">'+Object.keys(TAB_LABELS).map(function(k){return '<button class="amc-tab" type="button" role="tab" data-amc-tab="'+k+'" aria-selected="false">'+ICON[k]+'<span>'+TAB_LABELS[k]+'</span></button>';}).join('')+'</nav>'+    '<div class="amc-scroll" id="amcScroll"><div class="amc-global-status" id="amcGlobalStatus" role="status" aria-live="polite" hidden></div>'+    homeMarkup()+statisticsMarkup()+graphMarkup()+equationMarkup()+matrixMarkup()+    '</div>';
  }
  function homeMarkup(){
    return '<section class="amc-view amc-home-view" id="amcViewHome" data-amc-view="home">'+
      '<div class="amc-home-hero"><div class="amc-home-hero-copy"><span class="amc-eyebrow">ATRAK • MATH STUDIO</span><h2>از مسئله تا پاسخ، <em>یک‌جا و دقیق.</em></h2><p>ابزار مناسب را انتخاب کن، داده‌ها را وارد کن و نتیجه را با چند لمس دریافت کن.</p></div><div class="amc-home-hero-art" aria-hidden="true"><span>∑</span><i>ƒ(x)</i><b>√</b></div></div>'+
      '<div class="amc-home-search"><span aria-hidden="true">⌕</span><input id="amcToolSearch" type="search" placeholder="جست‌وجوی ابزار؛ مثلاً میانگین، ریشه، نمودار یا بردار…" autocomplete="off" aria-label="جست‌وجوی ابزارهای ریاضی"><kbd>/</kbd><button type="button" id="amcSearchClear" aria-label="پاک‌کردن جست‌وجو">×</button></div><div class="amc-search-note" id="amcSearchNote">چهار فضای کاری تخصصی اترک در دسترس توست.</div>'+
      '<div class="amc-home-section-head"><div><span class="amc-eyebrow">WORKSPACES</span><h3>فضاهای کاری</h3></div><span class="amc-home-count">۰۴ ابزار اصلی</span></div>'+
      '<div class="amc-workspace-grid">'+
      '<button class="amc-workspace-card" type="button" data-amc-tab="statistics" data-search="آمار احتمال میانگین میانه نما واریانس انحراف معیار ترکیب جایگشت دوجمله ای داده"><span class="amc-workspace-icon amc-stat-icon">'+ICON.statistics+'</span><span class="amc-workspace-copy"><strong>آمار و احتمال</strong><small>تحلیل داده، شاخص‌ها، قوانین احتمال و ترکیبیات</small><em>تحلیل داده‌ها <b>←</b></em></span><span class="amc-workspace-index">01</span></button>'+
      '<button class="amc-workspace-card" type="button" data-amc-tab="graph" data-search="رسم نمودار تابع دکارتی ضمنی قطبی پارامتری سینوس کسینوس محور مختصات"><span class="amc-workspace-icon amc-graph-icon">'+ICON.graph+'</span><span class="amc-workspace-copy"><strong>رسم نمودار</strong><small>توابع دکارتی، ضمنی، قطبی و پارامتری</small><em>مشاهدهٔ نمودار <b>←</b></em></span><span class="amc-workspace-index">02</span></button>'+
      '<button class="amc-workspace-card" type="button" data-amc-tab="equation" data-search="حل معادله ریشه چندجمله ای درجه یک دو سه چهار دستگاه خطی مجهول"><span class="amc-workspace-icon amc-equation-icon">'+ICON.equation+'</span><span class="amc-workspace-copy"><strong>حل معادله</strong><small>حل متنی چندجمله‌ای و دستگاه‌های خطی</small><em>شروع حل <b>←</b></em></span><span class="amc-workspace-index">03</span></button>'+
      '<button class="amc-workspace-card" type="button" data-amc-tab="matrix" data-search="ماتریس بردار دترمینان معکوس ترانهاده ضرب داخلی خارجی تصویر"><span class="amc-workspace-icon amc-matrix-icon">'+ICON.matrix+'</span><span class="amc-workspace-copy"><strong>ماتریس و بردار</strong><small>عملیات ماتریسی، دترمینان و محاسبات برداری</small><em>محاسبات خطی <b>←</b></em></span><span class="amc-workspace-index">04</span></button></div>'+
      '<div class="amc-home-lower"><div class="amc-home-panel amc-quick-panel"><div class="amc-home-section-head"><div><span class="amc-eyebrow">QUICK START</span><h3>شروع سریع</h3></div><span class="amc-mini-mark">✦</span></div><p>برای آشنایی با ابزارها، یکی از نمونه‌های آماده را بارگذاری کن.</p><div class="amc-quick-actions"><button type="button" data-amc-quick="stats">نمونهٔ آماری</button><button type="button" data-amc-quick="equation">معادلهٔ نمونه</button><button type="button" data-amc-quick="graph">نمودار سینوسی</button><button type="button" data-amc-quick="matrix">ماتریس نمونه</button></div></div>'+
      '<div class="amc-home-panel amc-recent-panel"><div class="amc-home-section-head"><div><span class="amc-eyebrow">RECENT ACTIVITY</span><h3>فعالیت‌های اخیر</h3></div><span class="amc-mini-mark">↺</span></div><div id="amcRecentList" class="amc-recent-list"><div class="amc-recent-empty">هنوز محاسبه‌ای انجام نشده است. اولین محاسبه را شروع کن.</div></div></div></div>'+
      '<div class="amc-home-footnote"><span>⌘</span> میانبرها: <b>/</b> جست‌وجو، <b>Ctrl + Enter</b> محاسبه، <b>Esc</b> بستن پنجره <i>•</i> داده‌ها فقط در همین مرورگر پردازش می‌شوند.</div>'+
      '</section>';
  }
  function viewIntro(title,desc,symbol){return '<div class="amc-view-intro"><div><h3>'+title+'</h3><p>'+desc+'</p></div><span class="amc-view-symbol" aria-hidden="true">'+symbol+'</span></div>';}
  function statisticsMarkup(){
    return '<section class="amc-view" id="amcViewStatistics" data-amc-view="statistics">'+viewIntro('آمار و احتمال','داده‌ها را همراه با وزن وارد کن تا شاخص‌های مرکزی و پراکندگی محاسبه شوند.','Σ')+
      '<div class="amc-layout"><div class="amc-card"><div class="amc-card-title"><span>ورود و مدیریت داده‌ها</span><small>حداکثر ۲۵۰ ردیف</small></div><div class="amc-data-table-wrap"><table class="amc-data-table"><thead><tr><th>ردیف</th><th>داده (x)</th><th>وزن (w)</th><th>حذف</th></tr></thead><tbody id="amcStatRows"></tbody></table></div><div class="amc-actions"><button class="amc-secondary" type="button" data-act="stat-add">＋ افزودن ردیف</button><button class="amc-secondary" type="button" data-act="stat-sample">بارگذاری نمونه</button></div><div class="amc-bulk-entry"><label for="amcStatBulk">ورود سریع داده‌ها</label><textarea class="amc-textarea" id="amcStatBulk" rows="2" placeholder="مثال: ۱۲، ۱۵، ۱۵، ۱۸ یا ۱۰:۲ ۱۲:۱ ۱۵:۳"></textarea><small>مقادیر را با فاصله یا ویرگول جدا کن؛ برای وزن‌دار کردن از قالب مقدار:وزن استفاده کن.</small><button class="amc-secondary" type="button" data-act="stat-import">ساخت جدول از داده‌ها</button></div><div class="amc-actions"><button class="amc-primary" type="button" data-act="stat-calc">محاسبهٔ شاخص‌ها</button><button class="amc-ghost" type="button" data-act="stat-clear">پاک‌کردن همه</button></div><div class="amc-status" id="amcStatStatus" hidden aria-live="polite"></div></div>'+
      '<div class="amc-card"><div class="amc-card-title"><span>نتایج آماری</span><small>بر اساس وزن‌های واردشده</small></div><div class="amc-result-grid" id="amcStatResults"><div class="amc-result"><small>میانگین حسابی وزنی</small><strong>—</strong></div><div class="amc-result"><small>میانگین هندسی وزنی</small><strong>—</strong></div><div class="amc-result"><small>میانگین هارمونیک وزنی</small><strong>—</strong></div><div class="amc-result"><small>واریانس وزنی</small><strong>—</strong></div><div class="amc-result"><small>انحراف معیار وزنی</small><strong>—</strong></div><div class="amc-result"><small>دامنهٔ تغییرات</small><strong>—</strong></div><div class="amc-result"><small>ضریب تغییرات</small><strong>—</strong></div><div class="amc-result"><small>میانهٔ وزنی</small><strong>—</strong></div><div class="amc-result"><small>نما</small><strong>—</strong></div><div class="amc-result"><small>کمینه</small><strong>—</strong></div><div class="amc-result"><small>بیشینه</small><strong>—</strong></div></div><div class="amc-actions"><button class="amc-secondary" type="button" data-act="stat-copy">کپی نتایج</button></div><p class="amc-muted">واریانس به‌صورت جامعهٔ وزنی محاسبه می‌شود. میانگین هندسی و هارمونیک فقط برای داده‌های مثبت تعریف شده‌اند. وزن صفر در محاسبه وارد نمی‌شود.</p><div class="amc-copy-status" id="amcStatCopyStatus" aria-live="polite"></div></div></div>'+
      '<div class="amc-card amc-probability-card"><div class="amc-card-title"><span>احتمال، ترکیبیات و توزیع دوجمله‌ای</span><small>محاسبات احتمال با کنترل بازه و سازگاری ورودی‌ها</small></div><div class="amc-probability-grid">'+
      '<div class="amc-prob-block"><h4>قوانین احتمال دو رویداد</h4><div class="amc-field-grid three"><div class="amc-field"><label for="amcProbA">P(A)</label><input class="amc-input" id="amcProbA" value="0.6" inputmode="decimal"></div><div class="amc-field"><label for="amcProbB">P(B)</label><input class="amc-input" id="amcProbB" value="0.5" inputmode="decimal"></div><div class="amc-field"><label for="amcProbAB">P(A∩B)</label><input class="amc-input" id="amcProbAB" value="0.3" inputmode="decimal"></div></div><div class="amc-actions"><button class="amc-primary" type="button" data-act="prob-events">محاسبهٔ احتمال‌ها</button></div><div class="amc-result-grid" id="amcProbEventResults" hidden></div></div>'+
      '<div class="amc-prob-block"><h4>توزیع دوجمله‌ای</h4><div class="amc-field-grid three"><div class="amc-field"><label for="amcBinomialN">تعداد آزمایش‌ها (n)</label><input class="amc-input" id="amcBinomialN" value="10" inputmode="numeric"></div><div class="amc-field"><label for="amcBinomialK">تعداد موفقیت (k)</label><input class="amc-input" id="amcBinomialK" value="3" inputmode="numeric"></div><div class="amc-field"><label for="amcBinomialP">احتمال موفقیت (p)</label><input class="amc-input" id="amcBinomialP" value="0.5" inputmode="decimal"></div></div><div class="amc-actions"><button class="amc-primary" type="button" data-act="prob-binomial">محاسبهٔ توزیع</button></div><div class="amc-result-grid" id="amcBinomialResults" hidden></div></div>'+
      '<div class="amc-probability-status amc-status" id="amcProbabilityStatus" hidden aria-live="polite"></div><div class="amc-prob-block"><h4>جایگشت و ترکیب</h4><div class="amc-field-grid"><div class="amc-field"><label for="amcCombN">تعداد کل (n)</label><input class="amc-input" id="amcCombN" value="5" inputmode="numeric"></div><div class="amc-field"><label for="amcCombR">انتخاب‌شده (r)</label><input class="amc-input" id="amcCombR" value="2" inputmode="numeric"></div></div><div class="amc-actions"><button class="amc-primary" type="button" data-act="prob-combinations">محاسبهٔ جایگشت و ترکیب</button></div><div class="amc-result-grid" id="amcCombResults" hidden></div></div>'+
      '</div></div></section>';
  }
  function graphMarkup(){
    return '<section class="amc-view" id="amcViewGraph" data-amc-view="graph">'+viewIntro('رسم نمودار توابع','نمودار توابع دکارتی، ضمنی، قطبی و پارامتری را رسم کن؛ محدودهٔ افقی و عمودی، بزرگ‌نمایی و جابه‌جایی قابل تنظیم است.','ƒ')+
      '<div class="amc-layout"><div class="amc-card"><div class="amc-card-title"><span>تعریف تابع</span><small>عبارت‌ها بدون کد جاوااسکریپت پردازش می‌شوند</small></div><div class="amc-field"><label for="amcGraphType">نوع نمودار</label><select class="amc-select" id="amcGraphType"><option value="cartesian">دکارتی · y = f(x)</option><option value="implicit">ضمنی · f(x,y) = 0</option><option value="polar">قطبی · r = f(θ)</option><option value="parametric">پارامتری · x(t), y(t)</option></select></div>'+
      '<div class="amc-field" id="amcGraphOneWrap" style="margin-top:10px"><label id="amcGraphOneLabel" for="amcGraphOne">تابع بر حسب x</label><input class="amc-input" id="amcGraphOne" value="x^2" spellcheck="false" autocomplete="off" placeholder="مثلاً sin(x) + x^2"></div>'+
      '<div class="amc-field amc-hidden" id="amcGraphTwoWrap" style="margin-top:10px"><label for="amcGraphTwo" id="amcGraphTwoLabel">تابع دوم</label><input class="amc-input" id="amcGraphTwo" value="t^2" spellcheck="false" autocomplete="off"></div>'+
      '<div class="amc-preset-row"><span>نمونه‌های آماده:</span><button type="button" data-graph-preset="parabola">سهمی</button><button type="button" data-graph-preset="sine">سینوسی</button><button type="button" data-graph-preset="circle">دایره</button><button type="button" data-graph-preset="rose">گلبرگی</button></div>'+
      '<div class="amc-field-grid three" style="margin-top:10px"><div class="amc-field"><label for="amcGraphMin">حد پایین x یا t</label><input class="amc-input" id="amcGraphMin" value="-10" inputmode="decimal"></div><div class="amc-field"><label for="amcGraphMax">حد بالای x یا t</label><input class="amc-input" id="amcGraphMax" value="10" inputmode="decimal"></div><div class="amc-field"><label for="amcGraphAngle">واحد زاویه</label><select class="amc-select" id="amcGraphAngle"><option value="RAD">رادیان</option><option value="DEG">درجه</option></select></div></div>'+
      '<div class="amc-field-grid" style="margin-top:8px"><div class="amc-field"><label for="amcGraphYMin">حد پایین محور y</label><input class="amc-input" id="amcGraphYMin" value="-8" inputmode="decimal"></div><div class="amc-field"><label for="amcGraphYMax">حد بالای محور y</label><input class="amc-input" id="amcGraphYMax" value="8" inputmode="decimal"></div></div>'+
      '<div class="amc-actions"><button class="amc-primary" type="button" data-act="graph-draw">رسم نمودار</button><button class="amc-secondary" type="button" data-act="graph-reset">بازنشانی نما</button><button class="amc-ghost" type="button" data-act="graph-clear">پاک‌کردن</button></div><div class="amc-status" id="amcGraphStatus" hidden aria-live="polite"></div><p class="amc-graph-hint">توابع قابل استفاده: sin, cos, tan, asin, acos, atan, sinh, cosh, tanh, asinh, acosh, atanh, sqrt, cbrt, abs, floor, ceil, round, sign, min, max, pow, log, ln و exp. ثابت‌ها: pi و e. ضرب ضمنی مانند 2x نیز پذیرفته می‌شود. درگ برای جابه‌جایی و چرخ ماوس یا دکمه‌های بزرگ‌نمایی برای زوم.</p></div>'+
      '<div class="amc-card"><div class="amc-card-title"><span>صفحهٔ مختصات</span><div class="amc-chip-group"><button class="amc-chip" type="button" data-act="graph-zoom-in">＋</button><button class="amc-chip" type="button" data-act="graph-zoom-out">−</button></div></div><div class="amc-graph-stage"><canvas class="amc-graph-canvas" id="amcGraphCanvas" width="900" height="550" aria-label="صفحه مختصات نمودار"></canvas><div class="amc-graph-legend"><span><i></i> نمودار تابع</span><span id="amcGraphRangeLabel">x: −۱۰ تا ۱۰</span></div></div><div class="amc-copy-status" id="amcGraphCopyStatus"></div></div></div></section>';
  }
  function equationMarkup(){
    return '<section class="amc-view" id="amcViewEquation" data-amc-view="equation">'+viewIntro('حل معادله و دستگاه‌ها','ریشه‌های معادلات چندجمله‌ای تا درجهٔ چهار و دستگاه‌های خطی ۲ تا ۹ مجهولی را حساب کن.','x²')+
      '<div class="amc-card"><div class="amc-switch-row"><div class="amc-chip-group"><button class="amc-chip is-active" type="button" data-eq-mode="polynomial">معادله چندجمله‌ای</button><button class="amc-chip" type="button" data-eq-mode="system">دستگاه معادلات خطی</button></div><small class="amc-muted">نمایش جواب تا ۱۶ رقم اعشار</small></div>'+
      '<div id="amcPolynomialPanel"><div class="amc-equation-text-entry"><div class="amc-field"><label for="amcEquationText">ورود مستقیم معادله (روش آسان‌تر)</label><input class="amc-input" id="amcEquationText" placeholder="مثال: x^2 - 5*x + 6 = 0" spellcheck="false" autocomplete="off"><small>از x، عددها، +، −، ×، ÷، توان صحیح و پرانتز استفاده کن. درجهٔ مجاز تا ۴ است.</small></div><button class="amc-secondary amc-equation-sample" type="button" data-act="poly-text-sample">قرار دادن نمونه</button></div><div class="amc-manual-divider"><span>یا ضرایب را دستی وارد کن</span></div><div class="amc-field-grid three"><div class="amc-field"><label for="amcDegree">درجهٔ معادله</label><select class="amc-select" id="amcDegree"><option value="1">درجهٔ ۱</option><option value="2" selected>درجهٔ ۲</option><option value="3">درجهٔ ۳</option><option value="4">درجهٔ ۴</option></select></div><div class="amc-field"><label for="amcPolyDigits">تعداد رقم اعشار</label><select class="amc-select" id="amcPolyDigits"><option>3</option><option selected>8</option><option>12</option><option>16</option></select></div></div><div class="amc-coeff-grid" id="amcPolyCoefficients" style="margin-top:12px"></div><div class="amc-actions"><button class="amc-primary" type="button" data-act="poly-calc">حل معادله</button><button class="amc-secondary" type="button" data-act="poly-sample">نمونهٔ آموزشی</button><button class="amc-ghost" type="button" data-act="poly-clear">پاک‌کردن</button></div><div class="amc-results" id="amcPolyResults" hidden></div></div>'+
      '<div id="amcSystemPanel" class="amc-hidden"><div class="amc-field-grid three"><div class="amc-field"><label for="amcSystemSize">تعداد معادله و مجهول</label><select class="amc-select" id="amcSystemSize">'+Array.from({length:8},function(_,i){return '<option value="'+(i+2)+'" '+(i===0?'selected':'')+'>'+(i+2)+' معادله و مجهول</option>';}).join('')+'</select></div><div class="amc-field"><label for="amcSystemDigits">تعداد رقم اعشار</label><select class="amc-select" id="amcSystemDigits"><option>3</option><option selected>8</option><option>12</option><option>16</option></select></div></div><div class="amc-muted" style="margin:10px 0 7px">ضرایب هر مجهول را وارد کن؛ ستون آخر سمت راست مقدار ثابت معادله است.</div><div class="amc-table-inputs" id="amcSystemInputs"></div><div class="amc-actions"><button class="amc-primary" type="button" data-act="system-calc">حل دستگاه</button><button class="amc-secondary" type="button" data-act="system-sample">نمونهٔ آموزشی</button><button class="amc-ghost" type="button" data-act="system-clear">پاک‌کردن</button></div><div class="amc-results" id="amcSystemResults" hidden></div></div></div></section>';
  }
  function matrixMarkup(){
    return '<section class="amc-view" id="amcViewMatrix" data-amc-view="matrix">'+viewIntro('ماتریس و بردار','عملیات ماتریسی تا مرتبهٔ ۹ و محاسبات بردارهای دوبعدی و سه‌بعدی را انجام بده.','A⃗')+
      '<div class="amc-card"><div class="amc-switch-row"><div class="amc-chip-group"><button class="amc-chip is-active" type="button" data-matrix-mode="matrix">عملیات ماتریسی</button><button class="amc-chip" type="button" data-matrix-mode="vector">عملیات برداری</button></div><small class="amc-muted">اعداد حقیقی و مختلط</small></div>'+
      '<div id="amcMatrixPanel"><div class="amc-field-grid three"><div class="amc-field"><label for="amcMatrixRows">تعداد سطرهای A</label><select class="amc-select" id="amcMatrixRows">'+Array.from({length:9},function(_,i){return '<option value="'+(i+1)+'" '+(i===1?'selected':'')+'>'+(i+1)+'</option>';}).join('')+'</select></div><div class="amc-field"><label for="amcMatrixCols">تعداد ستون‌های A</label><select class="amc-select" id="amcMatrixCols">'+Array.from({length:9},function(_,i){return '<option value="'+(i+1)+'" '+(i===1?'selected':'')+'>'+(i+1)+'</option>';}).join('')+'</select></div><div class="amc-field"><label for="amcMatrixOperation">عملیات</label><select class="amc-select" id="amcMatrixOperation"><option value="det">دترمینان | det(A)</option><option value="inverse">معکوس | A⁻¹</option><option value="transpose">ترانهاده | Aᵀ</option><option value="trace">اثر ماتریس | tr(A)</option><option value="add">جمع | A + B</option><option value="subtract">تفریق | A − B</option><option value="multiply">ضرب | A × B</option></select></div><div class="amc-field" id="amcMatrixBColsWrap"><label for="amcMatrixBCols">تعداد ستون‌های B</label><select class="amc-select" id="amcMatrixBCols">'+Array.from({length:9},function(_,i){return '<option value="'+(i+1)+'" '+(i===1?'selected':'')+'>'+(i+1)+'</option>';}).join('')+'</select></div></div><div class="amc-muted amc-matrix-shape-note" id="amcMatrixShapeNote">اندازهٔ B بر اساس عملیات انتخابی تنظیم می‌شود.</div><div class="amc-field-grid" style="margin-top:11px"><div class="amc-card" style="margin:0;padding:10px"><div class="amc-card-title"><span id="amcMatrixALabel">ماتریس A · ۲ × ۲</span><button class="amc-chip" type="button" data-act="matrix-identity">ماتریس یکانی</button><button class="amc-chip" type="button" data-act="matrix-sample">نمونه</button></div><div class="amc-table-inputs" id="amcMatrixAInputs"></div></div><div class="amc-card" id="amcMatrixBWrap" style="margin:0;padding:10px"><div class="amc-card-title"><span id="amcMatrixBLabel">ماتریس B · ۲ × ۲</span><button class="amc-chip" type="button" data-act="matrix-zero-b">صفر کردن</button></div><div class="amc-table-inputs" id="amcMatrixBInputs"></div></div></div><div class="amc-actions"><button class="amc-primary" type="button" data-act="matrix-calc">محاسبهٔ عملیات</button><button class="amc-ghost" type="button" data-act="matrix-clear">پاک‌کردن ورودی‌ها</button></div><div class="amc-results" id="amcMatrixResults" hidden></div></div>'+
      '<div id="amcVectorPanel" class="amc-hidden"><div class="amc-field-grid three"><div class="amc-field"><label for="amcVectorSize">ابعاد بردار</label><select class="amc-select" id="amcVectorSize"><option value="2">دوبعدی</option><option value="3" selected>سه‌بعدی</option></select></div><div class="amc-field"><label for="amcVectorOperation">عملیات برداری</label><select class="amc-select" id="amcVectorOperation"><option value="add">جمع A + B</option><option value="subtract">تفریق A − B</option><option value="dot">ضرب داخلی A · B</option><option value="cross">ضرب خارجی A × B (سه‌بعدی)</option><option value="length">اندازهٔ هر دو بردار</option><option value="angle">زاویهٔ بین دو بردار</option><option value="projection">تصویر بردار A روی B</option></select></div></div><div class="amc-field-grid" style="margin-top:11px"><div class="amc-card" style="margin:0;padding:10px"><div class="amc-card-title">بردار A</div><div id="amcVectorAInputs" class="amc-field-grid three"></div></div><div class="amc-card" style="margin:0;padding:10px"><div class="amc-card-title">بردار B</div><div id="amcVectorBInputs" class="amc-field-grid three"></div></div></div><div class="amc-actions"><button class="amc-primary" type="button" data-act="vector-calc">محاسبهٔ برداری</button><button class="amc-ghost" type="button" data-act="vector-clear">پاک‌کردن</button></div><div class="amc-results" id="amcVectorResults" hidden></div><p class="amc-muted">زاویهٔ بین بردارها برحسب درجه گزارش می‌شود. ضرب خارجی فقط برای بردارهای سه‌بعدی تعریف شده است.</p></div></div></section>';
  }

  function ensureModal(){
    if(overlay)return;
    root=document.createElement('div');root.id='atrakMathCenterRoot';
    overlay=document.createElement('div');overlay.id='atrakMathCenterOverlay';overlay.setAttribute('aria-hidden','true');
    panel=document.createElement('section');panel.id='atrakMathCenterPanel';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','مرکز ریاضی اترک');panel.innerHTML=modalMarkup();
    overlay.appendChild(panel);root.appendChild(overlay);document.body.appendChild(root);
    bindEvents();renderStatRows(4);renderDegreeInputs();renderSystemGrid(2);renderMatrixInputs();renderVectorInputs(3);configureGraphType();
  }
  function installLauncher(){
    if(document.getElementById('atrakMathCenterLauncher'))return;
    var button=document.createElement('button');
    button.type='button';button.id='atrakMathCenterLauncher';
    button.setAttribute('aria-label','باز کردن ابزار حل معادلات و ریاضی اترک');
    button.setAttribute('title','حل معادلات و ابزارهای ریاضی');
    button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-expanded','false');
    button.innerHTML='<svg viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">' +
      '<g stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M7.5 20.5 17.5 30.5M17.5 20.5 7.5 30.5"/>' +
      '<path d="M20.5 13.8c.8-2 2.4-3.1 4.5-3.1 2.6 0 4.2 1.4 4.2 3.4 0 1.7-.9 2.7-2.8 4.2l-5.3 4.2h8.4" stroke-width="2.25"/>' +
      '<path d="M27.5 27.2h13M27.5 34h13" stroke-width="3"/>' +
      '</g></svg>';
    button.addEventListener('click',function(e){e.preventDefault();open('home');});
    document.body.appendChild(button);
  }
  function open(tab){
    lastFocus=document.activeElement;ensureModal();setTab(tab||'home');
    overlay.classList.add('is-open');overlay.setAttribute('aria-hidden','false');
    var launcher=document.getElementById('atrakMathCenterLauncher');if(launcher)launcher.setAttribute('aria-expanded','true');
    previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
    var close=$('#amcClose');if(close)close.focus();
    if(activeTab==='graph'){window.setTimeout(function(){drawGraph(false);},90);}
  }
  function close(){if(!overlay||!overlay.classList.contains('is-open'))return;overlay.classList.remove('is-open');overlay.setAttribute('aria-hidden','true');var launcher=document.getElementById('atrakMathCenterLauncher');if(launcher)launcher.setAttribute('aria-expanded','false');document.body.style.overflow=previousOverflow;var focusTarget=lastFocus&&document.contains(lastFocus)?lastFocus:launcher;if(focusTarget&&typeof focusTarget.focus==='function')focusTarget.focus();}
  function setTab(name){
    if(!TAB_LABELS[name])name='home';activeTab=name;
    $all('[data-amc-tab]').forEach(function(b){var yes=b.getAttribute('data-amc-tab')===name;b.classList.toggle('is-active',yes);b.setAttribute('aria-selected',yes?'true':'false');});
    $all('[data-amc-view]').forEach(function(v){v.classList.toggle('is-active',v.getAttribute('data-amc-view')===name);});
    if(name==='graph')window.setTimeout(function(){drawGraph(false);},60);
  }

  function bindEvents(){
    document.addEventListener('click',function(e){
      var home=e.target.closest&&e.target.closest('[data-amc-open]');if(home){e.preventDefault();open(home.getAttribute('data-amc-open'));return;}
      if(!panel)return;
      var closeBtn=e.target.closest&&e.target.closest('#amcClose');if(closeBtn){close();return;}
      if(e.target===overlay){close();return;}
      var tab=e.target.closest&&e.target.closest('[data-amc-tab]');if(tab){setTab(tab.getAttribute('data-amc-tab'));return;}
      var quick=e.target.closest&&e.target.closest('[data-amc-quick]');if(quick){runQuickStart(quick.getAttribute('data-amc-quick'));return;}
      var preset=e.target.closest&&e.target.closest('[data-graph-preset]');if(preset){applyGraphPreset(preset.getAttribute('data-graph-preset'));return;}
      var rowRemove=e.target.closest&&e.target.closest('[data-act="stat-remove"]');if(rowRemove){var tr=rowRemove.closest('tr');if(tr)tr.remove();renumberStatRows();return;}
      var act=e.target.closest&&e.target.closest('[data-act]');if(act){runAction(act.getAttribute('data-act'));return;}
      var eq=e.target.closest&&e.target.closest('[data-eq-mode]');if(eq){setEqMode(eq.getAttribute('data-eq-mode'));return;}
      var mm=e.target.closest&&e.target.closest('[data-matrix-mode]');if(mm){setMatrixMode(mm.getAttribute('data-matrix-mode'));return;}
    });
    document.addEventListener('click',function(e){if(e.target&&e.target.id==='amcSearchClear'){var input=$('#amcToolSearch');if(input){input.value='';filterWorkspaceCards('');input.focus();}}});
    document.addEventListener('keydown',function(e){
      if(!overlay||!overlay.classList.contains('is-open'))return;
      if(e.key==='Escape'){close();return;}
      if(e.key==='Tab'&&overlay&&overlay.classList.contains('is-open')){var focusables=$all('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])').filter(function(el){return !el.closest('.amc-hidden')&&!el.closest('[hidden]')&&el.offsetParent!==null;});if(focusables.length){var first=focusables[0],last=focusables[focusables.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}}
      if(e.key==='/'&&!/input|textarea|select/i.test((e.target||{}).tagName||'')){e.preventDefault();var search=$('#amcToolSearch');if(search){setTab('home');search.focus();}}
      if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){var active=$('[data-amc-view="'+activeTab+'"]');var primary=active&&active.querySelector('.amc-primary');if(primary){e.preventDefault();primary.click();}}
      if(e.altKey&&/^[1-4]$/.test(e.key)){var tabs=['statistics','graph','equation','matrix'];setTab(tabs[Number(e.key)-1]);}
    });
    panel.addEventListener('input',function(e){
      if(e.target.id==='amcToolSearch')filterWorkspaceCards(e.target.value);
    });
    panel.addEventListener('change',function(e){
      if(e.target.id==='amcDegree')renderDegreeInputs();
      if(e.target.id==='amcSystemSize')renderSystemGrid(Number(e.target.value));
      if(e.target.id==='amcMatrixRows'||e.target.id==='amcMatrixCols'||e.target.id==='amcMatrixBCols')renderMatrixInputs();
      if(e.target.id==='amcMatrixOperation'){toggleMatrixB();renderMatrixInputs();}
      if(e.target.id==='amcVectorSize')renderVectorInputs(Number(e.target.value));
      if(e.target.id==='amcGraphType')configureGraphType();
      if(e.target.id==='amcGraphAngle')graphState.angle=e.target.value;
    });
    var canvas=$('#amcGraphCanvas');
    canvas.addEventListener('pointerdown',function(e){if(activeTab!=='graph')return;graphState.dragging={x:e.clientX,y:e.clientY,view:{xmin:graphState.xmin,xmax:graphState.xmax,ymin:graphState.ymin,ymax:graphState.ymax}};try{canvas.setPointerCapture(e.pointerId);}catch(err){}});
    canvas.addEventListener('pointermove',function(e){if(!graphState.dragging)return;var r=canvas.getBoundingClientRect(),d=graphState.dragging,dx=e.clientX-d.x,dy=e.clientY-d.y,w=d.view.xmax-d.view.xmin,h=d.view.ymax-d.view.ymin;graphState.xmin=d.view.xmin-dx/r.width*w;graphState.xmax=d.view.xmax-dx/r.width*w;graphState.ymin=d.view.ymin+dy/r.height*h;graphState.ymax=d.view.ymax+dy/r.height*h;scheduleGraph();});
    ['pointerup','pointercancel','lostpointercapture'].forEach(function(type){canvas.addEventListener(type,function(){graphState.dragging=null;});});
    canvas.addEventListener('wheel',function(e){e.preventDefault();var rect=canvas.getBoundingClientRect(),px=(e.clientX-rect.left)/rect.width,py=(e.clientY-rect.top)/rect.height;zoomGraph(e.deltaY<0?.86:1.16,px,py);},{passive:false});
    if(typeof ResizeObserver!=='undefined'){var ro=new ResizeObserver(function(){if(activeTab==='graph'&&overlay.classList.contains('is-open'))scheduleGraph();});ro.observe(canvas);}
  }

  function runAction(action){
    try{
      if(action==='copy-last-result'){copyText(copyBuffer,$('#amcHeadCopyStatus'));return;}
      if(action==='stat-add'){addStatRow();return;} if(action==='stat-calc'){calculateStats();return;} if(action==='stat-clear'){clearStats();return;} if(action==='stat-copy'){copyStats();return;} if(action==='stat-import'){importStatRows();return;} if(action==='stat-sample'){loadStatSample();return;}
      if(action==='prob-events'){calculateProbabilityEvents();return;}if(action==='prob-binomial'){calculateBinomial();return;}if(action==='prob-combinations'){calculateCombinations();return;}
      if(action==='graph-draw'){drawGraph(true);return;} if(action==='graph-reset'){resetGraph();return;} if(action==='graph-clear'){clearGraph();return;} if(action==='graph-zoom-in'){zoomGraph(.78,.5,.5);return;} if(action==='graph-zoom-out'){zoomGraph(1.28,.5,.5);return;}
      if(action==='poly-calc'){calculatePolynomial();return;}if(action==='poly-sample'){samplePolynomial();return;}if(action==='poly-text-sample'){$('#amcEquationText').value='x^2 - 5*x + 6 = 0';return;}if(action==='poly-clear'){clearPolynomial();return;}
      if(action==='system-calc'){calculateSystem();return;}if(action==='system-sample'){sampleSystem();return;}if(action==='system-clear'){renderSystemGrid(Number($('#amcSystemSize').value));hideResult('amcSystemResults');return;}
      if(action==='matrix-calc'){calculateMatrix();return;}if(action==='matrix-sample'){loadMatrixSample();return;}if(action==='matrix-identity'){setIdentityMatrix();return;}if(action==='matrix-zero-b'){setZeroMatrix('B');return;}if(action==='matrix-clear'){clearMatrixInputs();return;}
      if(action==='vector-calc'){calculateVector();return;}if(action==='vector-clear'){clearVectorInputs();return;}
    }catch(err){var message=err.message||'محاسبه انجام نشد.';showStatus($('#amcGlobalStatus'),message,true);var statusTarget=activeTab==='statistics'?$('#amcStatStatus'):activeTab==='graph'?$('#amcGraphStatus'):null;if(statusTarget)showStatus(statusTarget,message,true);var global=$('#amcGlobalStatus');if(global)global.scrollIntoView({block:'nearest',behavior:'smooth'});}
  }

  function filterWorkspaceCards(query){var q=String(query||'').trim().toLowerCase(),cards=$all('.amc-workspace-card'),shown=0;cards.forEach(function(card){var hay=(card.textContent+' '+card.getAttribute('data-search')).toLowerCase(),match=!q||hay.indexOf(q)>=0;card.classList.toggle('amc-search-hidden',!match);if(match)shown++;});setText($('#amcSearchNote'),q?(shown?faDigits(shown)+' فضای کاری مرتبط پیدا شد.':'نتیجه‌ای پیدا نشد؛ عبارت دیگری را امتحان کن.'):'چهار فضای کاری تخصصی اترک در دسترس توست.');}
  function addRecentItem(title,detail){recentActivity.unshift({title:title,detail:detail,time:new Date()});recentActivity=recentActivity.slice(0,5);renderRecentActivity();}
  function renderRecentActivity(){var host=$('#amcRecentList');if(!host)return;host.textContent='';if(!recentActivity.length){var empty=document.createElement('div');empty.className='amc-recent-empty';empty.textContent='هنوز محاسبه‌ای انجام نشده است. اولین محاسبه را شروع کن.';host.appendChild(empty);return;}recentActivity.forEach(function(item){var row=document.createElement('div');row.className='amc-recent-item';var mark=document.createElement('span');mark.className='amc-recent-dot';var copy=document.createElement('div');copy.className='amc-recent-copy';var strong=document.createElement('strong');strong.textContent=item.title;var small=document.createElement('small');small.textContent=item.detail;copy.appendChild(strong);copy.appendChild(small);var time=document.createElement('time');time.textContent=item.time.toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit'});row.appendChild(mark);row.appendChild(copy);row.appendChild(time);host.appendChild(row);});}
  function recordActivity(title,detail){addRecentItem(title,detail);}
  function runQuickStart(kind){
    if(kind==='stats'){setTab('statistics');loadStatSample();}
    else if(kind==='equation'){setTab('equation');setEqMode('polynomial');$('#amcEquationText').value='x^2 - 5*x + 6 = 0';}
    else if(kind==='graph'){setTab('graph');$('#amcGraphType').value='cartesian';configureGraphType();$('#amcGraphOne').value='sin(x)';graphExpressions.cartesian=['sin(x)',''];drawGraph(true);}
    else if(kind==='matrix'){setTab('matrix');setMatrixMode('matrix');$('#amcMatrixRows').value='2';$('#amcMatrixCols').value='2';$('#amcMatrixOperation').value='multiply';$('#amcMatrixBCols').value='2';renderMatrixInputs();var a=[1,2,3,4],b=[2,0,1,2];a.forEach(function(v,i){$('[data-matrix-a="'+i+'"]').value=v;});b.forEach(function(v,i){$('[data-matrix-b="'+i+'"]').value=v;});}
  }
  function loadStatSample(){var values=[12,15,15,18,20,20,22,25];renderStatRows(values.length);$all('#amcStatRows tr').forEach(function(tr,i){tr.querySelector('.amc-stat-x').value=values[i];tr.querySelector('.amc-stat-w').value='1';});$('#amcStatBulk').value='';showStatus($('#amcStatStatus'),'مجموعه‌دادهٔ نمونه بارگذاری شد؛ برای دیدن شاخص‌ها محاسبه را بزن.',false);}
  function importStatRows(){var raw=$('#amcStatBulk').value.trim();if(!raw)throw new Error('ابتدا داده‌ها را در کادر ورود سریع بنویس.');var tokens=raw.split(/[\s،,;؛]+/).filter(Boolean);if(!tokens.length)throw new Error('دادهٔ معتبری پیدا نشد.');if(tokens.length>250)throw new Error('حداکثر ۲۵۰ مقدار قابل ورود است.');var parsed=tokens.map(function(token,index){var parts=token.split(':');if(parts.length>2)throw new Error('قالب مقدار و وزن در دادهٔ '+(index+1)+' درست نیست.');return{x:finiteNumber(parts[0],'دادهٔ '+(index+1)),w:parts.length===2?finiteNumber(parts[1],'وزن '+(index+1)):1};});if(parsed.some(function(item){return item.w<0;}))throw new Error('وزن‌ها نمی‌توانند منفی باشند.');renderStatRows(parsed.length);$all('#amcStatRows tr').forEach(function(tr,i){tr.querySelector('.amc-stat-x').value=parsed[i].x;tr.querySelector('.amc-stat-w').value=parsed[i].w;});showStatus($('#amcStatStatus'),faDigits(parsed.length)+' داده به جدول منتقل شد.',false);}
  function applyGraphPreset(name){var presets={parabola:{type:'cartesian',a:'x^2',b:''},sine:{type:'cartesian',a:'sin(x)',b:''},circle:{type:'implicit',a:'x^2+y^2-25',b:''},rose:{type:'polar',a:'3*sin(4t)',b:''}};var item=presets[name];if(!item)return;$('#amcGraphType').value=item.type;lastGraphType=item.type;$('#amcGraphOne').value=item.a;$('#amcGraphTwo').value=item.b;graphExpressions[item.type]=[item.a,item.b];configureGraphType();$('#amcGraphOne').value=item.a;$('#amcGraphTwo').value=item.b;graphExpressions[item.type]=[item.a,item.b];drawGraph(true);}

  /* Statistics interaction */
  function renderStatRows(count){var body=$('#amcStatRows');if(!body)return;body.textContent='';for(var i=0;i<count;i++)addStatRow(false);renumberStatRows();}
  function addStatRow(focus){var body=$('#amcStatRows');if(!body)return;if(body.children.length>=250){showStatus($('#amcStatStatus'),'حداکثر ۲۵۰ ردیف داده قابل ثبت است.',true);return;}var tr=document.createElement('tr');var index=document.createElement('td');index.className='amc-stat-index';var xd=document.createElement('td'),wd=document.createElement('td'),rd=document.createElement('td');
    var x=document.createElement('input');x.type='text';x.inputMode='decimal';x.autocomplete='off';x.placeholder='مقدار';x.setAttribute('aria-label','مقدار داده');x.className='amc-stat-x';
    var w=document.createElement('input');w.type='text';w.inputMode='decimal';w.autocomplete='off';w.value='1';w.setAttribute('aria-label','وزن داده');w.className='amc-stat-w';
    var rm=document.createElement('button');rm.type='button';rm.className='amc-remove-row';rm.setAttribute('data-act','stat-remove');rm.setAttribute('aria-label','حذف ردیف');rm.textContent='×';
    xd.appendChild(x);wd.appendChild(w);rd.appendChild(rm);tr.appendChild(index);tr.appendChild(xd);tr.appendChild(wd);tr.appendChild(rd);body.appendChild(tr);if(focus!==false)x.focus();renumberStatRows();}
  function renumberStatRows(){$all('#amcStatRows tr').forEach(function(tr,i){setText(tr.querySelector('.amc-stat-index'),faDigits(i+1));});}
  function clearStats(){renderStatRows(4);hideResult('amcStatResults');showStatus($('#amcStatStatus'),'جدول داده‌ها پاک شد.');setText($('#amcStatCopyStatus'),'');}
  function calculateStats(){var rows=[];$all('#amcStatRows tr').forEach(function(tr,i){var x=tr.querySelector('.amc-stat-x').value.trim(),w=tr.querySelector('.amc-stat-w').value.trim();if(x==='')return;rows.push({x:finiteNumber(x,'دادهٔ ردیف '+(i+1)),w:w===''?1:finiteNumber(w,'وزن ردیف '+(i+1))});});var s=weightedStatistics(rows),digits=8;
    var data=[['میانگین حسابی وزنی',formatNumber(s.mean,digits)],['میانگین هندسی وزنی',s.geometric==null?'فقط داده‌های مثبت':formatNumber(s.geometric,digits)],['میانگین هارمونیک وزنی',s.harmonic==null?'فقط داده‌های مثبت':formatNumber(s.harmonic,digits)],['واریانس وزنی',formatNumber(s.variance,digits)],['انحراف معیار وزنی',formatNumber(s.sd,digits)],['دامنهٔ تغییرات',formatNumber(s.range,digits)],['ضریب تغییرات',s.cv==null?'برای میانگین مثبت':formatNumber(s.cv,digits)+'٪'],['میانهٔ وزنی',formatNumber(s.median,digits)],['نما (مد)',s.modes.length?s.modes.map(function(v){return formatNumber(v,digits);}).join('، '):'ندارد'],['کمینه',formatNumber(s.min,digits)],['بیشینه',formatNumber(s.max,digits)]];
    renderResultCards('amcStatResults',data);showStatus($('#amcStatStatus'),'محاسبه برای '+faDigits(s.count)+' دادهٔ دارای وزن مثبت انجام شد. مجموع وزن‌ها: '+formatNumber(s.sumWeight,6),false);copyBuffer=data.map(function(r){return r[0]+': '+r[1];}).join('\n');recordActivity('آمار و احتمال',faDigits(s.count)+' داده بررسی شد؛ میانگین '+formatNumber(s.mean,4));}
  function hideProbabilityStatus(){var el=$('#amcProbabilityStatus');if(el){el.hidden=true;el.classList.remove('is-error');}}
  function calculateProbabilityEvents(){
    var a=finiteNumber($('#amcProbA').value,'P(A)'),b=finiteNumber($('#amcProbB').value,'P(B)'),ab=finiteNumber($('#amcProbAB').value,'P(A∩B)'),p=probabilityEvents(a,b,ab);
    var rows=[['P(A مکمل)',formatNumber(p.complementA,8)],['P(B مکمل)',formatNumber(p.complementB,8)],['P(A∪B)',formatNumber(p.union,8)],['P(A|B)',p.conditionalAonB==null?'تعریف‌نشده':formatNumber(p.conditionalAonB,8)],['P(B|A)',p.conditionalBonA==null?'تعریف‌نشده':formatNumber(p.conditionalBonA,8)],['وضعیت استقلال',p.independent?'مستقل':'وابسته']];renderResultCards('amcProbEventResults',rows);hideProbabilityStatus();copyBuffer=rows.map(function(r){return r[0]+': '+r[1];}).join('\n');recordActivity('آمار و احتمال','قوانین احتمال دو رویداد محاسبه شد.');
  }
  function calculateBinomial(){
    var n=finiteNumber($('#amcBinomialN').value,'n'),k=finiteNumber($('#amcBinomialK').value,'k'),p=finiteNumber($('#amcBinomialP').value,'p');if(!Number.isInteger(n)||!Number.isInteger(k))throw new Error('n و k باید عدد صحیح باشند.');var b=binomialDistribution(n,k,p);
    var rows=[['احتمال دقیق P(X = k)',b.exactText],['احتمال تجمعی P(X ≤ k)',b.cumulativeText],['احتمال تجمعی P(X ≥ k)',b.upperText],['امید ریاضی E(X)',formatNumber(b.mean,8)],['واریانس',formatNumber(b.variance,8)],['انحراف معیار',formatNumber(b.sd,8)]];renderResultCards('amcBinomialResults',rows);hideProbabilityStatus();copyBuffer=rows.map(function(r){return r[0]+': '+r[1];}).join('\n');recordActivity('آمار و احتمال','توزیع دوجمله‌ای با n='+faDigits(n)+' محاسبه شد.');
  }
  function calculateCombinations(){
    var n=finiteNumber($('#amcCombN').value,'n'),r=finiteNumber($('#amcCombR').value,'r');if(!Number.isInteger(n)||!Number.isInteger(r))throw new Error('n و r باید عدد صحیح باشند.');var c=combinatorics(n,r);var rows=[['فاکتوریل n!',c.factorial],['جایگشت P(n,r)',c.permutations],['ترکیب C(n,r)',c.combinations]];renderResultCards('amcCombResults',rows);hideProbabilityStatus();copyBuffer=rows.map(function(x){return x[0]+': '+x[1];}).join('\n');recordActivity('آمار و احتمال','جایگشت و ترکیب محاسبه شد.');
  }
  function copyStats(){copyText(copyBuffer,$('#amcStatCopyStatus'));}
  function renderResultCards(id,items){var el=$('#'+id);el.textContent='';el.hidden=false;items.forEach(function(it){var box=document.createElement('div');box.className='amc-result';var small=document.createElement('small'),strong=document.createElement('strong');small.textContent=it[0];strong.textContent=it[1];if(it[1].indexOf('فقط')===0||it[1].indexOf('برای')===0)strong.className='is-note';box.appendChild(small);box.appendChild(strong);el.appendChild(box);});}
  function hideResult(id){var el=$('#'+id);if(el){el.hidden=true;el.textContent='';}}

  /* Graphing */
  function configureGraphType(){var type=$('#amcGraphType').value,previous=lastGraphType;if(previous&&graphExpressions[previous])graphExpressions[previous]=[$('#amcGraphOne').value,$('#amcGraphTwo').value];lastGraphType=type;var one=$('#amcGraphOneWrap'),two=$('#amcGraphTwoWrap'),label=$('#amcGraphOneLabel'),label2=$('#amcGraphTwoLabel');one.classList.remove('amc-hidden');two.classList.toggle('amc-hidden',type!=='parametric');
    if(type==='cartesian')label.textContent='تابع بر حسب x';
    if(type==='implicit')label.textContent='عبارت ضمنی برابر صفر';
    if(type==='polar')label.textContent='r بر حسب θ یا t';
    if(type==='parametric'){label.textContent='x(t)';label2.textContent='y(t)';}
    var saved=graphExpressions[type]||['x^2',''];$('#amcGraphOne').value=saved[0];$('#amcGraphTwo').value=saved[1];hideGraphStatus();scheduleGraph();}
  function graphError(msg){showStatus($('#amcGraphStatus'),msg,true);}
  function hideGraphStatus(){var el=$('#amcGraphStatus');el.hidden=true;el.classList.remove('is-error');}
  function graphViewReset(){graphState.xmin=-10;graphState.xmax=10;graphState.ymin=-8;graphState.ymax=8;var ymin=$('#amcGraphYMin'),ymax=$('#amcGraphYMax');if(ymin)ymin.value='-8';if(ymax)ymax.value='8';}
  function resetGraph(){graphViewReset();drawGraph();}
  function clearGraph(){var c=$('#amcGraphCanvas'),ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);graphViewReset();hideGraphStatus();}
  function zoomGraph(factor,px,py){var x=graphState.xmin+px*(graphState.xmax-graphState.xmin),y=graphState.ymax-py*(graphState.ymax-graphState.ymin);graphState.xmin=x+(graphState.xmin-x)*factor;graphState.xmax=x+(graphState.xmax-x)*factor;graphState.ymin=y+(graphState.ymin-y)*factor;graphState.ymax=y+(graphState.ymax-y)*factor;scheduleGraph();}
  function scheduleGraph(){if(graphState.raf)cancelAnimationFrame(graphState.raf);graphState.raf=requestAnimationFrame(function(){graphState.raf=0;drawGraph(false);});}
  function niceStep(range){var rough=range/9,p=Math.pow(10,Math.floor(Math.log10(rough))),v=rough/p;return (v<1.6?1:v<3.6?2:v<7.6?5:10)*p;}
  function drawAxes(ctx,w,h){var xmin=graphState.xmin,xmax=graphState.xmax,ymin=graphState.ymin,ymax=graphState.ymax,dx=niceStep(xmax-xmin),dy=niceStep(ymax-ymin),px=function(x){return (x-xmin)/(xmax-xmin)*w;},py=function(y){return h-(y-ymin)/(ymax-ymin)*h;};
    ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.save();ctx.lineWidth=1;ctx.font='11px Vazirmatn, AtrakOfflineArabic, sans-serif';ctx.fillStyle='#777';ctx.strokeStyle='#ece8ee';
    for(var x=Math.ceil(xmin/dx)*dx;x<=xmax;x+=dx){var xx=px(x);ctx.beginPath();ctx.moveTo(xx,0);ctx.lineTo(xx,h);ctx.stroke();if(Math.abs(x)>1e-10)ctx.fillText(String(Number(x.toPrecision(4))),xx+3,h-(ymin<=0&&ymax>=0?py(0)+7:8));}
    for(var y=Math.ceil(ymin/dy)*dy;y<=ymax;y+=dy){var yy=py(y);ctx.beginPath();ctx.moveTo(0,yy);ctx.lineTo(w,yy);ctx.stroke();if(Math.abs(y)>1e-10)ctx.fillText(String(Number(y.toPrecision(4))),4,yy-3);}
    ctx.strokeStyle='#827889';ctx.lineWidth=1.5;ctx.beginPath();if(xmin<=0&&xmax>=0){ctx.moveTo(px(0),0);ctx.lineTo(px(0),h);}if(ymin<=0&&ymax>=0){ctx.moveTo(0,py(0));ctx.lineTo(w,py(0));}ctx.stroke();ctx.restore();return {px:px,py:py};}
  function drawGraph(announce){
    var canvas=$('#amcGraphCanvas');if(!canvas)return;var rect=canvas.getBoundingClientRect();if(rect.width<30)return;
    var dpr=Math.min(2,window.devicePixelRatio||1),w=Math.max(300,Math.round(rect.width*dpr)),h=Math.max(220,Math.round(rect.width/1.65*dpr));canvas.width=w;canvas.height=h;
    var ctx=canvas.getContext('2d');if(!ctx)return;var type=$('#amcGraphType').value,angle=$('#amcGraphAngle').value,min,max,expr1,expr2,f1,f2;
    try{min=finiteNumber($('#amcGraphMin').value,'حد پایین');max=finiteNumber($('#amcGraphMax').value,'حد بالا');if(!(max>min))throw new Error('حد بالای x یا t باید از حد پایین بزرگ‌تر باشد.');if(max-min>1e7)throw new Error('بازهٔ افقی بیش از اندازه بزرگ است.');
      if(announce!==false){var yMin=finiteNumber($('#amcGraphYMin').value,'حد پایین محور y'),yMax=finiteNumber($('#amcGraphYMax').value,'حد بالای محور y');if(!(yMax>yMin))throw new Error('حد بالای محور y باید از حد پایین آن بزرگ‌تر باشد.');if(yMax-yMin>1e7)throw new Error('بازهٔ عمودی بیش از اندازه بزرگ است.');graphState.ymin=yMin;graphState.ymax=yMax;if(type==='cartesian'||type==='implicit'){graphState.xmin=min;graphState.xmax=max;}}
      graphState.angle=angle;
      var map=drawAxes(ctx,w,h);
      expr1=$('#amcGraphOne').value.trim();expr2=$('#amcGraphTwo').value.trim();if(!expr1)throw new Error('عبارت تابع را وارد کن.');
      f1=compileReal(expr1,angle);if(type==='parametric'){if(!expr2)throw new Error('تابع y(t) را هم وارد کن.');f2=compileReal(expr2,angle);}
      if(type==='cartesian')plotCartesian(ctx,w,h,map,f1);
      if(type==='implicit')plotImplicit(ctx,w,h,map,f1);
      if(type==='polar')plotPolar(ctx,w,h,map,f1,min,max,angle);
      if(type==='parametric')plotParametric(ctx,w,h,map,f1,f2,min,max);
      hideGraphStatus();setText($('#amcGraphRangeLabel'),'x: '+formatNumber(graphState.xmin,2)+' تا '+formatNumber(graphState.xmax,2));
      copyBuffer=(type==='cartesian'?'y = '+expr1:type==='implicit'?expr1+' = 0':type==='polar'?'r = '+expr1:'x(t) = '+expr1+' ; y(t) = '+expr2);if(announce)recordActivity('رسم نمودار',copyBuffer);
    }catch(err){drawAxes(ctx,w,h);graphError(err.message||'تابع قابل رسم نیست.');}
  }
  function strokeSample(ctx,map,fn,a,b,samples,xy){ctx.save();ctx.beginPath();ctx.strokeStyle='#e34891';ctx.lineWidth=2.3;ctx.lineJoin='round';ctx.lineCap='round';var pen=false,last=null;for(var i=0;i<=samples;i++){var t=a+(b-a)*i/samples,p=fn(t);if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)){pen=false;last=null;continue;}var X=map.px(p.x),Y=map.py(p.y);if(X< -200||X>ctx.canvas.width+200||Y< -200||Y>ctx.canvas.height+200){pen=false;last=null;continue;}if(last&&Math.hypot(X-last.x,Y-last.y)>ctx.canvas.height*.42)pen=false;if(!pen){ctx.moveTo(X,Y);pen=true;}else ctx.lineTo(X,Y);last={x:X,y:Y};}ctx.stroke();ctx.restore();}
  function plotCartesian(ctx,w,h,map,f){strokeSample(ctx,map,function(x){try{return{x:x,y:f({x:x})};}catch(e){return null;}},graphState.xmin,graphState.xmax,Math.min(1800,Math.max(600,w*1.35)));}
  function plotParametric(ctx,w,h,map,fx,fy,min,max){strokeSample(ctx,map,function(t){try{return{x:fx({t:t}),y:fy({t:t})};}catch(e){return null;}},min,max,Math.min(2400,Math.max(800,w*1.5)));}
  function plotPolar(ctx,w,h,map,fr,min,max,angle){var factor=angle==='DEG'?Math.PI/180:1;strokeSample(ctx,map,function(t){try{var r=fr({t:t}),theta=t*factor;return{x:r*Math.cos(theta),y:r*Math.sin(theta)};}catch(e){return null;}},min,max,Math.min(2400,Math.max(900,w*1.6)));}
  function plotImplicit(ctx,w,h,map,f){var cols=Math.min(230,Math.max(130,Math.round(w/4))),rows=Math.min(160,Math.max(90,Math.round(h/4))),xmin=graphState.xmin,xmax=graphState.xmax,ymin=graphState.ymin,ymax=graphState.ymax,dx=(xmax-xmin)/cols,dy=(ymax-ymin)/rows;ctx.save();ctx.strokeStyle='#e34891';ctx.lineWidth=1.8;ctx.beginPath();
    function interp(p1,p2,v1,v2){var t=v1===v2?.5:v1/(v1-v2);t=Math.max(0,Math.min(1,t));return{x:p1.x+t*(p2.x-p1.x),y:p1.y+t*(p2.y-p1.y)};}
    for(var iy=0;iy<rows;iy++){var y0=ymin+iy*dy,y1=y0+dy;for(var ix=0;ix<cols;ix++){var x0=xmin+ix*dx,x1=x0+dx;var ps=[{x:x0,y:y0},{x:x1,y:y0},{x:x1,y:y1},{x:x0,y:y1}],vs=[];for(var k=0;k<4;k++){try{vs[k]=f({x:ps[k].x,y:ps[k].y});}catch(e){vs[k]=NaN;}}if(vs.some(function(v){return !Number.isFinite(v);}))continue;var edges=[[0,1],[1,2],[2,3],[3,0]],cross=[];edges.forEach(function(e){var a=vs[e[0]],b=vs[e[1]];if((a<0&&b>=0)||(a>=0&&b<0))cross.push(interp(ps[e[0]],ps[e[1]],a,b));});if(cross.length===2){ctx.moveTo(map.px(cross[0].x),map.py(cross[0].y));ctx.lineTo(map.px(cross[1].x),map.py(cross[1].y));}else if(cross.length===4){ctx.moveTo(map.px(cross[0].x),map.py(cross[0].y));ctx.lineTo(map.px(cross[1].x),map.py(cross[1].y));ctx.moveTo(map.px(cross[2].x),map.py(cross[2].y));ctx.lineTo(map.px(cross[3].x),map.py(cross[3].y));}}}
    ctx.stroke();ctx.restore();}

  /* Polynomial and system solving */
  function setEqMode(mode){activeEqMode=mode;$all('[data-eq-mode]').forEach(function(b){b.classList.toggle('is-active',b.getAttribute('data-eq-mode')===mode);});$('#amcPolynomialPanel').classList.toggle('amc-hidden',mode!=='polynomial');$('#amcSystemPanel').classList.toggle('amc-hidden',mode!=='system');}
  function renderDegreeInputs(){var n=Number($('#amcDegree').value),container=$('#amcPolyCoefficients');if(!container)return;container.textContent='';for(var i=0;i<=n;i++){var power=n-i,wrap=document.createElement('div');wrap.className='amc-coeff';var label=document.createElement('label'),input=document.createElement('input');label.textContent=power===0?'ضریب ثابت':(power===1?'ضریب x':'ضریب x^'+power);input.type='text';input.inputMode='decimal';input.autocomplete='off';input.value=i===0?'1':'0';input.setAttribute('data-poly-coeff',String(i));input.setAttribute('aria-label',label.textContent);wrap.appendChild(label);wrap.appendChild(input);container.appendChild(wrap);}}
  function calculatePolynomial(){var textEntry=$('#amcEquationText').value.trim(),n,coefs;if(textEntry){coefs=polynomialTextCoefficients(textEntry);n=coefs.length-1;$('#amcDegree').value=String(n);renderDegreeInputs();$all('[data-poly-coeff]').forEach(function(input,i){input.value=String(coefs[i]);});}else{n=Number($('#amcDegree').value);var inputs=$all('[data-poly-coeff]');coefs=inputs.map(function(input,i){return parseComplexInput(input.value,'ضریب '+(n-i));});}if(cAbs(coefs[0])<1e-14)throw new Error('ضریب جملهٔ دارای بالاترین توان نباید صفر باشد.');var roots=polynomialRoots(coefs),digits=Number($('#amcPolyDigits').value)||8,el=$('#amcPolyResults');el.hidden=false;el.textContent='';var head=document.createElement('div');head.className='amc-status';head.textContent='ریشه‌های عددی معادله با روش تکراری مختلط محاسبه شدند. در ریشه‌های چندگانه، دقت نمایش ممکن است به حساسیت ضرایب وابسته باشد.';el.appendChild(head);var list=document.createElement('div');list.className='amc-roots';roots.forEach(function(z,i){var row=document.createElement('div');row.className='amc-root-row';var l=document.createElement('span');l.textContent='ریشهٔ '+faDigits(i+1);var v=document.createElement('strong');v.textContent='x'+(i+1)+' = '+formatComplex(z,digits);var residual=document.createElement('small');residual.className='amc-root-residual';residual.textContent='باقیمانده: '+formatNumber(cAbs(polyEval(coefs,z)),Math.min(12,digits));row.appendChild(l);row.appendChild(v);row.appendChild(residual);list.appendChild(row);});el.appendChild(list);copyBuffer=roots.map(function(z,i){return 'x'+(i+1)+' = '+formatComplex(z,digits);}).join('\n');recordActivity('حل معادله',textEntry||('معادلهٔ چندجمله‌ای درجهٔ '+faDigits(n)));}
  function samplePolynomial(){var n=Number($('#amcDegree').value),examples={1:[2,-8],2:[1,-5,6],3:[1,0,-1,0],4:[1,0,-5,0,4]},coefs=examples[n];$all('[data-poly-coeff]').forEach(function(el,i){el.value=String(coefs[i]||0);});hideResult('amcPolyResults');}
  function clearPolynomial(){$('#amcEquationText').value='';renderDegreeInputs();hideResult('amcPolyResults');}
  function renderSystemGrid(n){var box=$('#amcSystemInputs');if(!box)return;box.style.gridTemplateColumns='repeat('+(n+1)+',minmax(50px,1fr))';box.textContent='';var labels=Array.from({length:n},function(_,i){return'x'+(i+1);});labels.push('ثابت');labels.forEach(function(l){var span=document.createElement('div');span.className='amc-muted';span.textContent=l;span.style.textAlign='center';box.appendChild(span);});for(var r=0;r<n;r++)for(var c=0;c<=n;c++){var input=document.createElement('input');input.type='text';input.inputMode='decimal';input.autocomplete='off';input.value=c===r?1:0;input.setAttribute('data-sys-row',r);input.setAttribute('data-sys-col',c);input.setAttribute('aria-label','سطر '+(r+1)+' ستون '+(c+1));box.appendChild(input);}hideResult('amcSystemResults');}
  function readSystem(){var n=Number($('#amcSystemSize').value),A=Array.from({length:n},function(){return[];}),b=[];for(var r=0;r<n;r++){for(var c=0;c<n;c++){A[r][c]=parseComplexInput($('[data-sys-row="'+r+'"][data-sys-col="'+c+'"]').value,'ضریب سطر '+(r+1));}b[r]=parseComplexInput($('[data-sys-row="'+r+'"][data-sys-col="'+n+'"]').value,'ثابت سطر '+(r+1));}return{A:A,b:b};}
  function calculateSystem(){var n=Number($('#amcSystemSize').value),d=readSystem(),result=solveLinearComplex(d.A,d.b),el=$('#amcSystemResults');el.hidden=false;el.textContent='';if(result.status==='none'){el.innerHTML='<div class="amc-status is-error">این دستگاه ناسازگار است و جواب ندارد. رتبهٔ ماتریس ضرایب: '+faDigits(result.rank)+' .</div>';copyBuffer='دستگاه جواب ندارد.';recordActivity('حل معادله','دستگاه '+faDigits(n)+' مجهولی ناسازگار بود.');return;}if(result.status==='infinite'){el.innerHTML='<div class="amc-status">این دستگاه جواب یکتا ندارد و بی‌نهایت جواب دارد (دستگاه وابسته است). رتبهٔ ماتریس ضرایب: '+faDigits(result.rank)+' .</div>';copyBuffer='دستگاه بی‌نهایت جواب دارد.';recordActivity('حل معادله','دستگاه '+faDigits(n)+' مجهولی دارای بی‌نهایت جواب بود.');return;}var digits=Number($('#amcSystemDigits').value)||8,maxResidual=0;for(var rr=0;rr<n;rr++){var check=C(0,0);for(var cc=0;cc<n;cc++)check=cAdd(check,cMul(d.A[rr][cc],result.x[cc]));maxResidual=Math.max(maxResidual,cAbs(cSub(check,d.b[rr])));}var card=document.createElement('div');card.className='amc-status';card.textContent='دستگاه دارای جواب یکتاست. دترمینان ماتریس ضرایب: '+formatComplex(result.det,digits)+' · بیشینهٔ باقیمانده: '+formatNumber(maxResidual,Math.min(12,digits));el.appendChild(card);var list=document.createElement('div');list.className='amc-roots';result.x.forEach(function(z,i){var row=document.createElement('div');row.className='amc-root-row';var l=document.createElement('span');l.textContent='مجهول '+['x','y','z','t','u','v','w','q','r'][i];var v=document.createElement('strong');v.textContent=formatComplex(z,digits);row.appendChild(l);row.appendChild(v);list.appendChild(row);});el.appendChild(list);copyBuffer=result.x.map(function(z,i){return 'x'+(i+1)+' = '+formatComplex(z,digits);}).join('\n');recordActivity('حل معادله','دستگاه '+faDigits(n)+' مجهولی حل شد.');}
  function sampleSystem(){var n=Number($('#amcSystemSize').value),examples={2:[[2,1,5],[1,-1,1]],3:[[1,1,1,6],[2,-1,1,3],[1,2,-1,2]],4:[[1,1,0,0,3],[0,1,1,0,4],[0,0,1,1,5],[1,0,0,1,4]]},data=examples[n]||null;if(!data){for(var r=0;r<n;r++)for(var c=0;c<=n;c++)$('[data-sys-row="'+r+'"][data-sys-col="'+c+'"]').value=(c===r?1:c===n?r+1:0);return;}for(var i=0;i<n;i++)for(var j=0;j<=n;j++)$('[data-sys-row="'+i+'"][data-sys-col="'+j+'"]').value=data[i][j]||0;}

  /* Matrix and vector tools */
  function setMatrixMode(mode){activeMatrixMode=mode;$all('[data-matrix-mode]').forEach(function(b){b.classList.toggle('is-active',b.getAttribute('data-matrix-mode')===mode);});$('#amcMatrixPanel').classList.toggle('amc-hidden',mode!=='matrix');$('#amcVectorPanel').classList.toggle('amc-hidden',mode!=='vector');}
  function matrixDimensions(){return {rows:Number($('#amcMatrixRows').value),cols:Number($('#amcMatrixCols').value),bCols:Number($('#amcMatrixBCols').value),op:$('#amcMatrixOperation').value};}
  function renderMatrixInputs(){var d=matrixDimensions(),bRows=d.op==='multiply'?d.cols:d.rows,bCols=d.op==='multiply'?d.bCols:d.cols;
    var current={A:{},B:{}};['A','B'].forEach(function(which){var oldDims=matrixInputDims&&matrixInputDims[which],box=$('#amcMatrix'+which+'Inputs');if(!oldDims||!box)return;$all('[data-matrix-'+which.toLowerCase()+']',box).forEach(function(input){var idx=Number(input.getAttribute('data-matrix-'+which.toLowerCase())),r=Math.floor(idx/oldDims.cols),c=idx%oldDims.cols;current[which][r+','+c]=input.value;});});
    [['A',d.rows,d.cols],['B',bRows,bCols]].forEach(function(item){var which=item[0],rows=item[1],cols=item[2],box=$('#amcMatrix'+which+'Inputs');if(!box)return;box.style.gridTemplateColumns='repeat('+cols+',minmax(48px,1fr))';box.textContent='';for(var r=0;r<rows;r++)for(var c=0;c<cols;c++){var input=document.createElement('input');input.type='text';input.inputMode='decimal';input.autocomplete='off';var saved=current[which][r+','+c];input.value=saved!==undefined?saved:(which==='A'?(r===c?1:0):0);input.setAttribute('data-matrix-'+which.toLowerCase(),String(r*cols+c));input.setAttribute('aria-label','ماتریس '+which+' سطر '+(r+1)+' ستون '+(c+1));box.appendChild(input);}});
    matrixInputDims={A:{rows:d.rows,cols:d.cols},B:{rows:bRows,cols:bCols}};
    setText($('#amcMatrixALabel'),'ماتریس A · '+faDigits(d.rows)+' × '+faDigits(d.cols));setText($('#amcMatrixBLabel'),'ماتریس B · '+faDigits(bRows)+' × '+faDigits(bCols));setText($('#amcMatrixShapeNote'),d.op==='multiply'?'برای ضرب، ستون‌های A با سطرهای B برابر هستند؛ ابعاد B به‌صورت خودکار تنظیم می‌شود.':(d.op==='add'||d.op==='subtract'?'برای جمع و تفریق، ابعاد دو ماتریس برابر است.':'برای دترمینان، معکوس و اثر، ماتریس A باید مربعی باشد.'));
    toggleMatrixB();hideResult('amcMatrixResults');}
  function toggleMatrixB(){var d=matrixDimensions(),need=d.op==='add'||d.op==='subtract'||d.op==='multiply';$('#amcMatrixBWrap').classList.toggle('amc-hidden',!need);$('#amcMatrixBColsWrap').classList.toggle('amc-hidden',d.op!=='multiply');}
  function readMatrix(which,rows,cols){var a=[];for(var r=0;r<rows;r++){var row=[];for(var c=0;c<cols;c++)row.push(parseComplexInput($('[data-matrix-'+which.toLowerCase()+'="'+(r*cols+c)+'"]').value,'درایهٔ '+which+'['+(r+1)+','+(c+1)+']'));a.push(row);}return a;}
  function calculateMatrix(){var d=matrixDimensions(),op=d.op,A=readMatrix('A',d.rows,d.cols),B,answer,scalar=false,label='';
    if((op==='det'||op==='inverse'||op==='trace')&&d.rows!==d.cols)throw new Error('این عملیات فقط روی ماتریس مربعی تعریف شده است؛ تعداد سطر و ستون A را برابر کن.');
    if(op==='add'||op==='subtract')B=readMatrix('B',d.rows,d.cols);
    if(op==='multiply')B=readMatrix('B',d.cols,d.bCols);
    if(op==='det'){answer=determinant(A);scalar=true;label='دترمینان ماتریس A';}
    if(op==='inverse'){answer=inverseMatrix(A);label='ماتریس معکوس A';}
    if(op==='transpose'){answer=transposeMatrix(A);label='ترانهادهٔ ماتریس A';}
    if(op==='trace'){var tr=C(0,0);for(var i=0;i<d.rows;i++)tr=cAdd(tr,A[i][i]);answer=tr;scalar=true;label='اثر ماتریس A';}
    if(op==='add'){answer=matrixAdd(A,B,1);label='حاصل جمع A + B';}
    if(op==='subtract'){answer=matrixAdd(A,B,-1);label='حاصل تفریق A − B';}
    if(op==='multiply'){answer=matrixMultiply(A,B);label='حاصل ضرب A × B';}
    var el=$('#amcMatrixResults');el.hidden=false;el.textContent='';var title=document.createElement('div');title.className='amc-card-title';title.textContent=label;el.appendChild(title);
    if(scalar){var status=document.createElement('div');status.className='amc-status';status.style.direction='ltr';status.textContent=formatComplex(answer,10);el.appendChild(status);copyBuffer=label+': '+formatComplex(answer,10);}
    else{title.textContent=label+' · '+faDigits(answer.length)+' × '+faDigits(answer[0].length);renderMatrixTable(el,answer);copyBuffer=label+' ('+answer.length+' × '+answer[0].length+')\n'+answer.map(function(row){return row.map(function(v){return formatComplex(v,10);}).join('\t');}).join('\n');}
    recordActivity('ماتریس و بردار',label+' با ابعاد '+d.rows+' × '+d.cols+' انجام شد.');}
  function renderMatrixTable(parent,A){var wrap=document.createElement('div');wrap.className='amc-matrix-results';var table=document.createElement('table');table.className='amc-matrix-output';var tbody=document.createElement('tbody');A.forEach(function(row){var tr=document.createElement('tr');row.forEach(function(v){var td=document.createElement('td');td.textContent=formatComplex(v,8);tr.appendChild(td);});tbody.appendChild(tr);});table.appendChild(tbody);wrap.appendChild(table);parent.appendChild(wrap);}
  function loadMatrixSample(){var d=matrixDimensions();if(d.rows!==2||d.cols!==2){$('#amcMatrixRows').value='2';$('#amcMatrixCols').value='2';}if($('#amcMatrixOperation').value==='multiply')$('#amcMatrixBCols').value='2';renderMatrixInputs();[1,2,3,4].forEach(function(v,i){$('[data-matrix-a="'+i+'"]').value=v;});if($('#amcMatrixBWrap')&&!$('#amcMatrixBWrap').classList.contains('amc-hidden'))[2,0,1,2].forEach(function(v,i){var cell=$('[data-matrix-b="'+i+'"]');if(cell)cell.value=v;});showStatus($('#amcGlobalStatus'),'نمونهٔ ماتریس بارگذاری شد. حالا عملیات موردنظر را اجرا کن.',false);}
  function setIdentityMatrix(){var d=matrixDimensions();for(var r=0;r<d.rows;r++)for(var c=0;c<d.cols;c++)$('[data-matrix-a="'+(r*d.cols+c)+'"]').value=r===c?'1':'0';}
  function setZeroMatrix(which){var d=matrixDimensions(),rows=which==='A'?d.rows:(d.op==='multiply'?d.cols:d.rows),cols=which==='A'?d.cols:(d.op==='multiply'?d.bCols:d.cols);for(var i=0;i<rows*cols;i++)$('[data-matrix-'+which.toLowerCase()+'="'+i+'"]').value='0';}
  function clearMatrixInputs(){setZeroMatrix('A');setZeroMatrix('B');hideResult('amcMatrixResults');}
  function renderVectorInputs(n){['A','B'].forEach(function(which){var box=$('#amcVector'+which+'Inputs');if(!box)return;box.textContent='';var axes=['x','y','z'];for(var i=0;i<n;i++){var field=document.createElement('div');field.className='amc-field';var label=document.createElement('label');label.textContent=axes[i];var input=document.createElement('input');input.className='amc-input';input.type='text';input.inputMode='decimal';input.value=which==='A'?(i===0?1:0):(i===1?1:0);input.setAttribute('data-vector-'+which.toLowerCase(),String(i));field.appendChild(label);field.appendChild(input);box.appendChild(field);}});hideResult('amcVectorResults');}
  function readVector(which,n){var v=[];for(var i=0;i<n;i++)v.push(parseRealInput($('[data-vector-'+which.toLowerCase()+'="'+i+'"]').value,'مولفهٔ '+which));return v;}
  function calculateVector(){var n=Number($('#amcVectorSize').value),op=$('#amcVectorOperation').value,A=readVector('A',n),B=readVector('B',n),res=[],label='',digits=8;
    var dot=A.reduce(function(s,v,i){return s+v*B[i];},0),normA=Math.hypot.apply(Math,A),normB=Math.hypot.apply(Math,B);
    if(op==='add'){res=A.map(function(v,i){return v+B[i];});label='جمع دو بردار';}
    if(op==='subtract'){res=A.map(function(v,i){return v-B[i];});label='تفریق دو بردار';}
    if(op==='dot'){res=[dot];label='ضرب داخلی A · B';}
    if(op==='cross'){if(n!==3)throw new Error('ضرب خارجی برای بردارهای سه‌بعدی تعریف می‌شود.');res=[A[1]*B[2]-A[2]*B[1],A[2]*B[0]-A[0]*B[2],A[0]*B[1]-A[1]*B[0]];label='ضرب خارجی A × B';}
    if(op==='length'){res=[normA,normB];label='اندازهٔ بردارها';}
    if(op==='angle'){if(normA===0||normB===0)throw new Error('زاویه با بردار صفر تعریف نشده است.');var cosine=Math.max(-1,Math.min(1,dot/(normA*normB)));res=[Math.acos(cosine)*180/Math.PI];label='زاویهٔ بین دو بردار (درجه)';}
    if(op==='projection'){if(normB===0)throw new Error('تصویر روی بردار صفر تعریف نشده است.');var factor=dot/(normB*normB);res=B.map(function(v){return v*factor;});label='تصویر بردار A روی B';}
    var rows=[['عملیات',label]].concat(res.map(function(v,i){return [res.length===1?'نتیجه':(['x','y','z'][i]||'مقدار'),formatNumber(v,digits)];}));renderResultCards('amcVectorResults',rows);copyBuffer=label+': '+res.map(function(v){return formatNumber(v,digits);}).join(', ');recordActivity('ماتریس و بردار',label+' محاسبه شد.');
  }
  function clearVectorInputs(){var n=Number($('#amcVectorSize').value);renderVectorInputs(n);hideResult('amcVectorResults');}

  function copyText(text,statusEl){if(!text){if(statusEl)setText(statusEl,'چیزی برای کپی وجود ندارد.');return;}var done=function(ok){if(statusEl)setText(statusEl,ok?'نتیجه کپی شد.':'کپی انجام نشد.');};if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(function(){done(true);}).catch(function(){fallback();});}else fallback();function fallback(){var t=document.createElement('textarea');t.value=text;t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();try{var ok=document.execCommand('copy');done(ok);}catch(e){done(false);}t.remove();}}

  /* The Math Center lives in the site's shared floating utilities row, not in the homepage content. */
  function init(){
    ensureModal();
    installLauncher();
    window.addEventListener('resize',function(){if(activeTab==='graph'&&overlay&&overlay.classList.contains('is-open'))scheduleGraph();},{passive:true});
  }

  window.AtrakMathCenter={open:open,close:close,version:'3.0.0',core:{parseComplex:parseComplexInput,parseReal:parseRealInput,compileReal:compileReal,polynomialRoots:polynomialRoots,polynomialText:polynomialTextCoefficients,solveLinear:solveLinearComplex,determinant:determinant,inverse:inverseMatrix,multiplyMatrices:matrixMultiply,addMatrices:matrixAdd,transposeMatrix:transposeMatrix,weightedStatistics:weightedStatistics,probabilityEvents:probabilityEvents,binomialDistribution:binomialDistribution,combinatorics:combinatorics}};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})(window,document);
