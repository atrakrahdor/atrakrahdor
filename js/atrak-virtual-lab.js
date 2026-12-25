
(function(){
'use strict';
var root=null,overlay=null,canvas=null,fallbackCanvas=null,gl=null,fallbackCtx=null,fallbackActive=false,glValidated=false,program=null,previousOverflow='',batches={},gpuBatches=[],liveGpuBatches=[],textures={},textureCanvases={},raf=0,opened=false,rendererReady=false,fallbackLastRender=0;
var player={x:1.02,y:1.66,z:.85,yaw:.40,pitch:-0.025,vx:0,vz:0,bob:0,bobPhase:0,sway:0};
var keys={},touchMove={forward:false,back:false,left:false,right:false},simulationPaused=false,experimentViewMode='threequarter';
var stationPickMode='fixed',deployAnchor=null,graphicQuality='high',qualityProfiles={economy:{label:'اقتصادی',mobileDpr:.90,desktopDpr:1.05,rod:8,sphere:8,fog:30,antialias:false},balanced:{label:'متعادل',mobileDpr:1.0,desktopDpr:1.30,rod:12,sphere:12,fog:42,antialias:true},high:{label:'بالا',mobileDpr:1.12,desktopDpr:1.58,rod:18,sphere:16,fog:54,antialias:true},ultra:{label:'فوق‌العاده',mobileDpr:1.22,desktopDpr:1.82,rod:24,sphere:20,fog:66,antialias:true},cinematic:{label:'سینمایی',mobileDpr:1.18,desktopDpr:1.92,rod:30,sphere:26,fog:82,antialias:true}};
var logoImage=new Image(),logoImageReady=false;
var activeExperiment=null,nearest=null,experimentValues={},pointerLocked=false,dragLook=null,lastTime=0,resizeObserver=null,glLost=false,simTime=0,lastLiveMeshTime=-1,liveMeshDirty=true;
var roomLength=64,labStations=[],stationLookup=Object.create(null),currentBatchGroup=0,currentBatchChunk=0,currentBatchStation=null,approachTarget=null,attribs=null,worldBuildGeneration=0,worldStationsBuilt=0,worldStationsTotal=0,stationBuildScheduled=false;
var fmt=new Intl.NumberFormat('fa-IR',{maximumFractionDigits:4});
function nfmt(v,d){if(!isFinite(v))return 'نامعین';var x=Number(v.toFixed(d==null?4:d));return fmt.format(x);}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function el(id){return root.querySelector('#'+id);}
function deg(v){return v*Math.PI/180;}
function qualityProfile(){return qualityProfiles[graphicQuality]||qualityProfiles.balanced;}
function loadGraphicQuality(){try{var saved=localStorage.getItem('atrak_lab_graphics_quality');if(saved&&qualityProfiles[saved])graphicQuality=saved;else graphicQuality=(window.innerWidth||900)<760?'balanced':'high';}catch(e){graphicQuality=(window.innerWidth||900)<760?'balanced':'high';}}
function setGraphicQuality(value){if(!qualityProfiles[value])return;var changed=value!==graphicQuality;graphicQuality=value;try{localStorage.setItem('atrak_lab_graphics_quality',value);}catch(e){}if(root){var p=el('avlQualitySelect'),b=el('avlQualityBtn');if(p)p.value=value;if(b)b.textContent='گرافیک: '+qualityProfile().label;}resize();if(fallbackActive){drawFallback();}else if(gl&&rendererReady&&opened&&changed){try{el('avlStatusText').textContent='در حال بازسازی جزئیات محیط با کیفیت '+qualityProfile().label+'…';buildWorld();}catch(e){toast('کیفیت ذخیره شد؛ محیط با تنظیم قبلی ادامه می‌یابد.');}}else if(gl&&rendererReady&&activeExperiment){liveMeshDirty=true;try{rebuildLiveRigBuffer();}catch(e){toast('جزئیات جدید در ورود بعدی اعمال می‌شود.');}}}
function drawOfficialLogo(ctx,x,y,w,h){if(!logoImageReady||!ctx)return;ctx.save();ctx.globalCompositeOperation='source-over';ctx.drawImage(logoImage,x,y,w,h);ctx.restore();}
function refreshBrandSignTextures(){if(!logoImageReady)return;['brand','brandSmall','signs'].forEach(function(key){var c=textureCanvases[key];if(!c||!gl||!textures[key])return;var x=c.getContext('2d');if(!x)return;if(key==='brand'&&!c.__atrakLogoApplied){x.fillStyle='#f8f8f5';x.strokeStyle='#d9bf83';x.lineWidth=5;x.beginPath();x.roundRect(34,38,182,180,16);x.fill();x.stroke();drawOfficialLogo(x,42,46,166,164);c.__atrakLogoApplied=true;}if(key==='brandSmall'&&!c.__atrakLogoApplied){x.fillStyle='#f8f8f5';x.strokeStyle='#d9bf83';x.lineWidth=7;x.beginPath();x.roundRect(34,42,270,300,20);x.fill();x.stroke();drawOfficialLogo(x,48,54,242,276);c.__atrakLogoApplied=true;}if(key==='signs'&&!c.__atrakLogoApplied){EXP.forEach(function(e,i){var col=i%5,row=Math.floor(i/5),bx=col*256,by=row*128;x.fillStyle='#f7f8f5';x.strokeStyle='rgba(215,190,133,.90)';x.lineWidth=1.5;x.beginPath();x.roundRect(bx+9,by+65,49,53,5);x.fill();x.stroke();drawOfficialLogo(x,bx+11,by+67,45,49);});c.__atrakLogoApplied=true;}gl.bindTexture(gl.TEXTURE_2D,textures[key]);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);});}
loadGraphicQuality();
logoImage.onload=function(){logoImageReady=true;refreshBrandSignTextures();if(fallbackActive&&rendererReady)drawFallback();};
logoImage.onerror=function(){logoImageReady=false;};
try{logoImage.src=new URL('assets/images/atrak-school-logo.webp',document.baseURI).href;}catch(e){logoImage.src='assets/images/atrak-school-logo.webp';}

var EXP=[
{id:'motion',title:'حرکت یکنواخت',cat:'مکانیک',model:'track',desc:'رابطهٔ مسافت، زمان و سرعت متوسط را در مسیر مستقیم بررسی کن.',formula:'v = s / t',params:[['s','مسافت',1,100,1,24,'m'],['t','زمان',1,30,.5,6,'s']]},
{id:'acceleration',title:'شتاب متوسط',cat:'مکانیک',model:'ramp',desc:'با تغییر سرعت آغازین، سرعت پایانی و زمان، شتاب متوسط را محاسبه کن.',formula:'a = (v − u) / t',params:[['u','سرعت آغازین',0,30,.5,2,'m/s'],['v','سرعت پایانی',0,50,.5,14,'m/s'],['t','زمان',.5,20,.5,4,'s']]},
{id:'freefall',title:'سقوط آزاد',cat:'مکانیک',model:'tower',desc:'مدل ایده‌آل سقوط آزاد را بدون مقاومت هوا بررسی کن.',formula:'t = √(2h / g)  ·  v = √(2gh)',params:[['h','ارتفاع',.5,30,.5,12,'m'],['g','شتاب گرانش',1,15,.1,9.81,'m/s²']]},
{id:'projectile',title:'پرتاب زاویه‌ای',cat:'مکانیک',model:'trajectory',desc:'برد، زمان پرواز و بیشینه ارتفاع یک حرکت پرتابی ایده‌آل را بررسی کن.',formula:'R = v₀² sin(2θ) / g',params:[['v','سرعت آغازین',2,35,1,18,'m/s'],['a','زاویه',5,85,1,42,'°'],['g','گرانش',1,15,.1,9.81,'m/s²']]},
{id:'newton',title:'قانون دوم نیوتن',cat:'مکانیک',model:'block',desc:'اثر جرم و شتاب بر نیروی خالص وارد بر جسم را ببین.',formula:'F = m a',params:[['m','جرم',.2,20,.1,4,'kg'],['a','شتاب',.1,12,.1,2.5,'m/s²']]},
{id:'friction',title:'نیروی اصطکاک',cat:'مکانیک',model:'friction',desc:'اصطکاک جنبشی ساده‌شده روی سطح افقی را محاسبه کن.',formula:'Fᶠ = μ m g',params:[['u','ضریب اصطکاک μ',.02,1.2,.01,.32,'—'],['m','جرم',.2,30,.1,5,'kg'],['g','گرانش',1,15,.1,9.81,'m/s²']]},
{id:'hooke',title:'قانون هوک',cat:'مکانیک',model:'spring',desc:'رابطهٔ نیروی بازگرداننده و تغییر طول فنر را در محدودهٔ کشسانی مدل کن.',formula:'F = k x',params:[['k','ثابت فنر',2,250,1,48,'N/m'],['x','کشیدگی',.005,.3,.005,.08,'m']]},
{id:'pendulum',title:'آونگ ساده',cat:'مکانیک',model:'pendulum',desc:'زمان تناوب آونگ ساده را برای زاویه‌های کوچک بررسی کن.',formula:'T = 2π √(L / g)',params:[['l','طول آونگ',.15,2.5,.05,1,'m'],['g','شتاب گرانش',1,15,.1,9.81,'m/s²']]},
{id:'springosc',title:'نوسانگر فنری',cat:'مکانیک',model:'oscillator',desc:'زمان تناوب نوسانگر جرم و فنر ایده‌آل را محاسبه کن.',formula:'T = 2π √(m / k)',params:[['m','جرم',.05,5,.05,.6,'kg'],['k','ثابت فنر',2,180,1,35,'N/m']]},
{id:'energy',title:'انرژی پتانسیل گرانشی',cat:'مکانیک',model:'energy',desc:'انرژی پتانسیل گرانشی را نسبت به سطح مرجع حساب کن.',formula:'Eₚ = m g h',params:[['m','جرم',.1,25,.1,3,'kg'],['g','گرانش',1,15,.1,9.81,'m/s²'],['h','ارتفاع',.1,15,.1,4,'m']]},
{id:'momentum',title:'تکانهٔ خطی',cat:'مکانیک',model:'cart',desc:'تکانهٔ خطی جسم را از حاصل‌ضرب جرم و سرعت به دست آور.',formula:'p = m v',params:[['m','جرم',.1,15,.1,2,'kg'],['v','سرعت',0,30,.5,8,'m/s']]},
{id:'collision',title:'برخورد کشسان یک‌بعدی',cat:'مکانیک',model:'collision',desc:'سرعت دو جسم پس از برخورد کشسان ایده‌آل را با پایستگی تکانه و انرژی بررسی کن.',formula:'v₁′ = ((m₁−m₂)u₁ + 2m₂u₂)/(m₁+m₂)',params:[['m1','جرم جسم اول',.2,8,.1,2,'kg'],['m2','جرم جسم دوم',.2,8,.1,3,'kg'],['u1','سرعت جسم اول',-8,12,.5,6,'m/s'],['u2','سرعت جسم دوم',-8,12,.5,0,'m/s']]},
{id:'centripetal',title:'نیروی مرکزگرا',cat:'مکانیک',model:'spinner',desc:'نیروی لازم برای حرکت دایره‌ای یکنواخت را محاسبه کن.',formula:'F꜀ = m v² / r',params:[['m','جرم',.1,12,.1,1.5,'kg'],['v','سرعت',.2,22,.2,6,'m/s'],['r','شعاع مسیر',.1,4,.1,1.2,'m']]},
{id:'torque',title:'گشتاور نیرو',cat:'مکانیک',model:'lever',desc:'اثر اندازهٔ نیرو، بازوی نیرو و زاویه بر گشتاور را بررسی کن.',formula:'τ = r F sin(θ)',params:[['f','نیرو',1,120,1,35,'N'],['r','بازوی نیرو',.05,2,.05,.7,'m'],['a','زاویه',0,180,1,60,'°']]},
{id:'work',title:'کار مکانیکی',cat:'مکانیک',model:'dynamometer',desc:'کار نیروی ثابت در جابه‌جایی مستقیم را با درنظرگرفتن زاویه به دست آور.',formula:'W = F d cos(θ)',params:[['f','نیرو',1,100,1,24,'N'],['d','جابه‌جایی',.1,20,.1,5,'m'],['a','زاویه',0,180,1,25,'°']]},
{id:'pressure',title:'فشار',cat:'سیالات',model:'piston',desc:'فشار متوسط وارد بر سطح را از نیرو و مساحت محاسبه کن.',formula:'P = F / A',params:[['f','نیرو',1,1200,5,240,'N'],['a','مساحت',.001,.5,.001,.04,'m²']]},
{id:'hydrostatic',title:'فشار هیدروستاتیک',cat:'سیالات',model:'watercolumn',desc:'افزایش فشار مایع با عمق را برای یک مایع ساکن مدل کن.',formula:'P = ρ g h',params:[['r','چگالی مایع',500,1400,10,1000,'kg/m³'],['h','عمق',.1,12,.1,3,'m'],['g','گرانش',1,15,.1,9.81,'m/s²']]},
{id:'buoyancy',title:'نیروی شناوری',cat:'سیالات',model:'tank',desc:'نیروی ارشمیدس برابر وزن سیال جابه‌جا‌شده است.',formula:'Fᵦ = ρ g V',params:[['r','چگالی سیال',500,1400,10,1000,'kg/m³'],['v','حجم جابه‌جا‌شده',.0001,.02,.0001,.004,'m³'],['g','گرانش',1,15,.1,9.81,'m/s²']]},
{id:'continuity',title:'معادلهٔ پیوستگی',cat:'سیالات',model:'pipe',desc:'برای جریان پایای تراکم‌ناپذیر، سرعت در مقطع باریک‌تر افزایش می‌یابد.',formula:'A₁ v₁ = A₂ v₂',params:[['a1','مساحت مقطع اول',.001,.2,.001,.08,'m²'],['v1','سرعت اول',.1,12,.1,2,'m/s'],['a2','مساحت مقطع دوم',.001,.2,.001,.025,'m²']]},
{id:'bernoulli',title:'اصل برنولی',cat:'سیالات',model:'bernoulli',desc:'تغییر فشار استاتیک را در جریان افقی ایده‌آل و بدون اتلاف بررسی کن.',formula:'P₂ = P₁ + ½ρ(v₁² − v₂²)',params:[['p','فشار اول',80000,180000,1000,120000,'Pa'],['r','چگالی',600,1300,10,1000,'kg/m³'],['v1','سرعت اول',.1,10,.1,2,'m/s'],['v2','سرعت دوم',.1,20,.1,5,'m/s']]},
{id:'heat',title:'گرمای ویژه',cat:'گرما',model:'calorimeter',desc:'گرمای لازم برای تغییر دمای یک ماده بدون تغییر فاز را حساب کن.',formula:'Q = m c ΔT',params:[['m','جرم',.1,8,.1,1.2,'kg'],['c','گرمای ویژه',100,5000,50,900,'J/(kg·K)'],['t','تغییر دما',1,100,1,25,'K']]},
{id:'thermal',title:'انبساط طولی',cat:'گرما',model:'thermalrod',desc:'تغییر طول میله در اثر تغییر دما را در مدل خطی محاسبه کن.',formula:'ΔL = α L₀ ΔT',params:[['a','ضریب انبساط',5,30,1,12,'µm/(m·K)'],['l','طول اولیه',.2,8,.1,2,'m'],['t','تغییر دما',1,120,1,40,'K']]},
{id:'gas',title:'قانون گاز ایده‌آل',cat:'گرما',model:'gas',desc:'رابطهٔ فشار، حجم، دما و مقدار ماده را برای گاز ایده‌آل بررسی کن.',formula:'n = P V / (R T)',params:[['p','فشار',50,400,5,101,'kPa'],['v','حجم',.5,30,.5,10,'L'],['t','دما',-100,300,1,25,'°C']]},
{id:'ohm',title:'قانون اهم',cat:'الکتریسیته',model:'circuit',desc:'جریان و توان الکتریکی یک مقاومت را در مدار ساده محاسبه کن.',formula:'I = V / R  ·  P = V² / R',params:[['v','ولتاژ',1,24,.5,9,'V'],['r','مقاومت',1,300,1,30,'Ω']]},
{id:'series',title:'مقاومت‌های سری',cat:'الکتریسیته',model:'series',desc:'مقاومت معادل سه مقاومت متصل به صورت سری را پیدا کن.',formula:'Rₜ = R₁ + R₂ + R₃',params:[['r1','مقاومت اول',1,120,1,12,'Ω'],['r2','مقاومت دوم',1,120,1,22,'Ω'],['r3','مقاومت سوم',1,120,1,47,'Ω']]},
{id:'parallel',title:'مقاومت‌های موازی',cat:'الکتریسیته',model:'parallel',desc:'مقاومت معادل سه شاخهٔ موازی را محاسبه کن.',formula:'1/Rₜ = 1/R₁ + 1/R₂ + 1/R₃',params:[['r1','مقاومت اول',1,150,1,20,'Ω'],['r2','مقاومت دوم',1,150,1,30,'Ω'],['r3','مقاومت سوم',1,150,1,60,'Ω']]},
{id:'electricpower',title:'توان الکتریکی',cat:'الکتریسیته',model:'bulb',desc:'توان مصرفی یک وسیلهٔ الکتریکی را از ولتاژ و جریان حساب کن.',formula:'P = V I',params:[['v','ولتاژ',1,240,1,12,'V'],['i','جریان',.01,8,.01,1.5,'A']]},
{id:'coulomb',title:'قانون کولن',cat:'الکترومغناطیس',model:'charges',desc:'اندازهٔ نیروی الکتریکی میان دو بار نقطه‌ای را در مدل خلأ بررسی کن.',formula:'F = k |q₁ q₂| / r²',params:[['q1','بار اول',.1,20,.1,4,'µC'],['q2','بار دوم',.1,20,.1,6,'µC'],['r','فاصله',.03,.8,.01,.15,'m']]},
{id:'capacitor',title:'انرژی خازن',cat:'الکترومغناطیس',model:'capacitor',desc:'انرژی ذخیره‌شده در خازن ایده‌آل را محاسبه کن.',formula:'E = ½ C V²',params:[['c','ظرفیت',.1,100,.1,22,'µF'],['v','ولتاژ',1,100,1,18,'V']]},
{id:'lorentz',title:'نیروی مغناطیسی',cat:'الکترومغناطیس',model:'magnet',desc:'اندازهٔ نیروی مغناطیسی وارد بر بار متحرک عمود بر میدان را محاسبه کن.',formula:'F = |q| v B',params:[['q','بار',.1,20,.1,2,'µC'],['v','سرعت',.1,50,.1,12,'m/s'],['b','میدان مغناطیسی',.01,2,.01,.4,'T']]},
{id:'wave',title:'سرعت موج',cat:'موج و صوت',model:'wave',desc:'سرعت انتشار موج را از بسامد و طول موج به دست آور.',formula:'v = f λ',params:[['f','بسامد',1,100,1,12,'Hz'],['l','طول موج',.05,8,.05,1.5,'m']]},
{id:'sound',title:'سرعت صوت با پژواک',cat:'موج و صوت',model:'speaker',desc:'با زمان رفت‌وبرگشت پژواک از یک سطح، سرعت صوت را محاسبه کن.',formula:'v = 2 d / t',params:[['d','فاصله تا سطح',2,200,1,85,'m'],['t','زمان پژواک',.02,2,.01,.5,'s']]},
{id:'doppler',title:'اثر دوپلر',cat:'موج و صوت',model:'doppler',desc:'تغییر بسامد مشاهده‌شده را برای نزدیک‌شدن منبع و ناظر مدل کن.',formula:'f′ = f (c + vₒ) / (c − vₛ)',params:[['f','بسامد منبع',100,1200,10,440,'Hz'],['vo','سرعت ناظر',0,40,1,8,'m/s'],['vs','سرعت منبع',0,40,1,12,'m/s']]},
{id:'snell',title:'قانون اسنل و شکست نور',cat:'نورشناسی',model:'prism',desc:'زاویهٔ شکست نور هنگام عبور از دو محیط را با قانون اسنل محاسبه کن.',formula:'n₁ sin(θ₁) = n₂ sin(θ₂)',params:[['n1','ضریب شکست محیط اول',1,2.4,.01,1,'—'],['n2','ضریب شکست محیط دوم',1,2.4,.01,1.5,'—'],['a','زاویهٔ تابش',1,85,1,40,'°']]},
{id:'lens',title:'عدسی نازک',cat:'نورشناسی',model:'lens',desc:'فاصلهٔ تصویر و بزرگنمایی عدسی نازک را محاسبه کن.',formula:'1/f = 1/dₒ + 1/dᵢ',params:[['f','فاصلهٔ کانونی',2,25,.5,10,'cm'],['d','فاصلهٔ جسم',3,100,1,30,'cm']]},
{id:'mirror',title:'بازتاب نور',cat:'نورشناسی',model:'mirror',desc:'بر اساس قانون بازتاب، زاویهٔ بازتاب با زاویهٔ تابش برابر است.',formula:'θᵣ = θᵢ',params:[['a','زاویهٔ تابش',1,89,1,35,'°']]},
{id:'diffraction',title:'پراش تک‌شکاف',cat:'نورشناسی',model:'slit',desc:'زاویهٔ تقریبی نخستین کمینهٔ پراش را برای شکاف باریک به دست آور.',formula:'sin(θ) = λ / a',params:[['l','طول موج',380,700,5,550,'nm'],['a','عرض شکاف',1,80,1,12,'µm']]},
{id:'photon',title:'انرژی فوتون',cat:'نورشناسی',model:'spectrum',desc:'انرژی هر فوتون را بر حسب طول موج نور مرئی محاسبه کن.',formula:'E = h c / λ  ≈ 1239.84 / λ(nm) eV',params:[['l','طول موج',380,750,5,550,'nm']]},
{id:'orbit',title:'سرعت مداری',cat:'نجوم',model:'orbit',desc:'سرعت مداری دایره‌ای ایده‌آل در اطراف زمین را در ارتفاع انتخابی مدل کن.',formula:'v = √(G M / r)',params:[['h','ارتفاع از سطح زمین',200,2000,25,400,'km']]},
{id:'density',title:'چگالی ماده',cat:'خواص ماده',model:'balance',desc:'چگالی متوسط ماده را از جرم و حجم نمونه محاسبه کن.',formula:'ρ = m / V',params:[['m','جرم',.1,25,.1,5,'kg'],['v','حجم',.05,20,.05,2,'L']]}
];

function prepareStations(){if(labStations.length===EXP.length)return;var slots={"-1":0,"1":0},zJitter=[0,.16,-.10,.22,-.06,.12,-.16,.08],xOffsets=[3.10,3.48,3.24,3.58,3.18,3.39];stationLookup=Object.create(null);labStations=EXP.map(function(e,i){var side=i<20?-1:1,slot=slots[String(side)]++;e.side=side;e.slot=slot;e.z=5.15+slot*2.88+zJitter[(slot+(side>0?3:0))%zJitter.length];e.stationX=side*xOffsets[(slot+(side>0?2:0))%xOffsets.length];stationLookup[e.id]=e;return e;});}
function compute(id,v){
var g=9.81,pi=Math.PI,kC=8.9875517923e9,hc=1239.841984;
switch(id){
case'motion':return[{label:'سرعت متوسط',value:v.s/v.t,unit:'m/s'},{label:'زمان',value:v.t,unit:'s'}];
case'acceleration':return[{label:'شتاب متوسط',value:(v.v-v.u)/v.t,unit:'m/s²'},{label:'تغییر سرعت',value:v.v-v.u,unit:'m/s'}];
case'freefall':return[{label:'زمان سقوط',value:Math.sqrt(2*v.h/v.g),unit:'s'},{label:'سرعت نهایی',value:Math.sqrt(2*v.g*v.h),unit:'m/s'}];
case'projectile':var a=deg(v.a),t=2*v.v*Math.sin(a)/v.g;return[{label:'برد افقی',value:v.v*v.v*Math.sin(2*a)/v.g,unit:'m'},{label:'زمان پرواز',value:t,unit:'s'},{label:'بیشینه ارتفاع',value:v.v*v.v*Math.sin(a)**2/(2*v.g),unit:'m'}];
case'newton':return[{label:'نیروی خالص',value:v.m*v.a,unit:'N'}];
case'friction':return[{label:'نیروی اصطکاک',value:v.u*v.m*v.g,unit:'N'},{label:'نیروی عمودی سطح',value:v.m*v.g,unit:'N'}];
case'hooke':return[{label:'اندازهٔ نیروی فنر',value:v.k*v.x,unit:'N'},{label:'انرژی کشسانی',value:.5*v.k*v.x*v.x,unit:'J'}];
case'pendulum':return[{label:'زمان تناوب',value:2*pi*Math.sqrt(v.l/v.g),unit:'s'},{label:'بسامد',value:1/(2*pi*Math.sqrt(v.l/v.g)),unit:'Hz'}];
case'springosc':return[{label:'زمان تناوب',value:2*pi*Math.sqrt(v.m/v.k),unit:'s'},{label:'بسامد',value:Math.sqrt(v.k/v.m)/(2*pi),unit:'Hz'}];
case'energy':return[{label:'انرژی پتانسیل',value:v.m*v.g*v.h,unit:'J'}];
case'momentum':return[{label:'تکانه',value:v.m*v.v,unit:'kg·m/s'},{label:'انرژی جنبشی',value:.5*v.m*v.v*v.v,unit:'J'}];
case'collision':var sum=v.m1+v.m2;return[{label:'سرعت نهایی جسم اول',value:((v.m1-v.m2)*v.u1+2*v.m2*v.u2)/sum,unit:'m/s'},{label:'سرعت نهایی جسم دوم',value:(2*v.m1*v.u1+(v.m2-v.m1)*v.u2)/sum,unit:'m/s'}];
case'centripetal':return[{label:'نیروی مرکزگرا',value:v.m*v.v*v.v/v.r,unit:'N'},{label:'شتاب مرکزگرا',value:v.v*v.v/v.r,unit:'m/s²'}];
case'torque':return[{label:'گشتاور',value:v.f*v.r*Math.sin(deg(v.a)),unit:'N·m'}];
case'work':return[{label:'کار انجام‌شده',value:v.f*v.d*Math.cos(deg(v.a)),unit:'J'}];
case'pressure':return[{label:'فشار',value:v.f/v.a,unit:'Pa'},{label:'فشار بر حسب کیلوپاسکال',value:v.f/v.a/1000,unit:'kPa'}];
case'hydrostatic':return[{label:'فشار ناشی از ستون مایع',value:v.r*v.g*v.h,unit:'Pa'},{label:'فشار',value:v.r*v.g*v.h/1000,unit:'kPa'}];
case'buoyancy':return[{label:'نیروی شناوری',value:v.r*v.g*v.v,unit:'N'},{label:'جرم سیال جابه‌جا‌شده',value:v.r*v.v,unit:'kg'}];
case'continuity':return[{label:'سرعت در مقطع دوم',value:v.a1*v.v1/v.a2,unit:'m/s'},{label:'دبی حجمی',value:v.a1*v.v1,unit:'m³/s'}];
case'bernoulli':return[{label:'فشار دوم',value:v.p+.5*v.r*(v.v1*v.v1-v.v2*v.v2),unit:'Pa'},{label:'اختلاف فشار',value:.5*v.r*(v.v1*v.v1-v.v2*v.v2),unit:'Pa'}];
case'heat':return[{label:'گرمای مبادله‌شده',value:v.m*v.c*v.t,unit:'J'},{label:'گرما',value:v.m*v.c*v.t/1000,unit:'kJ'}];
case'thermal':return[{label:'افزایش طول',value:v.a*1e-6*v.l*v.t*1000,unit:'mm'},{label:'افزایش طول',value:v.a*1e-6*v.l*v.t,unit:'m'}];
case'gas':var temp=v.t+273.15;return[{label:'مقدار ماده',value:(v.p*1000)*(v.v/1000)/(8.314462618*temp),unit:'mol'},{label:'دمای مطلق',value:temp,unit:'K'}];
case'ohm':return[{label:'شدت جریان',value:v.v/v.r,unit:'A'},{label:'توان',value:v.v*v.v/v.r,unit:'W'}];
case'series':var rt=v.r1+v.r2+v.r3;return[{label:'مقاومت معادل',value:rt,unit:'Ω'}];
case'parallel':return[{label:'مقاومت معادل',value:1/(1/v.r1+1/v.r2+1/v.r3),unit:'Ω'}];
case'electricpower':return[{label:'توان الکتریکی',value:v.v*v.i,unit:'W'},{label:'مقاومت معادل',value:v.v/v.i,unit:'Ω'}];
case'coulomb':return[{label:'اندازهٔ نیروی الکتریکی',value:kC*(v.q1*1e-6)*(v.q2*1e-6)/(v.r*v.r),unit:'N'}];
case'capacitor':return[{label:'انرژی ذخیره‌شده',value:.5*v.c*1e-6*v.v*v.v,unit:'J'},{label:'بار خازن',value:v.c*1e-6*v.v*1e6,unit:'µC'}];
case'lorentz':return[{label:'نیروی مغناطیسی',value:v.q*1e-6*v.v*v.b,unit:'N'}];
case'wave':return[{label:'سرعت انتشار موج',value:v.f*v.l,unit:'m/s'},{label:'دورهٔ تناوب',value:1/v.f,unit:'s'}];
case'sound':return[{label:'سرعت صوت',value:2*v.d/v.t,unit:'m/s'}];
case'doppler':var c=343;return[{label:'بسامد شنیده‌شده',value:v.f*(c+v.vo)/(c-v.vs),unit:'Hz'},{label:'تغییر بسامد',value:v.f*(c+v.vo)/(c-v.vs)-v.f,unit:'Hz'}];
case'snell':var z=v.n1/v.n2*Math.sin(deg(v.a));return z>1?[{label:'نتیجه',value:0,unit:'بازتاب کلی داخلی' }]:[{label:'زاویهٔ شکست',value:Math.asin(z)*180/pi,unit:'°'}];
case'lens':var den=1/v.f-1/v.d;return Math.abs(den)<1e-8?[{label:'فاصلهٔ تصویر',value:0,unit:'بی‌نهایت (تصویر در بی‌نهایت)'}]:[{label:'فاصلهٔ تصویر',value:1/den,unit:'cm'},{label:'بزرگنمایی',value:-(1/den)/v.d,unit:'—'}];
case'mirror':return[{label:'زاویهٔ بازتاب',value:v.a,unit:'°'}];
case'diffraction':var ratio=(v.l*1e-9)/(v.a*1e-6);return ratio>=1?[{label:'زاویهٔ پراش',value:0,unit:'خارج از محدودهٔ تقریب'}]:[{label:'زاویهٔ کمینهٔ اول',value:Math.asin(ratio)*180/pi,unit:'°'}];
case'photon':return[{label:'انرژی فوتون',value:hc/v.l,unit:'eV'},{label:'انرژی فوتون',value:hc/v.l*1.602176634e-19,unit:'J'}];
case'orbit':var r=(6371+v.h)*1000,mu=3.986004418e14;return[{label:'سرعت مداری',value:Math.sqrt(mu/r)/1000,unit:'km/s'},{label:'دورهٔ مداری',value:2*pi*Math.sqrt(r*r*r/mu)/3600,unit:'h'}];
case'density':return[{label:'چگالی',value:v.m/(v.v/1000),unit:'kg/m³'},{label:'چگالی',value:v.m/v.v,unit:'kg/L'}];
default:return[{label:'نتیجه',value:0,unit:'—'}];
}}

function createMarkup(){
root=document.createElement('div');root.id='atrakVirtualLabRoot';
root.innerHTML=`<div id="atrakLabOverlay" aria-hidden="true"><section id="atrakLabPanel" role="dialog" aria-modal="true" aria-label="آزمایشگاه فیزیک سه‌بعدی اترک">
<div class="avl-fps-top"><div class="avl-fps-brand"><span class="avl-fps-brand-mark"><img src="${new URL('assets/images/atrak-school-logo.webp',document.baseURI).href}" alt="نشان رسمی مدرسه اترک"></span><div><b>آزمایشگاه فیزیک اترک</b><small>محیط سه‌بعدی اول‌شخص · ۴۰ آزمایش تعاملی</small></div></div><div class="avl-fps-top-actions"><span class="avl-fps-position" id="avlPos">راهروی مرکزی · ورودی</span><button id="avlListBtn" type="button">فهرست ۴۰ آزمایش</button><button id="avlQualityBtn" type="button">گرافیک: بالا</button><button id="avlHelpBtn" type="button">راهنما</button><button id="avlBack" type="button" title="بازگشت به ابزارها">بازگشت</button><button id="avlClose" type="button" aria-label="بستن آزمایشگاه">×</button></div></div>
<div class="avl-fps-quality" id="avlQualityPanel" hidden><label for="avlQualitySelect">کیفیت گرافیک آزمایشگاه</label><select id="avlQualitySelect"><option value="economy">اقتصادی · مناسب دستگاه‌های ضعیف</option><option value="balanced">متعادل · پیشنهاد برای موبایل</option><option value="high">بالا · جزئیات بیشتر</option><option value="ultra">فوق‌العاده · بیشترین جزئیات</option><option value="cinematic">سینمایی · نور و متریال پیشرفته (GPU قوی)</option></select><small>وضوح رندر، هموارسازی، جزئیات هندسی، بافت‌ها و نورپردازی را تنظیم می‌کند. حالت سینمایی به GPU قوی نیاز دارد.</small></div>
<div class="avl-fps-world" id="avlFpsWorld"><canvas id="avlFpsCanvas" aria-label="آزمایشگاه سه بعدی اول شخص؛ با کلیدهای WASD حرکت کنید" tabindex="0"></canvas>
<div class="avl-fps-crosshair"><i></i><i></i></div><div class="avl-fps-brand-world">ATRAK SCIENCE LAB <span>PHYSICS · INTERACTIVE</span></div>
<div class="avl-fps-status"><span class="avl-live-dot"></span><span id="avlStatusText">برای شروع، روی محیط کلیک کن و به سمت یکی از میزها قدم بزن</span></div>
<div class="avl-fps-near" id="avlNear" hidden><small>ایستگاه نزدیک</small><strong id="avlNearTitle">—</strong><button id="avlInteract" type="button">E · ورود به آزمایش</button></div>
<div class="avl-fps-left-hud"><div class="avl-fps-map-label">راهنمای حرکت</div><div class="avl-fps-pad"><button data-move="forward" aria-label="حرکت جلو">▲</button><div><button data-move="left" aria-label="حرکت چپ">◀</button><button data-move="back" aria-label="حرکت عقب">▼</button><button data-move="right" aria-label="حرکت راست">▶</button></div></div></div>
<div class="avl-fps-right-hud"><div class="avl-fps-map-label">تعامل</div><button id="avlDeployHere" class="avl-fps-deploy-btn" type="button" title="در هر نقطه از آزمایشگاه بایست و یک آزمایش دلخواه را همان‌جا اجرا کن">＋ آزمایش در این نقطه</button><button id="avlMobileAction" type="button">E</button><small>لمس و کشیدن برای نگاه · P آزمایش در هر نقطه</small></div>
<div class="avl-fps-bottom"><span>W A S D حرکت</span><span>Shift دویدن</span><span>ماوس نگاه</span><span>E تعامل</span><span>Esc آزادکردن ماوس</span></div>
<div class="avl-fps-list" id="avlStationDrawer" hidden><div class="avl-fps-drawer-head"><b id="avlDrawerTitle">فهرست ایستگاه‌ها</b><button id="avlListClose" type="button">×</button></div><input id="avlStationSearch" type="search" placeholder="جست‌وجوی آزمایش..." autocomplete="off"><div id="avlStationItems" class="avl-fps-station-items"></div></div>
<div class="avl-fps-help" id="avlHelp" hidden><div class="avl-fps-help-card"><button id="avlHelpClose" type="button">×</button><b>راهنمای آزمایشگاه</b><p>در رایانه: حتی هنگام اجرای آزمایش هم با W/A/S/D راه برو و با ماوس اطراف را ببین. روی محیط کلیک کن تا کنترل ماوس فعال شود؛ Esc اول فقط ماوس را آزاد می‌کند و آزمایش باز می‌ماند.</p><p>در گوشی: دکمه‌های جهتِ سمت چپ هنگام اجرای آزمایش هم فعال می‌مانند؛ روی فضای خالی محیط بکش تا دوربین بچرخد و هم‌زمان دستگاه به کارش ادامه می‌دهد.</p><p>برای تنظیم اسلایدرها در رایانه، ابتدا Esc را بزن تا نشانگر آزاد شود؛ برای ادامهٔ نگاه با ماوس دوباره روی محیط کلیک کن.</p><p>می‌توانی از فهرست، ایستگاه‌های ثابت را پیدا کنی یا با گزینهٔ «آزمایش در این نقطه» دستگاه آزمایش دلخواهت را جلوی خودت مستقر کنی.</p><p class="avl-help-note">همهٔ محیط‌ها و آزمایش‌ها شبیه‌سازی آموزشی هستند و برای مشاهدهٔ قانون‌های فیزیک طراحی شده‌اند.</p></div></div>
<div class="avl-fps-experiment" id="avlExperiment" hidden>
 <div class="avl-fps-exp-card">
  <div class="avl-fps-exp-head">
   <div class="avl-fps-live-title"><span class="avl-fps-active-dot"></span><div><small id="avlExpCat">مکانیک · ایستگاه ۱</small><b id="avlExpTitle">عنوان آزمایش</b></div></div>
   <div class="avl-fps-exp-actions"><span class="avl-fps-live-state" id="avlExpRunState">● شبیه‌سازی زنده</span><button id="avlExpToggle" type="button" title="توقف یا ادامهٔ شبیه‌سازی">Ⅱ</button><button id="avlExpStep" type="button" title="یک گام زمانی">＋</button><button id="avlExpReset" type="button" title="بازنشانی متغیرها و زمان">↺</button><button id="avlExpClose" type="button" title="بازگشت به راهرو">×</button></div>
  </div>
  <div class="avl-fps-exp-sub"><span id="avlExpDesc">متغیرها را تغییر بده و حرکت وسیله را مستقیم روی میز ببین.</span><code id="avlExpFormula"></code></div>
  <div class="avl-fps-camera-views" role="group" aria-label="زاویهٔ دید آزمایش"><span>زاویهٔ دید</span><button id="avlViewThreeQuarter" class="is-active" type="button" title="نمای سه‌ربع از کنار و روبه‌رو؛ حالت پیشنهادی">سه‌ربع</button><button id="avlViewWide" type="button" title="نمای باز برای دیدن کل میز و دستگاه">نمای کامل</button><button id="avlViewClose" type="button" title="نمای نزدیک برای بررسی جزئیات دستگاه">نزدیک</button></div>
  <div class="avl-fps-live-controls" id="avlExpControls"></div>
  <div class="avl-fps-live-results" id="avlExpResults"></div>
  <div class="avl-fps-exp-foot"><span>تغییرات مستقیماً روی دستگاه آزمایش اعمال می‌شوند</span><button id="avlExpDone" type="button">بازگشت به راهرو <b>↗</b></button></div>
 </div>
</div>
<div class="avl-fps-toast" id="avlToast" aria-live="polite"></div>
</div></section></div>`;
document.body.appendChild(root);overlay=el('atrakLabOverlay');canvas=el('avlFpsCanvas');fallbackCanvas=document.createElement('canvas');fallbackCanvas.id='avlFpsFallbackCanvas';fallbackCanvas.setAttribute('aria-hidden','true');fallbackCanvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:none;pointer-events:none;z-index:1';el('avlFpsWorld').appendChild(fallbackCanvas);fallbackCtx=fallbackCanvas.getContext('2d',{alpha:false});
}

function buildTextures(){
var anisoExt=gl.getExtension('EXT_texture_filter_anisotropic')||gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic')||gl.getExtension('MOZ_EXT_texture_filter_anisotropic');
var anisoMax=anisoExt?gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT):1;
var anisoLevel=graphicQuality==='cinematic'?anisoMax:graphicQuality==='ultra'?Math.min(12,anisoMax):graphicQuality==='high'?Math.min(8,anisoMax):graphicQuality==='balanced'?Math.min(4,anisoMax):1;
function texCanvas(kind){var c=document.createElement('canvas');c.width=kind==='brand'?1536:kind==='brandSmall'?1024:512;c.height=kind==='brand'?256:kind==='brandSmall'?384:512;var x=c.getContext('2d');
if(kind==='floor'){x.fillStyle='#b8b9b5';x.fillRect(0,0,512,512);for(var y=0;y<512;y+=64){for(var xx=0;xx<512;xx+=64){x.fillStyle=((xx/64+y/64)%2?'#c5c6c1':'#bfc1bc');x.fillRect(xx+1,y+1,62,62);x.fillStyle='rgba(255,255,255,.13)';x.fillRect(xx+2,y+2,60,2);}}x.strokeStyle='rgba(65,71,73,.2)';x.lineWidth=2;for(var z=0;z<=512;z+=64){x.beginPath();x.moveTo(z,0);x.lineTo(z,512);x.stroke();x.beginPath();x.moveTo(0,z);x.lineTo(512,z);x.stroke();}}
if(kind==='counter'){x.fillStyle='#686d70';x.fillRect(0,0,512,512);for(var i=0;i<2200;i++){var xx=Math.random()*512,yy=Math.random()*512,a=Math.random()*.12;x.fillStyle='rgba(255,255,255,'+a+')';x.fillRect(xx,yy,1+Math.random()*3,1+Math.random()*2);}x.strokeStyle='rgba(255,255,255,.05)';for(var q=0;q<15;q++){x.beginPath();var sy=Math.random()*512;x.moveTo(0,sy);x.bezierCurveTo(150,sy-20,280,sy+40,512,sy-15);x.stroke();}}
if(kind==='wall'){x.fillStyle='#deded8';x.fillRect(0,0,512,512);for(var yy=0;yy<512;yy+=128){x.fillStyle='rgba(70,80,85,.06)';x.fillRect(0,yy,512,2);}for(var n=0;n<900;n++){var wx=Math.random()*512,wy=Math.random()*512;x.fillStyle='rgba(70,80,80,.035)';x.fillRect(wx,wy,1+Math.random()*2,1);}}
if(kind==='steel'||kind==='metal'){x.fillStyle=kind==='steel'?'#d0d7d8':'#9ba7aa';x.fillRect(0,0,512,512);var gg=x.createLinearGradient(0,0,0,512);gg.addColorStop(0,'rgba(255,255,255,.55)');gg.addColorStop(.45,'rgba(255,255,255,.02)');gg.addColorStop(1,'rgba(20,35,42,.22)');x.fillStyle=gg;x.fillRect(0,0,512,512);for(var m=0;m<1500;m++){var my=Math.random()*512;x.strokeStyle='rgba(35,47,51,'+(Math.random()*.08)+')';x.lineWidth=.5+Math.random()*1.2;x.beginPath();x.moveTo(0,my);x.lineTo(512,my+(Math.random()-.5)*2);x.stroke();}}
if(kind==='rubber'){x.fillStyle='#313b40';x.fillRect(0,0,512,512);for(var ry=0;ry<512;ry+=16){for(var rx=0;rx<512;rx+=16){x.fillStyle=((rx+ry)/16)%2?'rgba(255,255,255,.035)':'rgba(0,0,0,.09)';x.fillRect(rx,ry,8,8);}}}
if(kind==='glass'){x.fillStyle='#c8e1e3';x.fillRect(0,0,512,512);var gl=x.createLinearGradient(0,0,512,0);gl.addColorStop(0,'rgba(255,255,255,.58)');gl.addColorStop(.22,'rgba(150,210,220,.12)');gl.addColorStop(.78,'rgba(255,255,255,.08)');gl.addColorStop(1,'rgba(255,255,255,.48)');x.fillStyle=gl;x.fillRect(0,0,512,512);}
if(kind==='cabinet'){x.fillStyle='#adb8ba';x.fillRect(0,0,512,512);for(var cy=40;cy<512;cy+=86){x.fillStyle='rgba(255,255,255,.12)';x.fillRect(0,cy,512,2);x.fillStyle='rgba(20,35,42,.12)';x.fillRect(0,cy+3,512,1);}}
if(kind==='wood'){x.fillStyle='#9a8066';x.fillRect(0,0,512,512);for(var j=0;j<90;j++){x.strokeStyle='rgba(45,28,15,'+(Math.random()*.09)+')';x.lineWidth=1+Math.random()*3;x.beginPath();var y1=Math.random()*512;x.moveTo(0,y1);x.bezierCurveTo(160,y1+Math.random()*18,320,y1-Math.random()*12,512,y1+Math.random()*16);x.stroke();}}
if(kind==='brand'){
 var bg=x.createLinearGradient(0,0,1536,256);bg.addColorStop(0,'#10283e');bg.addColorStop(.48,'#203d56');bg.addColorStop(1,'#302b49');x.fillStyle=bg;x.fillRect(0,0,1536,256);
 for(var bi=0;bi<34;bi++){x.strokeStyle='rgba(255,255,255,.035)';x.lineWidth=1;x.beginPath();x.moveTo(bi*52-80,0);x.lineTo(bi*52+30,256);x.stroke();}
 x.fillStyle='rgba(255,255,255,.055)';x.fillRect(238,0,3,256);x.fillStyle='rgba(218,184,113,.94)';x.fillRect(14,14,1508,7);x.fillRect(14,235,1508,7);x.fillRect(14,14,7,228);x.fillRect(1515,14,7,228);
 x.strokeStyle='rgba(255,255,255,.22)';x.lineWidth=2;x.strokeRect(29,27,1478,202);
 x.fillStyle='#f8f8f5';x.strokeStyle='#d9bf83';x.lineWidth=5;x.beginPath();x.roundRect(40,38,182,180,16);x.fill();x.stroke();if(logoImageReady){drawOfficialLogo(x,48,46,166,164);c.__atrakLogoApplied=true;}
 x.direction='rtl';x.textAlign='right';x.shadowColor='rgba(0,0,0,.42)';x.shadowBlur=9;x.shadowOffsetY=3;x.fillStyle='#ffffff';x.font='bold 54px Vazirmatn,AtrakOfflineArabic,Tahoma,sans-serif';x.fillText('مدرسه آموزش از راه دور اترک',1455,111);
 x.shadowBlur=0;x.shadowOffsetY=0;x.fillStyle='#d9bf83';x.font='bold 27px Vazirmatn,AtrakOfflineArabic,Tahoma,sans-serif';x.fillText('آموزش · پژوهش · آینده',1455,160);
 x.fillStyle='rgba(219,232,239,.9)';x.font='19px Vazirmatn,AtrakOfflineArabic,Tahoma,sans-serif';x.direction='ltr';x.fillText('ATRAK DISTANCE LEARNING SCHOOL',1455,199);
 x.fillStyle='#78c9c7';x.fillRect(270,211,1180,4);
}
if(kind==='brandSmall'){
 var sg=x.createLinearGradient(0,0,1024,384);sg.addColorStop(0,'#172d44');sg.addColorStop(.58,'#203c55');sg.addColorStop(1,'#392c50');x.fillStyle=sg;x.fillRect(0,0,1024,384);x.strokeStyle='#d9bf83';x.lineWidth=9;x.strokeRect(14,14,996,356);x.fillStyle='rgba(255,255,255,.07)';x.fillRect(326,28,3,328);x.fillStyle='#f8f8f5';x.strokeStyle='#d9bf83';x.lineWidth=7;x.beginPath();x.roundRect(34,42,270,300,20);x.fill();x.stroke();if(logoImageReady){drawOfficialLogo(x,48,54,242,276);c.__atrakLogoApplied=true;}x.direction='rtl';x.textAlign='right';x.shadowColor='rgba(0,0,0,.4)';x.shadowBlur=8;x.fillStyle='#fff';x.font='bold 53px Vazirmatn,AtrakOfflineArabic,Tahoma,sans-serif';x.fillText('مدرسه آموزش از راه دور اترک',978,158);x.shadowBlur=0;x.fillStyle='#d9bf83';x.font='bold 31px Vazirmatn,AtrakOfflineArabic,Tahoma,sans-serif';x.fillText('آموزش · پژوهش · آینده',978,218);x.direction='ltr';x.fillStyle='#d6e5eb';x.font='21px Vazirmatn,AtrakOfflineArabic,Tahoma,sans-serif';x.fillText('ATRAK SCIENCE LAB',355,293);
}
return c;}
['floor','counter','wall','wood','steel','metal','rubber','glass','cabinet','brand','brandSmall'].forEach(function(k){var texCanvasData=texCanvas(k);textureCanvases[k]=texCanvasData;var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texCanvasData);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,(k==='brand'||k==='brandSmall')?gl.CLAMP_TO_EDGE:gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,(k==='brand'||k==='brandSmall')?gl.CLAMP_TO_EDGE:gl.REPEAT);if(anisoExt&&anisoLevel>1)gl.texParameterf(gl.TEXTURE_2D,anisoExt.TEXTURE_MAX_ANISOTROPY_EXT,anisoLevel);textures[k]=t;});
var atlas=document.createElement('canvas');atlas.width=1280;atlas.height=1024;var ctx=atlas.getContext('2d');ctx.fillStyle='#e8edf0';ctx.fillRect(0,0,atlas.width,atlas.height);
EXP.forEach(function(e,i){var col=i%5,row=Math.floor(i/5),x=col*256,y=row*128;var g=ctx.createLinearGradient(x,y,x+256,y+128);g.addColorStop(0,'#1c344b');g.addColorStop(1,'#344e64');ctx.fillStyle=g;ctx.fillRect(x+4,y+4,248,120);ctx.fillStyle='#c9a2d8';ctx.fillRect(x+4,y+4,4,120);ctx.fillStyle='rgba(255,255,255,.14)';ctx.fillRect(x+18,y+18,36,26);ctx.fillStyle='#fff';ctx.font='bold 17px Vazirmatn, AtrakOfflineArabic, Tahoma, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(i+1).padStart(2,'0'),x+36,y+31);ctx.font='bold 20px Vazirmatn, AtrakOfflineArabic, Tahoma, sans-serif';ctx.textAlign='right';ctx.fillText(e.title.length>18?e.title.slice(0,17)+'…':e.title,x+238,y+75);ctx.font='13px Vazirmatn, AtrakOfflineArabic, Tahoma, sans-serif';ctx.fillStyle='#c9d6df';ctx.fillText(e.cat,x+238,y+100);ctx.strokeStyle='rgba(255,255,255,.3)';ctx.strokeRect(x+4,y+4,248,120);if(logoImageReady){ctx.fillStyle='#f7f8f5';ctx.strokeStyle='rgba(215,190,133,.85)';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(x+9,y+65,49,53,5);ctx.fill();ctx.stroke();drawOfficialLogo(ctx,x+11,y+67,45,49);}});
var st=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,st);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(anisoExt&&anisoLevel>1)gl.texParameterf(gl.TEXTURE_2D,anisoExt.TEXTURE_MAX_ANISOTROPY_EXT,anisoLevel);textures.signs=st;textureCanvases.signs=atlas;if(logoImageReady)refreshBrandSignTextures();
}

var M={floor:'#bfc1bc',wall:'#d9dad4',ceiling:'#c9ccca',counter:'#686d70',wood:'#93775e',cabinet:'#a6afb1',metal:'#64727c',steel:'#b8c2c7',dark:'#27343d',black:'#222a2e',white:'#e9edf0',blue:'#3c81a7',cyan:'#48a6b0',red:'#c45a58',amber:'#d4a14e',green:'#509477',violet:'#80649d',glass:'#83bbc9',water:'#3988ad',lamp:'#fff1c8',sign:'#ffffff',rubber:'#414b50',yellow:'#d8c65c',gold:'#d5b16b',navy:'#183047',teal:'#398b91',graphite:'#313b43'};
function batch(key){var actual=currentBatchGroup?key+'@'+currentBatchGroup:key;if(!batches[actual])batches[actual]={data:[],texture:(key==='floor'||key==='counter'||key==='wall'||key==='wood'||key==='signs'||key==='steel'||key==='metal'||key==='rubber'||key==='glass'||key==='cabinet'||key==='brand'||key==='brandSmall')?key:null,chunk:currentBatchChunk||0,stationId:currentBatchStation||null};return batches[actual];}
function color(key,shade){var s=M[key]||'#888888',n=parseInt(s.slice(1),16),r=((n>>16)&255)/255,g=((n>>8)&255)/255,b=(n&255)/255,k=shade||1;return [r*k,g*k,b*k,1];}
function vert(b,p,no,uv,col){var c=col||[1,1,1,1];b.data.push(p[0],p[1],p[2],no[0],no[1],no[2],c[0],c[1],c[2],c[3],uv[0],uv[1]);}
function tri(b,a,bb,c,n,uvs,cols){vert(b,a,n,uvs[0],cols&&cols[0]);vert(b,bb,n,uvs[1],cols&&cols[1]);vert(b,c,n,uvs[2],cols&&cols[2]);}
function quad(b,a,bb,c,d,n,uv,shade){var co=color('white',shade||1);tri(b,a,bb,c,n,[uv[0],uv[1],uv[2]],[co,co,co]);tri(b,a,c,d,n,[uv[0],uv[2],uv[3]],[co,co,co]);}
var FACES=[
{n:[0,0,1],p:[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]},{n:[0,0,-1],p:[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]]},
{n:[1,0,0],p:[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]]},{n:[-1,0,0],p:[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]]},
{n:[0,1,0],p:[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]]},{n:[0,-1,0],p:[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]}
];
function rotate(p,rx,ry,rz){var x=p[0],y=p[1],z=p[2],c=Math.cos(rx),s=Math.sin(rx),y1=y*c-z*s,z1=y*s+z*c;y=y1;z=z1;c=Math.cos(ry);s=Math.sin(ry);var x1=x*c+z*s;z=-x*s+z*c;x=x1;c=Math.cos(rz);s=Math.sin(rz);x1=x*c-y*s;y=x*s+y*c;x=x1;return[x,y,z];}
function box(key,x,y,z,sx,sy,sz,rot){var b=batch(key),r=rot||[0,0,0];FACES.forEach(function(f,fi){var pp=f.p.map(function(p){var q=rotate([p[0]*sx/2,p[1]*sy/2,p[2]*sz/2],r[0],r[1],r[2]);return[q[0]+x,q[1]+y,q[2]+z];}),nn=rotate(f.n,r[0],r[1],r[2]),sh=[1,.94,.88,.92,1.13,.72][fi],co=color(key,sh),u0=0,v0=0,u1=Math.max(.4,sz/1.5),v1=Math.max(.4,sx/1.5);tri(b,pp[0],pp[1],pp[2],nn,[[u0,v0],[u1,v0],[u1,v1]],[co,co,co]);tri(b,pp[0],pp[2],pp[3],nn,[[u0,v0],[u1,v1],[u0,v1]],[co,co,co]);});}
function floorShadow(x,z,rx,rz){
 // Multi-ring radial contact shadow: a smooth penumbra rather than a hard polygon.
 var b=batch('floor'),n=36,y=.034,rings=[.055,.20,.40,.63,.82,1.0],shade=[.43,.49,.59,.72,.86,.97];
 for(var k=0;k<rings.length-1;k++)for(var i=0;i<n;i++){
  var a=2*Math.PI*i/n,c=2*Math.PI*(i+1)/n,ra=rings[k],rb=rings[k+1];
  var p1=[x+Math.cos(a)*rx*ra,y,z+Math.sin(a)*rz*ra],p2=[x+Math.cos(c)*rx*ra,y,z+Math.sin(c)*rz*ra],p3=[x+Math.cos(c)*rx*rb,y,z+Math.sin(c)*rz*rb],p4=[x+Math.cos(a)*rx*rb,y,z+Math.sin(a)*rz*rb];
  var ca=color('floor',shade[k]),cb=color('floor',shade[k+1]);
  tri(b,p1,p2,p3,[0,1,0],[[.5+Math.cos(a)*ra*.5,.5+Math.sin(a)*ra*.5],[.5+Math.cos(c)*ra*.5,.5+Math.sin(c)*ra*.5],[.5+Math.cos(c)*rb*.5,.5+Math.sin(c)*rb*.5]],[ca,ca,cb]);
  tri(b,p1,p3,p4,[0,1,0],[[.5+Math.cos(a)*ra*.5,.5+Math.sin(a)*ra*.5],[.5+Math.cos(c)*rb*.5,.5+Math.sin(c)*rb*.5],[.5+Math.cos(a)*rb*.5,.5+Math.sin(a)*rb*.5]],[ca,cb,cb]);
 }
}
function surfaceShadow(x,y,z,rx,rz,key){
 // Soft radial shadow projected onto the worktop; it remains part of the static/live mesh.
 var b=batch(key||'counter'),n=28,rings=[.08,.28,.52,.76,1.0],shade=[.50,.59,.70,.84,.97];
 for(var k=0;k<rings.length-1;k++)for(var i=0;i<n;i++){
  var a=2*Math.PI*i/n,c=2*Math.PI*(i+1)/n,ra=rings[k],rb=rings[k+1];
  var p1=[x+Math.cos(a)*rx*ra,y,z+Math.sin(a)*rz*ra],p2=[x+Math.cos(c)*rx*ra,y,z+Math.sin(c)*rz*ra],p3=[x+Math.cos(c)*rx*rb,y,z+Math.sin(c)*rz*rb],p4=[x+Math.cos(a)*rx*rb,y,z+Math.sin(a)*rz*rb];
  var ca=color(key||'counter',shade[k]),cb=color(key||'counter',shade[k+1]);
  tri(b,p1,p2,p3,[0,1,0],[[.5+Math.cos(a)*ra*.5,.5+Math.sin(a)*ra*.5],[.5+Math.cos(c)*ra*.5,.5+Math.sin(c)*ra*.5],[.5+Math.cos(c)*rb*.5,.5+Math.sin(c)*rb*.5]],[ca,ca,cb]);
  tri(b,p1,p3,p4,[0,1,0],[[.5+Math.cos(a)*ra*.5,.5+Math.sin(a)*ra*.5],[.5+Math.cos(c)*rb*.5,.5+Math.sin(c)*rb*.5],[.5+Math.cos(a)*rb*.5,.5+Math.sin(a)*rb*.5]],[ca,cb,cb]);
 }
}
function plane(key,center,u,v,normal,uv){var b=batch(key),p1=[center[0]-u[0]/2-v[0]/2,center[1]-u[1]/2-v[1]/2,center[2]-u[2]/2-v[2]/2],p2=[center[0]+u[0]/2-v[0]/2,center[1]+u[1]/2-v[1]/2,center[2]+u[2]/2-v[2]/2],p3=[center[0]+u[0]/2+v[0]/2,center[1]+u[1]/2+v[1]/2,center[2]+u[2]/2+v[2]/2],p4=[center[0]-u[0]/2+v[0]/2,center[1]-u[1]/2+v[1]/2,center[2]-u[2]/2+v[2]/2];quad(b,p1,p2,p3,p4,normal,uv||[[0,0],[1,0],[1,1],[0,1]],1);}
function sphere(key,x,y,z,r,seg){var b=batch(key),lat=seg||12,lon=(seg||12)*2;for(var i=0;i<lat;i++){var t1=Math.PI*i/lat,t2=Math.PI*(i+1)/lat;for(var j=0;j<lon;j++){var p1=2*Math.PI*j/lon,p2=2*Math.PI*(j+1)/lon;function pt(t,p){var nx=Math.sin(t)*Math.cos(p),ny=Math.cos(t),nz=Math.sin(t)*Math.sin(p);return[[x+r*nx,y+r*ny,z+r*nz],[nx,ny,nz],[j/lon,i/lat]];}var a=pt(t1,p1),bb=pt(t1,p2),c=pt(t2,p2),d=pt(t2,p1),co=color(key,1);tri(b,a[0],bb[0],c[0],a[1],[a[2],bb[2],c[2]],[co,co,co]);tri(b,a[0],c[0],d[0],a[1],[a[2],c[2],d[2]],[co,co,co]);}}}
function rod(key,p1,p2,r,seg){var ax=p2[0]-p1[0],ay=p2[1]-p1[1],az=p2[2]-p1[2],len=Math.hypot(ax,ay,az)||1,axis=[ax/len,ay/len,az/len],helper=Math.abs(axis[1])<.9?[0,1,0]:[1,0,0],ux=axis[1]*helper[2]-axis[2]*helper[1],uy=axis[2]*helper[0]-axis[0]*helper[2],uz=axis[0]*helper[1]-axis[1]*helper[0],ul=Math.hypot(ux,uy,uz)||1;ux/=ul;uy/=ul;uz/=ul;var vx=axis[1]*uz-axis[2]*uy,vy=axis[2]*ux-axis[0]*uz,vz=axis[0]*uy-axis[1]*ux;var b=batch(key),n=seg||12;for(var i=0;i<n;i++){var a=2*Math.PI*i/n,c=2*Math.PI*(i+1)/n,na=[ux*Math.cos(a)+vx*Math.sin(a),uy*Math.cos(a)+vy*Math.sin(a),uz*Math.cos(a)+vz*Math.sin(a)],nb=[ux*Math.cos(c)+vx*Math.sin(c),uy*Math.cos(c)+vy*Math.sin(c),uz*Math.cos(c)+vz*Math.sin(c)];var pA=[p1[0]+na[0]*r,p1[1]+na[1]*r,p1[2]+na[2]*r],pB=[p1[0]+nb[0]*r,p1[1]+nb[1]*r,p1[2]+nb[2]*r],pC=[p2[0]+nb[0]*r,p2[1]+nb[1]*r,p2[2]+nb[2]*r],pD=[p2[0]+na[0]*r,p2[1]+na[1]*r,p2[2]+na[2]*r],co=color(key,1);tri(b,pA,pB,pC,na,[[0,0],[1,0],[1,1]],[co,co,co]);tri(b,pA,pC,pD,na,[[0,0],[1,1],[0,1]],[co,co,co]);}var mid1=[p1[0]-axis[0]*.001,p1[1]-axis[1]*.001,p1[2]-axis[2]*.001],mid2=[p2[0]+axis[0]*.001,p2[1]+axis[1]*.001,p2[2]+axis[2]*.001];
for(var i=0;i<n;i++){var a=2*Math.PI*i/n,c=2*Math.PI*(i+1)/n,pa=[p1[0]+(ux*Math.cos(a)+vx*Math.sin(a))*r,p1[1]+(uy*Math.cos(a)+vy*Math.sin(a))*r,p1[2]+(uz*Math.cos(a)+vz*Math.sin(a))*r],pb=[p1[0]+(ux*Math.cos(c)+vx*Math.sin(c))*r,p1[1]+(uy*Math.cos(c)+vy*Math.sin(c))*r,p1[2]+(uz*Math.cos(c)+vz*Math.sin(c))*r],qa=[p2[0]+(ux*Math.cos(a)+vx*Math.sin(a))*r,p2[1]+(uy*Math.cos(a)+vy*Math.sin(a))*r,p2[2]+(uz*Math.cos(a)+vz*Math.sin(a))*r],qb=[p2[0]+(ux*Math.cos(c)+vx*Math.sin(c))*r,p2[1]+(uy*Math.cos(c)+vy*Math.sin(c))*r,p2[2]+(uz*Math.cos(c)+vz*Math.sin(c))*r],co=color(key,.75);tri(b,mid1,pa,pb,axis.map(function(q){return-q}),[[.5,.5],[0,0],[1,0]],[co,co,co]);tri(b,mid2,qb,qa,axis,[[.5,.5],[1,0],[0,0]],[co,co,co]);}}
function torus(key,x,y,z,major,tube){var b=batch(key),rs=24,ts=8;for(var i=0;i<rs;i++)for(var j=0;j<ts;j++){function p(a,t){var ca=Math.cos(a),sa=Math.sin(a),ct=Math.cos(t),st=Math.sin(t),rr=major+tube*ct,n=[ca*ct,st,sa*ct];return[[x+rr*ca,y+tube*st,z+rr*sa],n,[i/rs,j/ts]];}var a=p(i*2*Math.PI/rs,j*2*Math.PI/ts),bb=p((i+1)*2*Math.PI/rs,j*2*Math.PI/ts),c=p((i+1)*2*Math.PI/rs,(j+1)*2*Math.PI/ts),d=p(i*2*Math.PI/rs,(j+1)*2*Math.PI/ts),co=color(key,1);tri(b,a[0],bb[0],c[0],a[1],[a[2],bb[2],c[2]],[co,co,co]);tri(b,a[0],c[0],d[0],a[1],[a[2],c[2],d[2]],[co,co,co]);}}
function signBoard(exp,i){var side=exp.side,x=side*2.42,z=exp.z;box('metal',x,1.39,z,.05,.68,.92);var col=i%5,row=Math.floor(i/5),u0=col/5,u1=(col+1)/5,v0=row/8,v1=(row+1)/8;var normal=[-side,0,0],center=[x-side*.035,1.66,z],u=[0,0,.84],v=[0,.34,0];var a=[center[0]-u[0]/2-v[0]/2,center[1]-u[1]/2-v[1]/2,center[2]-u[2]/2-v[2]/2],b=[center[0]+u[0]/2-v[0]/2,center[1]+u[1]/2-v[1]/2,center[2]+u[2]/2-v[2]/2],c=[center[0]+u[0]/2+v[0]/2,center[1]+u[1]/2+v[1]/2,center[2]+u[2]/2+v[2]/2],d=[center[0]-u[0]/2+v[0]/2,center[1]-u[1]/2+v[1]/2,center[2]-u[2]/2+v[2]/2],batchSign=batch('signs'),co=[1,1,1,1];tri(batchSign,a,b,c,normal,[[u0,v0],[u1,v0],[u1,v1]],[co,co,co]);tri(batchSign,a,c,d,normal,[[u0,v0],[u1,v1],[u0,v1]],[co,co,co]);}

function apparatus(exp){var defaults={};exp.params.forEach(function(p){defaults[p[0]]=p[5];});buildLiveApparatus(exp,defaults,0,true);}
function stationBase(e){var x=e.stationX||e.side*3.35,z=e.z;floorShadow(x,z,1.52,.94);box('rubber',x,1.12,z,2.28,.075,1.68);box('steel',x,1.165,z,2.2,.025,1.6);signBoard(e,EXP.indexOf(e));}
function helixRod(key,p1,p2,r,turns,axis){var n=Math.max(18,turns*8),pts=[];for(var i=0;i<=n;i++){var t=i/n,a=t*turns*Math.PI*2,base=[p1[0]+(p2[0]-p1[0])*t,p1[1]+(p2[1]-p1[1])*t,p1[2]+(p2[2]-p1[2])*t];if(axis==='x'){base[1]+=Math.cos(a)*r;base[2]+=Math.sin(a)*r;}else if(axis==='z'){base[0]+=Math.cos(a)*r;base[1]+=Math.sin(a)*r;}else{base[0]+=Math.cos(a)*r;base[2]+=Math.sin(a)*r;}pts.push(base);}for(var j=1;j<pts.length;j++)rod(key,pts[j-1],pts[j],.017,6);}
function buildLiveApparatus(e,v,time,staticMode){
 var x=e.stationX||e.side*3.35,z=e.z,s=e.side,t=time||0,baseY=1.17,model=e.model,sc=(staticMode?0.98:1.04)*(['tower','pendulum','tank','pipe','prism','spectrum','orbit'].indexOf(model)>=0?1.10:['circuit','series','parallel','bulb','capacitor'].indexOf(model)>=0?.94:1);
 var qp=qualityProfile(),rodDetail=staticMode?Math.max(7,qp.rod-5):qp.rod,sphereDetail=staticMode?Math.max(7,qp.sphere-5):qp.sphere;
 function B(k,dx,dy,dz,sx,sy,sz,r){
  box(k,x+dx*sc,baseY+dy*sc,z+dz*sc,sx*sc,sy*sc,sz*sc,r);
  // Subtle machined edge rails and screw heads give major instrument housings real scale.
  if(!r&&sx>.58&&sy>.11&&sz>.46&&(k==='graphite'||k==='green'||k==='blue'||k==='wood'||k==='steel'||k==='metal')){
    var trim=k==='wood'?'amber':'steel',yy=dy+sy/2+.009,zz1=dz-sz/2+.035,zz2=dz+sz/2-.035,xx1=dx-sx/2+.035,xx2=dx+sx/2-.035;
    R(trim,[xx1,yy,zz1],[xx2,yy,zz1],.008);R(trim,[xx1,yy,zz2],[xx2,yy,zz2],.008);
    if(sx>.9&&sz>.72){S('steel',xx1,yy+.006,zz1,.014);S('steel',xx2,yy+.006,zz1,.014);S('steel',xx1,yy+.006,zz2,.014);S('steel',xx2,yy+.006,zz2,.014);}
  }
}
 function R(k,a,b,r){rod(k,[x+a[0]*sc,baseY+a[1]*sc,z+a[2]*sc],[x+b[0]*sc,baseY+b[1]*sc,z+b[2]*sc],(r||.035)*sc,rodDetail);}
 function S(k,dx,dy,dz,r){sphere(k,x+dx*sc,baseY+dy*sc,z+dz*sc,r*sc,sphereDetail);}
 function C(k,dx,dy,dz,r,h,axis){var a=[x+dx*sc,baseY+dy*sc-h*sc/2,z+dz*sc],b=[x+dx*sc,baseY+dy*sc+h*sc/2,z+dz*sc];if(axis==='x'){a=[x+(dx-h/2)*sc,baseY+dy*sc,z+dz*sc];b=[x+(dx+h/2)*sc,baseY+dy*sc,z+dz*sc];}if(axis==='z'){a=[x+dx*sc,baseY+dy*sc,z+(dz-h/2)*sc];b=[x+dx*sc,baseY+dy*sc,z+(dz+h/2)*sc];}rod(k,a,b,r*sc,rodDetail+2);}
 function wire(k,pts,r){for(var i=1;i<pts.length;i++)R(k,pts[i-1],pts[i],r||.018);}
 function ring(k,dx,dy,dz,rad,tube){torus(k,x+dx*sc,baseY+dy*sc,z+dz*sc,rad*sc,tube*sc);}
 surfaceShadow(x,baseY+.013,z,.98,.66,'counter');
 function gauge(dx,dy,dz,value,max,col){C('dark',dx,dy,dz,.19,.28,'y');C('steel',dx,dy+.15,dz,.15,.035,'y');var a=clamp(value/(max||1),0,1)*1.75-0.88;R(col||'red',[dx,dy+.16,dz],[dx+Math.sin(a)*.11,dy+.16+Math.cos(a)*.11,dz],.012);S('white',dx,dy+.16,dz,.025);}
 // Discipline-specific instrument decks: every workbench has its own material, profile and mounting system.
 var mechanical=['track','ramp','tower','trajectory','block','friction','spring','pendulum','oscillator','energy','cart','collision','spinner','centripetal','lever','dynamometer','work'];
 var fluid=['piston','watercolumn','tank','buoyancy','pipe','bernoulli','continuity','density'];
 var thermal=['calorimeter','heat','thermalrod','thermal','gas'];
 var electrical=['circuit','series','parallel','bulb','charges','coulomb','capacitor','magnet','lorentz'];
 var acoustic=['wave','speaker','doppler','sound'];
 var optics=['prism','lens','mirror','slit','spectrum','diffraction','photon'];
 var family=mechanical.indexOf(model)>=0?'mechanical':fluid.indexOf(model)>=0?'fluid':thermal.indexOf(model)>=0?'thermal':electrical.indexOf(model)>=0?'electrical':acoustic.indexOf(model)>=0?'acoustic':optics.indexOf(model)>=0?'optics':'astronomy';
 var deck=family==='mechanical'?'dark':family==='fluid'?'blue':family==='thermal'?'white':family==='electrical'?'green':family==='acoustic'?'wood':family==='optics'?'black':'violet';
 var deckEdge=family==='mechanical'?'steel':family==='fluid'?'cyan':family==='thermal'?'amber':family==='electrical'?'metal':family==='acoustic'?'steel':family==='optics'?'steel':'blue';
 var deckW=family==='mechanical'?2.18:family==='fluid'?2.10:family==='electrical'?2.12:family==='optics'?2.16:2.02;
 B('rubber',0,-.060,0,2.28,.075,1.68);
 B(deck,0,-.012,0,deckW,.035,1.59);
 B(deckEdge,0,.012,0,deckW-.08,.018,1.49);
 B(deck,0,.027,0,deckW-.18,.018,1.39);
 [-.92,.92].forEach(function(dx){[-.62,.62].forEach(function(dz){S('steel',dx,.047,dz,.032);});});
 if(family==='mechanical'){
   B('metal',0,.045,-.66,1.86,.035,.055);B('metal',0,.045,.66,1.86,.035,.055);
   for(var mk=0;mk<=18;mk++)B('white',-.83+mk*.092,.060,.70,.012,.008,mk%3===0?.12:.055);
 }else if(family==='fluid'){
   B('blue',0,.05,0,2.03,.026,1.48);B('steel',-.98,.11,0,.045,.12,1.46);B('steel',.98,.11,0,.045,.12,1.46);
   for(var mk=0;mk<8;mk++)B('white',-.78+mk*.22,.068,.62,.012,.008,.075);
 }else if(family==='thermal'){
   B('white',0,.052,0,1.98,.025,1.45);B('amber',-.92,.072,0,.05,.025,1.35);B('amber',.92,.072,0,.05,.025,1.35);
 }else if(family==='electrical'){
   B('black',0,.052,0,1.98,.028,1.45);
   for(var gx=0;gx<13;gx++)for(var gz=0;gz<7;gz++)S('steel',-.78+gx*.13,.074,-.48+gz*.16,.009);
 }else if(family==='acoustic'){
   B('wood',0,.047,0,2.02,.024,1.48);for(var foam=0;foam<7;foam++)B('rubber',-.78+foam*.26,.066,.57,.16,.012,.10);
 }else if(family==='optics'){
   B('black',0,.05,0,2.04,.025,1.48);B('steel',0,.075,-.60,1.88,.018,.035);B('steel',0,.075,.60,1.88,.018,.035);
   for(var mk=0;mk<=20;mk++)B('white',-.86+mk*.086,.088,.64,.009,.006,.10);
 }else{
   B('violet',0,.05,0,1.95,.025,1.42);ring('blue',0,.08,0,.48,.012);
 }
 // Distinct supports and feet prevent the equipment from reading as repeated identical blocks.
 if(family==='optics'||family==='electrical'||family==='thermal'){
   [-.84,.84].forEach(function(dx){[-.58,.58].forEach(function(dz){B('dark',dx,-.02,dz,.14,.08,.14);});});
 }else{
   [-.88,.88].forEach(function(dx){[-.62,.62].forEach(function(dz){B('steel',dx,-.025,dz,.12,.07,.12);});});
 }
 // A real Atrak identity plaque is mounted on the aisle-facing side of every workbench.
 // It uses the official school mark and remains correctly oriented on portable benches.
 var plaqueX=x-s*1.025*sc,plaqueY=baseY+.205*sc,plaqueZ=z+.02*sc;
 R('steel',[ -s*.92,.045,.02],[-s*1.01,.18,.02],.026);
 plane('brandSmall',[plaqueX,plaqueY,plaqueZ],[0,0,.76*sc],[0,.285*sc,0],[-s,0,0]);
 switch(model){
 case'track':case'ramp':case'block':case'friction':case'cart':case'collision':
   B('metal',0,.14,-.02,1.66,.08,.70);B('steel',0,.19,-.02,1.58,.025,.62);
   for(var q=0;q<7;q++)B('white',-.66+q*.22,.215,.34,.018,.012,.08);
   if(model==='ramp'){
     var accel=((v.v||14)-(v.u||2))/(v.t||4),slope=clamp(.17+accel*.006,.12,.34),roll=Math.sin(t*(.65+Math.abs(accel)*.12))*.52;
     B('wood',0,.37,0,1.48,.13,.68,[0,0,-slope]);R('metal',[-.78,.10,-.32],[-.78,.56,-.32],.045);R('metal',[.78,.10,-.32],[.78,.56,-.32],.045);
     var bx=roll;B('amber',bx,.65,0,.31,.25,.30,[0,0,-slope]);for(var w=0;w<4;w++)C('dark',bx-.12+w*.08,.52,.17,.035,.045,'x');
   }else if(model==='collision'){
     var m1=v.m1||2,m2=v.m2||3,u1=v.u1||6,u2=v.u2||0,den=m1+m2||1;
     var f1=((m1-m2)*u1+2*m2*u2)/den,f2=((m2-m1)*u2+2*m1*u1)/den,cycle=t%5.0,approach=1.55,meet1=-.10+u1*.012,meet2=.10+u2*.012,p1,p2;
     if(cycle<approach){var q=cycle/approach;p1=-.60+(meet1+.60)*q;p2=.60+(meet2-.60)*q;}
     else{var q=cycle-approach;p1=meet1+f1*q*.22;p2=meet2+f2*q*.22;}
     p1=clamp(p1,-.82,.82);p2=clamp(p2,-.82,.82);
     B('blue',p1,.40,0,.34,.22,.35);B('red',p2,.40,0,.34,.22,.35);S('steel',p1,.30,.23,.09);S('steel',p2,.30,.23,.09);
     for(var w=0;w<4;w++)C('dark',p1-.11+w*.075,.28,.18,.035,.06,'x');
   }else{
     var speed=clamp((v.v||((v.s||24)/(v.t||6))||((v.a||2.5)*2)||5)/28,.08,.85),pos=Math.sin(t*(.4+speed))*0.56;
     if(model==='friction'){var mu=v.u||.32,drag=clamp(mu*(v.g||9.81)/10,.02,.98),phase=t%5,travel=clamp(4*phase-2*drag*phase*phase,0,3.8);pos=-.54+travel*.27;}
     if(model==='block')pos=-.40+Math.min(.8,.5*(v.a||2.5)*Math.pow((t%2.1)*.34,2));
     var blockSize=model==='block'?clamp(.30+(v.m||4)*.018,.30,.68):model==='friction'?clamp(.36+(v.m||5)*.012,.36,.62):.48;B(model==='friction'?'wood':'blue',pos,.42,0,blockSize,.27,blockSize*.96);B('black',pos,.29,.26,blockSize*.94,.06,.04);
     for(var w=0;w<4;w++)C('dark',pos-blockSize*.34+w*blockSize*.23,.25,.24,.055,.05,'x');
     R('amber',[pos-blockSize*.38,.58,-.03],[pos+blockSize*.38,.58,-.03],.012);if(model==='block'){var forceArrow=clamp((v.m||4)*(v.a||2.5)/24,.08,.72);R('red',[pos,.78,0],[pos+forceArrow,.78,0],.025);S('red',pos+forceArrow,.78,0,.035);}
   }
   break;
 case'tower':case'trajectory':
   R('steel',[-.59,.08,-.14],[-.59,1.42,-.14],.052);R('steel',[.59,.08,-.14],[.59,1.42,-.14],.052);R('metal',[-.59,1.42,-.14],[.59,1.42,-.14],.06);
   for(var q=0;q<9;q++)B('white',-.60+q*.15,.10,-.22,.016,.02,.22);
   if(model==='tower'){
     var frac=(t%2.6)/2.6,fall=clamp(1-.5*(v.g||9.81)*Math.pow(frac*1.5,2)/(v.h||12),.05,1);
     var by=.16+fall*1.03;S('amber',.05,by,.12,.115);S('white',.05,by,.12,.047);R('red',[.05,by+.15,.12],[.05,1.4,.12],.008);
     B('rubber',0,.085,.12,.42,.06,.42);
   }else{
     var speed=v.v||18,ang=deg(v.a||42),g=v.g||9.81,dur=clamp(2*speed*Math.sin(ang)/g,.1,5),phase=(t%dur)/dur;
     var px=-.58+1.16*phase,py=.22+clamp((speed*Math.sin(ang)*phase-.5*g*Math.pow(phase*dur,2))/(Math.max(1,speed*Math.sin(ang)*dur/2)),0,1)*.86;
     B('black',-.72,.30,.12,.15,.35,.30);B('red',-.72,.51,.12,.10,.10,.13);S('amber',px,py,.12,.075);
     for(var q=0;q<12;q++){var u=q/12,xx=-.58+1.16*u,yy=.22+.86*(4*u*(1-u));S('cyan',xx,yy,.12,.018);}
   }
   break;
 case'spring':case'oscillator':case'pendulum':
   R('metal',[-.62,.08,-.08],[-.62,1.35,-.08],.05);R('metal',[.62,.08,-.08],[.62,1.35,-.08],.05);R('steel',[-.62,1.35,-.08],[.62,1.35,-.08],.065);
   B('black',0,1.40,-.08,1.40,.08,.20);
   if(model==='pendulum'){
     var L=v.l||1,omega=Math.sqrt((v.g||9.81)/L),theta=.40*Math.sin(t*omega),bx=Math.sin(theta)*L*.82,by=1.30-Math.cos(theta)*L*.72;
     R('steel',[0,1.34,-.08],[bx,by,-.08],.018);S('amber',bx,by,-.08,.16);S('white',bx-.035,by+.035,-.19,.035);ring('cyan',0,1.34,-.08,.055,.012);
   }else{
     var amp=model==='spring'?clamp((v.x||.08)*2.1,.04,.48):clamp(.18+.05*(v.m||.6),.16,.38),omega=model==='spring'?3.8:Math.sqrt((v.k||35)/(v.m||.6)),phase=Math.sin(t*omega)*amp,by=.45+phase;
     helixRod('cyan',[-.04,1.22,-.08],[-.04,by+.14,-.08],.17,8,'y');
     B('amber',0,by,-.08,.56,.27,.46);B('black',0,by-.16,-.08,.62,.045,.50);
     for(var q=0;q<3;q++)S('steel',-.19+q*.19,by+.15,-.08,.022);
   }
   break;
 case'energy':case'momentum':
   B('wood',-.45,.23,-.02,.52,.43,.70);B('wood',.38,.47,-.02,.54,.91,.70);B('green',.38,.95,-.02,.48,.05,.62);
   var gravity=v.g||9.81,energyOmega=model==='energy'?Math.sqrt(gravity/Math.max(.1,v.h||4)):1.2,pos=-.5+.48*(.5+.5*Math.sin(t*(v.v||8)*.12)),mass=clamp((v.m||2)/15,.08,.20),height=model==='energy'?clamp((v.h||4)/15,.12,1.0)+Math.sin(t*energyOmega)*.025:.55;S('amber',model==='energy'?-.45:pos,height,-.02,mass);B('blue',model==='energy'?-.45:pos,model==='energy'?height-.2:.30,-.02,.28,.22,.25);break;
 case'spinner':case'centripetal':case'orbit':
   C('steel',0,.33,0,.11,.62);C('metal',0,.66,0,.18,.08);var rr=model==='orbit'?clamp(.42+(v.h||400)/2200*.42,.46,.82):clamp((v.r||1.2)*.48,.14,.95),ang=model==='orbit'?t*Math.sqrt(398600/Math.pow(6371+(v.h||400),3))*125:t*(v.v||6)*.55,px=Math.cos(ang)*rr,pz=Math.sin(ang)*rr;
   R('steel',[0,.68,0],[px,.68,pz],.035);S('amber',px,.68,pz,model==='orbit'?.15:.12);ring('cyan',0,.68,0,rr,.018);S('white',0,.68,0,.075);
   if(model==='orbit'){S('blue',0,.68,0,.20);S('amber',px,.68,pz,.085);}
   break;
 case'lever':case'dynamometer':case'work':
   C('steel',0,.27,0,.12,.48);var angle=model==='balance'?0:deg(v.a==null?60:v.a),arm=model==='balance'?.78:clamp((v.r||.7),.12,1.05),tilt=model==='balance'?clamp(((v.m||5)*(v.v||2)-10)*.018,-.20,.20):Math.sin(angle)*clamp((v.f||35)*arm/160,0,.48)*.35;
   if(model==='lever'||model==='balance'){
     R('steel',[-arm*Math.cos(tilt),.54-arm*Math.sin(tilt),0],[arm*Math.cos(tilt),.54+arm*Math.sin(tilt),0],.055);
     S('red',-arm*Math.cos(tilt),.54-arm*Math.sin(tilt),0,.13);S('blue',arm*Math.cos(tilt),.54+arm*Math.sin(tilt),0,.13);
     R('metal',[-arm*.52,.54-arm*.52*Math.tan(tilt),0],[-arm*.52,.20,0],.025);R('metal',[arm*.52,.54+arm*.52*Math.tan(tilt),0],[arm*.52,.20,0],.025);
     if(model==='balance'){B('steel',-.40,.13,0,.48,.05,.44);B('steel',.40,.13,0,.48,.05,.44);S('amber',-.4,.26,0,clamp((v.m||5)/55,.07,.15));S('cyan',.4,.26,0,.09);}
   }else{
     var ext=clamp((v.f||24)/100,.04,.75),stretch=clamp((v.d||5)/20,.05,1),pullAngle=deg(v.a||25),endX=-.10+ext+stretch*.20;helixRod('amber',[-.60,.55,0],[endX,.55,0],.06,9,'x');B('blue',endX,.42,0,.30,.26,.32,[0,0,-pullAngle*.12]);R('red',[endX,.56,0],[endX+Math.cos(pullAngle)*.24,.56+Math.sin(pullAngle)*.24,0],.018);gauge(.43,.58,.02,v.f||24,100,'red');
   }
   break;
 case'piston':case'watercolumn':case'tank':case'buoyancy':case'pressure':
   // Thick-walled vessel, transparent-looking side rails, fluid body and animated piston/float.
   B('steel',0,.12,0,1.18,.08,.88);B('dark',0,.63,0,1.12,1.05,.08);B('glass',-.55,.66,0,.035,1.05,.78);B('glass',.55,.66,0,.035,1.05,.78);B('glass',0,.66,-.39,1.12,1.05,.035);B('glass',0,.66,.39,1.12,1.05,.035);
   var level=model==='watercolumn'?clamp((v.h||3)/12,.12,.92):model==='pressure'?clamp(.65-(v.f||240)/(v.a||.04)/12000,.22,.8):.58;
   B('water',0,.12+level*.48,0,1.04,level*.92,.70);
   R('steel',[-.70,.15,0],[-.70,1.28,0],.025);R('steel',[.70,.15,0],[.70,1.28,0],.025);
   if(model==='buoyancy'){
     var immersion=clamp(700/(v.r||1000),.18,.95),cy=.18+immersion*.62,objScale=clamp(Math.cbrt((v.v||.004)/.004),.55,1.45);B('amber',0,cy,0,.34*objScale,.30*objScale,.34*objScale);B('white',0,cy+.16*objScale,0,.34*objScale,.025,.34*objScale);
     R('red',[.0,cy+.26,.25],[0,cy+.56,.25],.012);S('red',0,cy+.57,.25,.035);
   }else if(model==='pressure'||model==='piston'){
     var compression=clamp((v.f||240)/(v.a||.04)/25000,.02,.62),py=1.16-compression;
     B('metal',0,py,0,1.0,.13,.76);R('steel',[0,py+.08,0],[0,1.48,0],.085);B('red',0,1.5,0,.34,.08,.34);
     gauge(.78,.76,.02,(v.f||240)/(v.a||.04),60000,'red');
   }
   break;
 case'pipe':case'bernoulli':case'continuity':
   var area1=v.a1||.08,area2=v.a2||.025,ratio=clamp(Math.sqrt(area2/area1),.34,1.6),rA=model==='continuity'?clamp(.10+Math.sqrt(area1)*.34,.10,.25):.21,rB=model==='continuity'?clamp(rA*ratio,.06,rA):clamp(.12+.012*(v.v2||5),.09,.29);
   C('glass',-.42,.42,0,rA,.56,'x');C('glass',.42,.42,0,rB,.56,'x');C('glass',0,.42,0,Math.max(rA,rB),.34,'x');
   C('cyan',-.42,.42,0,rA*.72,.52,'x');C('cyan',.42,.42,0,rB*.72,.52,'x');
   C('steel',0,.42,0,.15,.38,'z');
   var flowSpeed=model==='continuity'?(v.v1||2)*(area1/area2):model==='bernoulli'?(v.v2||5):(v.v1||2);
   for(var q=0;q<9;q++){var f=(t*(.10+flowSpeed*.055)+q/9)%1,xx=-.78+f*1.56,rad=(xx<0?rA:rB)*.42;S('white',xx,.43+Math.sin(f*12+t)*.025,0,.018+rad*.20);S('cyan',xx,.43+rad*Math.sin(f*12+t),.08,.018);}
   if(model==='bernoulli'){for(var q=0;q<3;q++){var u=.22+q*.36;C('steel',-.48+u,.42,0,.035,.25+q*.11);}}
   break;
 case'calorimeter':case'heat':
   C('steel',0,.60,0,.40,1.0);C('glass',0,.60,0,.36,.94);var tempDelta=v.t||25,heatRate=clamp(tempDelta/100,.08,1),heatEnergy=(v.m||1.2)*(v.c||900)*tempDelta;C('water',0,.38,0,.34,.50);ring('steel',0,1.10,0,.39,.025);R('red',[.28,.25,0],[.28,1.10,0],.025);S('red',.28,.22,0,.07);for(var q=0;q<7;q++)S(q%2?'cyan':'amber',-.22+q*.07,.45+Math.sin(t*(1+heatRate*4)+q)*(.02+heatRate*.035),0,.014+heatRate*.014);S('lamp',-.35,.25,0,.07+heatRate*.055);
   break;
 case'thermalrod':case'thermal':
   var expansion=clamp((v.a||12)*(v.l||2)*(v.t||40)*1e-6,.0001,.12),len=1.25+expansion*4;
   C('steel',0,.48,0,.08,len,'x');C('red',-.73,.25,0,.16,.42);C('blue',.73,.25,0,.16,.42);
   for(var q=0;q<4;q++)R('amber',[-.40+q*.26,.58,0],[-.40+q*.26,.66+Math.sin(t*3+q)*.02,0],.012);
   break;
 case'gas':
   C('glass',0,.57,0,.40,1.02);C('glass',0,.57,0,.36,.98);var vol=clamp((v.v||10)/30,.08,.92),tempK=clamp((v.t||25)+273.15,80,600),thermalSpeed=Math.sqrt(tempK/298),pistonY=.25+vol*.80;
   B('metal',0,pistonY,0,.78,.13,.78);R('steel',[0,pistonY+.06,0],[0,1.48,0],.06);S('red',0,1.48,0,.09);
   for(var q=0;q<12;q++){var a=t*(.8+thermalSpeed*1.3)+q*2.399,rr=.22+((q*7)%5)*.035,yy=.22+((q*13)%9)*.075;S(q%3?'cyan':'amber',Math.cos(a)*rr,yy,Math.sin(a)*rr,.020+thermalSpeed*.008);}gauge(.60,1.05,.10,v.p||101,400,'red');
   break;
 case'circuit':case'series':case'parallel':case'bulb':
   B('green',0,.12,0,1.72,.08,1.12);B('dark',0,.17,0,1.58,.025,.98);
   wire('red',[[-.68,.28,-.35],[-.68,.40,-.35],[.68,.40,-.35],[.68,.28,-.35]],.025);
   wire('blue',[[-.68,.28,.35],[-.68,.40,.35],[.68,.40,.35],[.68,.28,.35]],.025);
   B('amber',-.42,.40,0,.30,.28,.30);B('black',-.42,.56,0,.24,.04,.24);
   var voltage=v.v||12,res=v.r||30,req=model==='series'?(v.r1||12)+(v.r2||22)+(v.r3||47):model==='parallel'?1/(1/(v.r1||20)+1/(v.r2||30)+1/(v.r3||60)):res,current=voltage/(req||1),power=model==='bulb'?(v.v||12)*(v.i||1.5):voltage*voltage/(req||1),brightness=clamp(power/35,.08,1);
   if(model==='parallel'){
     for(var q=0;q<3;q++){var xx=-.42+q*.42,branchR=[v.r1||20,v.r2||30,v.r3||60][q],branchI=voltage/branchR;B('amber',xx,.40,.12,.19,.18,.18);R('red',[xx,.32,.12],[xx,.55,.12],.018);S(branchI>current?'lamp':'amber',xx,.57,.12,.035+clamp(branchI/3,.01,.06));}
   }else{B('red',.10,.40,0,.35,.12,.20);B('steel',.10,.49,0,.22,.04,.16);}
   C('metal',.62,.34,0,.11,.35);S('lamp',.62,.67,0,.13+brightness*.11);S(brightness>.65?'lamp':'amber',.62,.67,.02,.08+brightness*.08);
   for(var q=0;q<4;q++){var u=(t*current*.24+q/4)%1;S('cyan',-.62+u*1.24,.42,-.35,.025);}
   break;
 case'charges':case'coulomb':
   C('metal',-.52,.46,0,.045,.78);C('metal',.52,.46,0,.045,.78);
   var force=(v.q1||4)*(v.q2||6)/Math.pow(v.r||.15,2),sep=clamp(.34+Math.log10(Math.max(1,force))*0.06,.34,.70),ang=.18*Math.sin(t*1.8);
   R('steel',[-.52,.84,0],[-sep,.44+ang,0],.018);R('steel',[.52,.84,0],[sep,.44-ang,0],.018);S('red',-sep,.40+ang,0,.145);S('blue',sep,.40-ang,0,.145);S('white',-sep-.03,.45+ang,.05,.035);S('white',sep-.03,.45-ang,.05,.035);
   break;
 case'capacitor':
   B('metal',-.22,.58,0,.055,.92,.72);B('blue',.22,.58,0,.055,.92,.72);R('red',[-.22,1.06,0],[.22,1.06,0],.03);R('steel',[-.22,.1,0],[.22,.1,0],.03);
   var fieldStrength=clamp((v.v||18)/100*Math.sqrt((v.c||22)/100),.04,1),chargeRate=.7+fieldStrength*4;for(var q=0;q<8;q++){var yy=.22+(q%4)*.20,xx=-.1+Math.sin(t*chargeRate+q)*(.02+fieldStrength*.045);S(q%2?'cyan':'amber',xx,yy,.18,.018+fieldStrength*.014);}
   ring('cyan',0,.58,0,.48,.012);break;
 case'magnet':case'lorentz':
   B('red',-.48,.47,0,.30,.82,.40);B('blue',.48,.47,0,.30,.82,.40);B('white',-.48,.88,0,.30,.04,.40);B('white',.48,.88,0,.30,.04,.40);
   var qCharge=v.q||2,field=v.b||.4,particleV=v.v||12,rad=clamp(particleV/(qCharge*field)*.012,.12,.72),phase=t*(particleV/Math.max(.08,rad))*.12;for(var q=0;q<4;q++)ring('cyan',0,.55,0,.22+q*.105,.008);
   S('amber',Math.cos(phase)*rad,.58+Math.sin(phase)*rad,0,.08);break;
 case'wave':case'speaker':case'doppler':
   if(model==='wave'){
     R('metal',[-.76,.22,0],[.76,.22,0],.025);for(var q=0;q<25;q++){var xx=-.70+q*.058,k=2*Math.PI/(v.l||1.5),yy=.50+Math.sin(k*xx*1.5-t*2*Math.PI*(v.f||12))*.18;S('cyan',xx,yy,0,.035);if(q)R('blue',[-.70+(q-1)*.058,.50+Math.sin(k*(-.70+(q-1)*.058)*1.5-t*2*Math.PI*(v.f||12))*.18,0],[xx,yy,0],.012);}
   }else if(model==='speaker'){
     C('black',-.48,.48,0,.30,.65);C('steel',-.48,.48,.02,.24,.57);var echoDistance=clamp((v.d||85)/200,.08,.92),echoPeriod=v.t||.5,sonicPhase=t*2*Math.PI/Math.max(.08,echoPeriod*2),push=Math.sin(sonicPhase)*.12;S('steel',-.48+push,.48,0,.22);for(var q=0;q<4;q++)ring('cyan',-.48+push,.48,0,.18+q*(.08+echoDistance*.06),.012);R('amber',[-.75,.48,0],[.75,.48,0],.012);
   }else{
     var sourceSpeed=v.vs||12,observerSpeed=v.vo||8,sourceFreq=v.f||440,cSound=343,observed=sourceFreq*(cSound+observerSpeed)/Math.max(30,cSound-sourceSpeed),move=Math.sin(t*(.25+sourceSpeed*.02))*.32,spacing=clamp(cSound/observed*.24,.08,.32);S('red',-.48+move,.55,0,.15);S('blue',.55,.55,0,.13);for(var q=0;q<5;q++)ring('cyan',-.48+move,.55,0,.18+q*spacing,.009);}
   break;
 case'prism':case'lens':case'mirror':case'slit':case'spectrum':
   B('black',-.68,.48,0,.16,.78,.64);B('steel',-.58,.48,0,.04,.83,.68);
   if(model==='prism'){
     B('violet',0,.48,0,.72,.72,.68,[0,0,.18]);B('glass',0,.48,.05,.64,.65,.62,[0,0,.18]);
     var incident=deg(v.a||40),n1=v.n1||1,n2=v.n2||1.5,refracted=Math.asin(clamp(n1*Math.sin(incident)/n2,-.98,.98)),rayY=.48;
     R('amber',[-.78,rayY-Math.tan(incident)*.22,0],[-.10,rayY,0],.018);R('cyan',[-.10,rayY,0],[.72,rayY+Math.tan(refracted)*.5,0],.016);R('steel',[-.78,.14,-.38],[-.78,.95,-.38],.012);
   }else if(model==='lens'){
     S('glass',0,.52,0,.34);R('metal',[-.75,.28,0],[-.75,.92,0],.025);R('metal',[.75,.28,0],[.75,.92,0],.025);
     var f=v.f||10,do_=v.d||30,di=1/(1/f-1/do_),objX=-.72,imgX=clamp(di/Math.max(1,do_)*.72,-1.2,1.2),mag=-di/do_;
     R('amber',[objX,.38,0],[0,.52,0],.014);R('cyan',[0,.52,0],[imgX,.52+clamp(mag,-2,2)*.18,0],.014);S('red',imgX,.52+clamp(mag,-2,2)*.18,0,.05);
   }else if(model==='mirror'){
     B('steel',0,.52,0,.065,.98,.78);B('glass',-.045,.52,0,.025,.92,.72);
     var mirrorAngle=deg(v.a||35),endY=.52+Math.tan(mirrorAngle)*.55;
     R('amber',[-.78,.52-Math.tan(mirrorAngle)*.55,0],[-.04,.52,0],.018);R('cyan',[-.04,.52,0],[.68,endY,0],.018);
   }else if(model==='spectrum'&&e.id==='photon'){
     var wavelength=v.l||550,band=wavelength<450?'violet':wavelength<495?'blue':wavelength<520?'cyan':wavelength<565?'green':wavelength<590?'yellow':wavelength<625?'amber':'red';
     B('black',-.15,.52,0,.13,.88,.72);B('black',.15,.52,0,.13,.88,.72);R('amber',[-.78,.52,0],[.15,.52,0],.018);for(var q=0;q<5;q++)S(band,.34+q*.10,.52+Math.sin(t*3+q)*.12,0,.035);
   }else if(model==='spectrum'){
     B('black',-.15,.52,0,.13,.88,.72);B('black',.15,.52,0,.13,.88,.72);var bands=['red','amber','yellow','green','cyan','blue'];for(var q=0;q<6;q++)B(bands[q],.20+q*.12,.52,0,.075,.62,.10);
   }else{
     B('black',-.15,.52,0,.13,.88,.72);B('black',.15,.52,0,.13,.88,.72);
     R('amber',[-.78,.52,0],[.78,.52,0],.014);var slitSpread=clamp((v.l||550)/(v.a||12)*.008,.05,.55);for(var q=0;q<5;q++)ring('cyan',.4,.52,0,.10+q*slitSpread,.008);
   }
   break;
 case'diffraction':
   B('black',-.2,.52,0,.16,.90,.72);B('black',.2,.52,0,.16,.90,.72);R('amber',[-.80,.52,0],[-.30,.52,0],.018);var spread=clamp((v.l||550)/(v.a||12)*.008,.05,.55);for(var q=0;q<6;q++)ring('cyan',.45,.52,0,.08+q*spread,.008);break;
 case'photon':
   B('steel',.52,.50,0,.09,.86,.75);B('dark',.57,.50,.02,.035,.75,.66);var wl=v.l||550,spectral=wl<450?'violet':wl<495?'blue':wl<520?'cyan':wl<565?'green':wl<590?'yellow':wl<625?'amber':'red';for(var q=0;q<4;q++){var px=-.7+((t*(.18+750/wl*.22)+q*.23)%1)*1.12;S(spectral,px,.50+Math.sin(q+t)*.07,0,.035);if(px>.25)S(spectral,.66,.63+(q%3)*.10,0,.035);}break;
 case'density':case'balance':
   C('steel',0,.36,0,.11,.66);R('steel',[-.78,.72,0],[.78,.72,0],.045);R('metal',[0,.40,0],[0,.74,0],.035);
   [-.52,.52].forEach(function(dx){R('steel',[dx,.72,0],[dx,.32,0],.016);B('steel',dx,.27,0,.48,.055,.38);});
   var density=(v.m||5)/(v.v||2),imbalance=clamp((density-2.5)*.035,-.22,.22),volScale=clamp(Math.cbrt((v.v||2)/2),.55,1.45),massScale=clamp(Math.sqrt((v.m||5)/5),.55,1.5);R('steel',[-.78,.72-imbalance,0],[.78,.72+imbalance,0],.045);S('amber',-.52,.36-imbalance,0,.10*massScale);S('blue',.52,.36+imbalance,0,.10);B('wood',-.52,.42-imbalance,0,.18*volScale,.14*volScale,.18*volScale);B('red',.52,.42+imbalance,0,.18,.14,.18);R('steel',[-.52,.72-imbalance,0],[-.52,.30-imbalance,0],.018);R('steel',[.52,.72+imbalance,0],[.52,.30+imbalance,0],.018);break;
 default:
   B('steel',0,.35,0,1.1,.52,.78);S('amber',.25,.72,0,.13);R('cyan',[-.5,.25,0],[.5,.25,0],.035);
 }
 // Precision instrument mounting rails, rubber feet, cable glands and small fasteners.
 for(var footX of [-.88,.88])for(var footZ of [-.58,.58]){S('dark',footX,.055,footZ,.035);S('steel',footX,.082,footZ,.019);}
 R('metal',[-1.00,.075,-.78],[1.00,.075,-.78],.018);R('metal',[-1.00,.075,.78],[1.00,.075,.78],.018);
 for(var mark=0;mark<=20;mark++){var mx=-.88+mark*.088;B(mark%5===0?'gold':'white',mx,.083,-.78,.008,mark%5===0?.025:.012,.035);}
 // A compact aisle-facing instrument console is integrated into every workstation.
 // Its face, knobs and status lights vary by discipline and remain visible while the main rig moves.
 var consoleX=-s*.78,consoleZ=.52;
 B('graphite',consoleX,.145,consoleZ,.47,.20,.38);
 B('black',consoleX,.252,consoleZ-.015,.39,.018,.30);
 B(family==='fluid'?'blue':family==='thermal'?'amber':family==='electrical'?'green':family==='optics'?'violet':family==='acoustic'?'wood':'cyan',consoleX,.267,consoleZ-.035,.31,.012,.22);
 for(var knob=0;knob<3;knob++){C('steel',consoleX-s*.13+knob*.13,.20,consoleZ+.13,.036,.055);S(knob===0?'red':knob===1?'amber':'green',consoleX-s*.13+knob*.13,.235,consoleZ+.13,.026);}
 S('green',consoleX-s*.19,.28,consoleZ-.08,.018);S('amber',consoleX-s*.19,.28,consoleZ-.015,.018);S('red',consoleX-s*.19,.28,consoleZ+.05,.018);
 if(family==='mechanical'){
   C('steel',consoleX,.42,consoleZ-.12,.13,.24);gauge(consoleX,.45,consoleZ-.20,model==='pendulum'?(v.l||1)*8:model==='collision'?(v.m1||2)*4:(v.a||2.5)*5,40,'amber');
   R('steel',[consoleX-s*.18,.12,consoleZ-.20],[consoleX-s*.18,.12,consoleZ-.52],.018);
 }else if(family==='fluid'){
   R('glass',[consoleX-.10,.30,consoleZ-.16],[consoleX-.10,.56,consoleZ-.16],.028);R('glass',[consoleX+.10,.30,consoleZ-.16],[consoleX+.10,.56,consoleZ-.16],.028);R('water',[consoleX-.10,.40,consoleZ-.16],[consoleX-.10,.52,consoleZ-.16],.015);R('water',[consoleX+.10,.34,consoleZ-.16],[consoleX+.10,.52,consoleZ-.16],.015);ring('amber',consoleX,.30,consoleZ-.16,.07,.018);
 }else if(family==='thermal'){
   C('white',consoleX,.38,consoleZ-.16,.095,.30);C('red',consoleX,.39,consoleZ-.16,.024,.22);S('red',consoleX,.53,consoleZ-.16,.035);B('dark',consoleX,.22,consoleZ+.10,.24,.10,.18);S('amber',consoleX,.29,consoleZ+.10,.045);
 }else if(family==='electrical'){
   R('red',[consoleX-.17,.13,consoleZ-.10],[consoleX-.17,.34,consoleZ-.10],.018);R('blue',[consoleX+.17,.13,consoleZ-.10],[consoleX+.17,.34,consoleZ-.10],.018);B('amber',consoleX,.34,consoleZ-.10,.16,.12,.16);S('lamp',consoleX,.42,consoleZ-.10,.055);
 }else if(family==='acoustic'){
   R('steel',[consoleX,.27,consoleZ-.12],[consoleX,.53,consoleZ-.12],.018);S('cyan',consoleX,.55,consoleZ-.12,.055);R('steel',[consoleX,.35,consoleZ-.12],[consoleX+s*.16,.35,consoleZ-.12],.018);
 }else if(family==='optics'){
   B('dark',consoleX,.25,consoleZ-.15,.20,.12,.18);S('red',consoleX,.34,consoleZ-.15,.045);R('red',[consoleX,.34,consoleZ-.15],[consoleX+s*.34,.34,consoleZ-.15],.012);C('glass',consoleX+s*.30,.34,consoleZ-.15,.07,.20);
 }else{
   B('violet',consoleX,.22,consoleZ-.13,.26,.12,.22);ring('blue',consoleX,.35,consoleZ-.13,.09,.014);S('amber',consoleX,.35,consoleZ-.13,.05);
 }
 // Instrumentation differs by discipline: analog gauges for mechanics, manometers for fluids,
 // heat probes for thermal rigs, circuit controls for electronics, and optical scales for optics.
 if(['piston','watercolumn','tank','gas','pressure','bernoulli','continuity'].indexOf(model)>=0){
   B('black',-s*.72,.52,-.55,.34,.23,.08);B('blue',-s*.72,.52,-.595,.27,.15,.012);gauge(-s*.72,.53,-.64,model==='gas'?(v.p||101):model==='pressure'?(v.f||240)/(v.a||.04):(v.h||3),model==='gas'?400:model==='pressure'?60000:12,'red');
 }else if(['circuit','series','parallel','bulb','capacitor','magnet','lorentz','charges','coulomb'].indexOf(model)>=0){
   B('black',-s*.72,.20,-.55,.38,.16,.34);B('steel',-s*.72,.29,-.55,.40,.025,.36);S('green',-s*.86,.20,-.35,.025);S('amber',-s*.72,.20,-.35,.025);S('red',-s*.58,.20,-.35,.025);
 }else if(['prism','lens','mirror','slit','spectrum','diffraction','photon'].indexOf(model)>=0){
   R('steel',[-.92,.09,-.70],[.92,.09,-.70],.014);for(var mk=0;mk<=18;mk++)B('white',-.84+mk*.093,.085,-.68,.008,.006,.055);
 }else if(['calorimeter','heat','thermalrod','thermal'].indexOf(model)>=0){
   C('red',-.78,.20,.55,.035,.38);S('red',-.78,.40,.55,.05);B('black',-.55,.16,.55,.34,.12,.28);
 }else if(['track','ramp','tower','trajectory','block','friction','spring','pendulum','oscillator','energy','cart','collision','spinner','centripetal','lever','dynamometer','work'].indexOf(model)>=0){
   R('steel',[-.90,.09,-.70],[.90,.09,-.70],.014);for(var mk=0;mk<=12;mk++)B('white',-.78+mk*.13,.085,-.69,.009,.006,.045);
 }
}
function rebuildLiveRigBuffer(){if(!gl||!rendererReady||fallbackActive||!activeExperiment)return;var saved=batches,savedGroup=currentBatchGroup,savedChunk=currentBatchChunk,savedStation=currentBatchStation;batches={};currentBatchGroup=100+Math.max(0,EXP.findIndex(function(x){return x.id===activeExperiment.id;}));currentBatchChunk=1+Math.floor(activeExperiment.z/8);currentBatchStation=activeExperiment.id;try{buildLiveApparatus(activeExperiment,experimentValues,simTime,false);if(activeExperiment.isPlaced){var ang=activeExperiment.placementYaw||0,cs=Math.cos(ang),sn=Math.sin(ang),cx=activeExperiment.stationX,cz=activeExperiment.z;Object.keys(batches).forEach(function(key){var data=batches[key].data;for(var q=0;q<data.length;q+=12){var dx=data[q]-cx,dz=data[q+2]-cz,nx=data[q+3],nz=data[q+5];data[q]=cx+dx*cs+dz*sn;data[q+2]=cz-dx*sn+dz*cs;data[q+3]=nx*cs+nz*sn;data[q+5]=-nx*sn+nz*cs;}});}}catch(e){batches=saved;currentBatchGroup=savedGroup;currentBatchChunk=savedChunk;currentBatchStation=savedStation;throw e;}var made=batches;batches=saved;currentBatchGroup=savedGroup;currentBatchChunk=savedChunk;currentBatchStation=savedStation;liveGpuBatches.forEach(function(b){try{gl.deleteBuffer(b.buffer);}catch(e){}});liveGpuBatches=[];Object.keys(made).forEach(function(k){var b=made[k];if(!b.data.length)return;var buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(b.data),gl.DYNAMIC_DRAW);liveGpuBatches.push({buffer:buf,count:b.data.length/12,texture:b.texture?textures[b.texture]:null,key:k,chunk:b.chunk||0,stationId:b.stationId||activeExperiment.id,isLive:true});});liveMeshDirty=false;lastLiveMeshTime=simTime;}

function scheduleStationBuild(){if(stationBuildScheduled||worldStationsBuilt>=worldStationsTotal||!gl||fallbackActive)return;stationBuildScheduled=true;var generation=worldBuildGeneration;function step(){if(generation!==worldBuildGeneration||!opened||!gl||fallbackActive){stationBuildScheduled=false;return;}var end=Math.min(worldStationsBuilt+2,worldStationsTotal);for(var i=worldStationsBuilt;i<end;i++){var e=labStations[i];batches={};currentBatchGroup=i+1;currentBatchChunk=1+Math.floor(e.z/8);currentBatchStation=e.id;try{apparatus(e);}catch(err){batches={};toast('بارگذاری یک ایستگاه ناموفق بود.');}var made=batches;Object.keys(made).forEach(function(key){var b=made[key];if(!b.data.length)return;var buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(b.data),gl.STATIC_DRAW);gpuBatches.push({buffer:buf,count:b.data.length/12,texture:b.texture?textures[b.texture]:null,key:key,chunk:b.chunk||0,stationId:b.stationId||e.id});});worldStationsBuilt++;}batches={};currentBatchGroup=0;currentBatchChunk=0;currentBatchStation=null;if(worldStationsBuilt>=worldStationsTotal){stationBuildScheduled=false;el('avlStatusText').textContent='۴۰ ایستگاه آزمایشگاهی آماده‌اند؛ به سمت میزها حرکت کن.';return;}el('avlStatusText').textContent='آماده‌سازی تجهیزات آزمایشگاه · '+nfmt(worldStationsBuilt,0)+' از '+nfmt(worldStationsTotal,0);requestAnimationFrame(step);}requestAnimationFrame(step);}

function buildWorld(){if(gl){gpuBatches.forEach(function(b){try{gl.deleteBuffer(b.buffer);}catch(e){}});liveGpuBatches.forEach(function(b){try{gl.deleteBuffer(b.buffer);}catch(e){}});Object.keys(textures).forEach(function(k){try{gl.deleteTexture(textures[k]);}catch(e){}});}worldBuildGeneration++;stationBuildScheduled=false;textures={};gpuBatches=[];liveGpuBatches=[];batches={};currentBatchGroup=0;currentBatchStation=null;currentBatchChunk=0;
// Floor and long tiled corridor
var b=batch('floor'),co=color('floor',1),p=[[-6.2,.02,0],[6.2,.02,0],[6.2,.02,roomLength],[-6.2,.02,roomLength]];quad(b,p[0],p[1],p[2],p[3],[0,1,0],[[0,0],[12,0],[12,60],[0,60]],1);
// Ceiling and structural beams
box('ceiling',0,4.55,roomLength/2,12.4,.18,roomLength);
for(var z=2;z<roomLength;z+=5){box('metal',0,4.43,z,12.2,.18,.16);box('lamp',0,4.31,z,2.8,.035,.8);box('lamp',-3.1,4.31,z,1.6,.035,.36);box('lamp',3.1,4.31,z,1.6,.035,.36);}
// Walls and windows
box('wall',-6.15,2.25,roomLength/2,.22,4.5,roomLength);box('wall',6.15,2.25,roomLength/2,.22,4.5,roomLength);box('wall',0,2.25,roomLength,12.4,4.5,.25);box('wall',0,2.25,0,12.4,4.5,.25);
for(var z=3;z<roomLength-2;z+=5.5){[-1,1].forEach(function(s){var x=s*6.02;box('steel',x,2.55,z, .13,1.6,2.9);box('glass',x-s*.06,2.55,z,.025,1.4,2.64);box('white',x-s*.1,2.55,z-.7,.05,1.48,.045);box('white',x-s*.1,2.55,z+.7,.05,1.48,.045);box('white',x-s*.1,1.78,z,.05,.04,1.4);box('white',x-s*.1,3.32,z,.05,.04,1.4);box('steel',x-s*.13,2.55,z,.04,.05,2.65);});}
// Branded upper-wall fascia: the school name is visible throughout the corridor.
var wallSignZ=[7.2,21.8,36.4,51.0];
wallSignZ.forEach(function(sz,si){[-1,1].forEach(function(side){
 var faceX=side*5.985,boardX=side*5.965;
 box('dark',boardX,3.83,sz,.17,.82,4.35);
 box('gold',boardX-side*.092,3.83,sz,.018,.72,4.22);
 box('steel',boardX-side*.105,3.83,sz,.012,.66,4.12);
 plane('brand',[faceX,3.83,sz],[0,0,-side*3.92],[0,.60,0],[-side,0,0]);
 // slim wall wash-light above each school sign
 box('metal',side*5.82,4.28,sz,.10,.045,4.12);
 box('lamp',side*5.79,4.245,sz,.045,.018,3.72);
 // small department colour stripe under the school name
 box(si%3===0?'cyan':si%3===1?'amber':si%3===2?'green':'violet',side*5.91,3.31,sz,.035,.045,3.35);
});});
// Architectural skirting, corner trims and recessed service channels add real room scale.
[-1,1].forEach(function(side){box('dark',side*6.015,.20,roomLength/2,.055,.20,roomLength-0.5);box('steel',side*5.975,.31,roomLength/2,.026,.035,roomLength-0.5);box('gold',side*6.025,.42,roomLength/2,.018,.018,roomLength-0.5);});
// Ceiling coves and warm indirect-light bands.
[-1,1].forEach(function(side){box('dark',side*5.72,4.34,roomLength/2,.22,.07,roomLength-1);box('lamp',side*5.70,4.30,roomLength/2,.08,.025,roomLength-1);});
// Low-contrast floor expansion joints and metallic aisle edge strips.
[-1,1].forEach(function(side){box('metal',side*2.52,.038,roomLength/2,.022,.012,roomLength-1.0);});
for(var fj=6;fj<roomLength-2;fj+=6){box('dark',0,.034,fj,4.8,.009,.018);box('steel',0,.040,fj,4.5,.006,.008);}
// Lower wall utility cabinets, power outlets and safety controls.
for(var z=4;z<roomLength-2;z+=5.2){[-1,1].forEach(function(side){var x=side*5.92;box('cabinet',x,1.55,z,.22,.52,1.65);box('dark',x-side*.12,1.55,z,.025,.36,1.42);box('steel',x-side*.14,1.55,z,.018,.28,1.25);for(var q=0;q<3;q++){S('amber',x-side*.16,1.46+q*.09,z-.38,.018);S('white',x-side*.16,1.46+q*.09,z+.34,.018);}});}
// Long continuous bench tops and cabinets
[-1,1].forEach(function(s){var x=s*4.15;box('cabinet',x,.55,roomLength/2,3.8,.85,roomLength-2);box('counter',x,1.02,roomLength/2,3.95,.16,roomLength-1.5);box('metal',x,.98,roomLength/2,4.05,.06,roomLength-1.5);for(var z=3;z<roomLength-1;z+=2.6){box('wood',x,.64,z,3.45,.7,1.95);for(var dx of [-1.25,.0,1.25]){box('cabinet',x+dx,.65,z,1.05,.56,1.65);box('metal',x+dx,.7,z-.85,.32,.035,.035);box('metal',x+dx,.7,z+.85,.32,.035,.035);}box('metal',x,.16,z,3.65,.12,1.84);}});
// Specialist-zone lighting and wall labels make the two long benches read as distinct departments.
for(var zone=0;zone<4;zone++)[-1,1].forEach(function(side){var zz=7.5+zone*14.1;box('metal',side*5.88,3.98,zz,.07,.07,2.2);box(zone===0?'cyan':zone===1?'amber':zone===2?'green':'violet',side*5.82,3.88,zz,.06,.10,1.25);box('lamp',side*5.75,3.80,zz,.08,.035,.92);});
// Continuous under-bench service trunking, outlets and numbered power sockets.
[-1,1].forEach(function(side){var railX=side*2.28;box('graphite',railX,.91,roomLength/2,.095,.13,roomLength-5);box('steel',railX-side*.055,.91,roomLength/2,.018,.08,roomLength-5);for(var rz=5.5;rz<roomLength-3;rz+=5.8){box('dark',railX-side*.065,.92,rz,.035,.21,.42);box('white',railX-side*.086,.94,rz-.10,.012,.045,.08);box('white',railX-side*.086,.94,rz+.10,.012,.045,.08);S('green',railX-side*.10,.97,rz,.022);}});
// Recessed ceiling air diffusers and acoustic ceiling panels.
for(var vz=5;vz<roomLength-3;vz+=9){box('dark',0,4.43,vz,1.15,.025,.48);for(var sl=0;sl<6;sl++)box('steel',-.46+sl*.184,4.41,vz,.018,.012,.39);box('cabinet',-5.58,4.30,vz,.48,.06,1.10);box('cabinet',5.58,4.30,vz,.48,.06,1.10);}
// Cabinet drawer seams and brushed handles add scale and material detail along the continuous worktops.
[-1,1].forEach(function(side){var bx=side*4.15;for(var dz=4;dz<roomLength-2;dz+=2.6){[-1.28,0,1.28].forEach(function(dx){box('metal',bx+dx,.61,dz,.78,.012,1.52);box('steel',bx+dx,.70,dz-.38,.22,.025,.035);box('steel',bx+dx,.70,dz+.38,.22,.025,.035);});box('dark',bx-side*1.94,.97,dz,.028,.08,1.82);box('steel',bx-side*1.96,1.10,dz,.035,.035,1.80);}});
// Sink, taps, shelves and chairs at intervals
for(var z=8;z<roomLength-4;z+=13){[-1,1].forEach(function(s){var x=s*4.7;box('steel',x,1.19,z,1.1,.08,1.2);box('dark',x,1.25,z, .8,.025,.78);R('steel',[x,1.3,z],[x,1.7,z],.035);R('steel',[x,1.7,z],[x+.25*s,1.7,z],.035);for(var q=0;q<3;q++)box('wood',s*5.55,2.7+q*.38,z-1.0, .7,.08,1.8);});}
// 40 differentiated stations are grouped by discipline along two continuous specialist benches.
prepareStations();worldStationsTotal=labStations.length;worldStationsBuilt=0;
// Entry and back details
box('dark',0,2.1,.16,2.4,3.8,.22);box('wood',0,1.75,.28,1.5,3.2,.08);box('steel',.62,1.7,.36,.08,.12,.1);box('lamp',0,4.05,1.0,1.8,.08,.3);
box('dark',0,3.42,roomLength-.18,4.35,1.10,.18);box('gold',0,3.42,roomLength-.285,4.18,.98,.025);plane('brand',[0,3.42,roomLength-.31],[-3.92,0,0],[0,.82,0],[0,0,-1]);
// Walking lane guides and floor marks
for(var z=2;z<roomLength-1;z+=2.5){box('yellow',0,.045,z,.035,.012,.62);}
// Sign atlas and upload buffers
buildTextures();gpuBatches=[];Object.keys(batches).forEach(function(key){var b=batches[key];if(!b.data.length)return;var buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(b.data),gl.STATIC_DRAW);gpuBatches.push({buffer:buf,count:b.data.length/12,texture:b.texture?textures[b.texture]:null,key:key,chunk:b.chunk||0,stationId:b.stationId||null});});batches={};currentBatchGroup=0;currentBatchChunk=0;currentBatchStation=null;if(activeExperiment)rebuildLiveRigBuffer();scheduleStationBuild();
}

function shader(type,src){var sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh)||'shader compile error');return sh;}
function initGL(){var mobileDevice=(window.innerWidth||900)<760,qp=qualityProfile();var opts={alpha:false,antialias:!!qp.antialias&&!mobileDevice,depth:true,stencil:false,powerPreference:mobileDevice?'low-power':'high-performance',preserveDrawingBuffer:false};glValidated=false;gl=canvas.getContext('webgl',opts)||canvas.getContext('experimental-webgl',opts);if(!gl){initFallback();return;}
var vs='attribute vec3 aPosition;attribute vec3 aNormal;attribute vec4 aColor;attribute vec2 aUv;uniform mat4 uVP;varying vec3 vNormal;varying vec3 vWorldPosition;varying vec4 vColor;varying vec2 vUv;void main(){vNormal=aNormal;vWorldPosition=aPosition;vColor=aColor;vUv=aUv;gl_Position=uVP*vec4(aPosition,1.0);}';
var fs='precision mediump float;uniform vec3 uEye;uniform vec3 uLight;uniform vec3 uFogColor;uniform float uFogFar;uniform float uTime;uniform float uExposure;uniform float uMicroDetail;uniform float uLightingTier;uniform sampler2D uTexture;uniform float uUseTexture;varying vec3 vNormal;varying vec3 vWorldPosition;varying vec4 vColor;varying vec2 vUv;const float PI=3.14159265359;float hash31(vec3 p){p=fract(p*0.1031);p+=dot(p,p.yzx+3.33);return fract(sin(dot(p,vec3(1.13,2.17,1.53)))*43.758);}float noise3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);float n000=hash31(i),n100=hash31(i+vec3(1.0,0.0,0.0)),n010=hash31(i+vec3(0.0,1.0,0.0)),n110=hash31(i+vec3(1.0,1.0,0.0)),n001=hash31(i+vec3(0.0,0.0,1.0)),n101=hash31(i+vec3(1.0,0.0,1.0)),n011=hash31(i+vec3(0.0,1.0,1.0)),n111=hash31(i+vec3(1.0,1.0,1.0));float nx00=mix(n000,n100,f.x),nx10=mix(n010,n110,f.x),nx01=mix(n001,n101,f.x),nx11=mix(n011,n111,f.x);return mix(mix(nx00,nx10,f.y),mix(nx01,nx11,f.y),f.z);}vec3 fresnelSchlick(float c,vec3 f0){return f0+(1.0-f0)*pow(1.0-clamp(c,0.0,1.0),5.0);}float distributionGGX(vec3 N,vec3 H,float rough){float a=rough*rough,a2=a*a,nh=max(dot(N,H),0.0),d=nh*nh*(a2-1.0)+1.0;return a2/max(PI*d*d,0.0001);}float geometrySchlick(float nv,float rough){float r=rough+1.0,k=(r*r)/8.0;return nv/(nv*(1.0-k)+k+0.0001);}vec3 directLight(vec3 albedo,vec3 N,vec3 V,vec3 L,vec3 radiance,float metal,float rough,vec3 f0){float nl=max(dot(N,L),0.0),nv=max(dot(N,V),0.0001);if(nl<=0.0)return vec3(0.0);vec3 H=normalize(V+L);float D=distributionGGX(N,H,rough),G=geometrySchlick(nv,rough)*geometrySchlick(nl,rough);vec3 F=fresnelSchlick(max(dot(H,V),0.0),f0);vec3 spec=(D*G*F)/max(4.0*nv*nl,0.001);vec3 kd=(1.0-F)*(1.0-metal);return (kd*albedo/PI+spec)*radiance*nl;}vec3 toneMap(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);}void main(){vec4 base=vColor;if(uUseTexture>0.5)base*=texture2D(uTexture,vUv);vec3 albedo=pow(max(base.rgb,vec3(0.0)),vec3(2.2));float nFine=.5,nBroad=.5,nX=0.0,nZ=0.0;if(uMicroDetail>.5){nFine=noise3(vWorldPosition*vec3(22.0,82.0,22.0));nBroad=noise3(vWorldPosition*vec3(2.4,7.0,2.4));nX=noise3((vWorldPosition+vec3(0.04,0.0,0.0))*7.0)-noise3(vWorldPosition*7.0);nZ=noise3((vWorldPosition+vec3(0.0,0.0,0.04))*7.0)-noise3(vWorldPosition*7.0);}albedo*=0.982+(nFine-0.5)*0.035*uMicroDetail+(nBroad-0.5)*0.025*uMicroDetail;vec3 N=normalize(vNormal);N=normalize(N+vec3(nX,0.0,nZ)*0.09*uMicroDetail);vec3 V=normalize(uEye-vWorldPosition);vec3 L1=normalize(uLight),L2=normalize(vec3(.58,.42,-.52)),L3=normalize(vec3(-.25,.20,-.94));float maxC=max(max(albedo.r,albedo.g),albedo.b),minC=min(min(albedo.r,albedo.g),albedo.b),sat=(maxC-minC)/max(maxC,0.001),lum=dot(albedo,vec3(.2126,.7152,.0722));float metal=clamp((.24-sat)*1.15,0.0,.22)*smoothstep(.16,.55,lum);float rough=clamp(.88-metal*.42-smoothstep(.72,.98,lum)*.08,.27,.96);vec3 f0=mix(vec3(.04),albedo,metal);vec3 sky=mix(vec3(.23,.27,.32),vec3(.50,.63,.72),clamp(N.y*.5+.5,0.0,1.0));vec3 ambient=albedo*sky*(.42+.18*max(N.y,0.0))*(1.0-metal*.55);vec3 Lo=directLight(albedo,N,V,L1,vec3(1.00,.96,.89)*1.18,metal,rough,f0);if(uLightingTier>.30){Lo+=directLight(albedo,N,V,L2,vec3(.43,.58,.72)*.48,metal,rough,f0);}if(uLightingTier>.68){Lo+=directLight(albedo,N,V,L3,vec3(.78,.84,1.0)*.24,metal,rough,f0);float cell=floor(vWorldPosition.z/5.0);float side=vWorldPosition.x<0.0?-3.05:3.05;vec3 lampPos=vec3(side,4.16,cell*5.0+2.5);vec3 toLamp=lampPos-vWorldPosition;float lampDist=length(toLamp);vec3 lampDir=toLamp/max(lampDist,.001);float att=1.0/(1.0+.11*lampDist+.045*lampDist*lampDist);Lo+=directLight(albedo,N,V,lampDir,vec3(1.0,.82,.62)*(2.2*att),metal,rough,f0);}float contactAO=mix(1.0,mix(.78,1.0,smoothstep(.08,.72,vWorldPosition.y)),step(.5,N.y));if(vWorldPosition.y<.06)contactAO=1.0;float edgeF=pow(1.0-max(dot(N,V),0.0),3.0);vec3 reflected=reflect(-V,N);vec3 env=mix(vec3(.18,.22,.28),vec3(.47,.60,.70),clamp(reflected.y*.5+.5,0.0,1.0));vec3 envSpec=env*fresnelSchlick(max(dot(N,V),0.0),f0)*(.12+(1.0-rough)*.16);float warmLamp=step(.93,albedo.r)*step(.75,albedo.g)*(1.0-step(.82,albedo.b));float ledMask=smoothstep(.18,.48,sat)*smoothstep(.32,.68,lum);vec3 emissive=vec3(1.0,.72,.43)*warmLamp*.48+albedo*ledMask*.055;float pulse=.985+.015*sin(uTime*2.2+vWorldPosition.x*1.7);vec3 lit=(ambient+Lo+envSpec+emissive*pulse)*(contactAO*(1.0+edgeF*.10))*uExposure;float dist=length(uEye-vWorldPosition);float fog=smoothstep(uFogFar*.55,uFogFar,dist);vec3 col=mix(lit,uFogColor,fog);col=toneMap(col);col=pow(max(col,vec3(0.0)),vec3(1.0/2.2));gl_FragColor=vec4(col,base.a);}';
program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program)||'shader link error');gl.useProgram(program);
attribs={position:gl.getAttribLocation(program,'aPosition'),normal:gl.getAttribLocation(program,'aNormal'),color:gl.getAttribLocation(program,'aColor'),uv:gl.getAttribLocation(program,'aUv')};[attribs.position,attribs.normal,attribs.color,attribs.uv].forEach(function(a){gl.enableVertexAttribArray(a);});
canvas.addEventListener('webglcontextlost',function(e){e.preventDefault();stopLoop();rendererReady=false;toast('ارتباط گرافیکی مرورگر قطع شد؛ پنجره را دوباره باز کن.');});program.uVP=gl.getUniformLocation(program,'uVP');program.uEye=gl.getUniformLocation(program,'uEye');program.uLight=gl.getUniformLocation(program,'uLight');program.uFogColor=gl.getUniformLocation(program,'uFogColor');program.uFogFar=gl.getUniformLocation(program,'uFogFar');program.uTime=gl.getUniformLocation(program,'uTime');program.uExposure=gl.getUniformLocation(program,'uExposure');program.uMicroDetail=gl.getUniformLocation(program,'uMicroDetail');program.uLightingTier=gl.getUniformLocation(program,'uLightingTier');program.uTexture=gl.getUniformLocation(program,'uTexture');program.uUseTexture=gl.getUniformLocation(program,'uUseTexture');gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.clearColor(.70,.76,.78,1);buildWorld();rendererReady=true;fallbackActive=false;if(fallbackCanvas)fallbackCanvas.style.display='none';canvas.style.opacity='1';resize();}
function matMul(a,b){var o=new Float32Array(16);for(var c=0;c<4;c++)for(var r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;}
function perspective(fov,aspect,n,f){var t=1/Math.tan(fov/2),o=new Float32Array(16);o[0]=t/aspect;o[5]=t;o[10]=(f+n)/(n-f);o[11]=-1;o[14]=2*f*n/(n-f);return o;}
function lookAt(eye,center){var zx=eye[0]-center[0],zy=eye[1]-center[1],zz=eye[2]-center[2],zl=Math.hypot(zx,zy,zz)||1;zx/=zl;zy/=zl;zz/=zl;var xx=zy*0-zz*1,xy=zz*0-zx*0,xz=zx*1-zy*0,xl=Math.hypot(xx,xy,xz)||1;xx/=xl;xy/=xl;xz/=xl;var yx=xy*zz-xz*zy,yy=xz*zx-xx*zz,yz=xx*zy-xy*zx;var o=new Float32Array(16);o[0]=xx;o[1]=yx;o[2]=zx;o[3]=0;o[4]=xy;o[5]=yy;o[6]=zy;o[7]=0;o[8]=xz;o[9]=yz;o[10]=zz;o[11]=0;o[12]=-(xx*eye[0]+xy*eye[1]+xz*eye[2]);o[13]=-(yx*eye[0]+yy*eye[1]+yz*eye[2]);o[14]=-(zx*eye[0]+zy*eye[1]+zz*eye[2]);o[15]=1;return o;}
function resize(){if(!canvas)return;var rect=canvas.getBoundingClientRect(),mobile=rect.width<760,qp=qualityProfile(),dpr=Math.min(window.devicePixelRatio||1,mobile?qp.mobileDpr:qp.desktopDpr),w=Math.max(2,Math.floor(rect.width*dpr)),h=Math.max(2,Math.floor(rect.height*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}if(fallbackCanvas&&(fallbackCanvas.width!==w||fallbackCanvas.height!==h)){fallbackCanvas.width=w;fallbackCanvas.height=h;}if(gl)gl.viewport(0,0,w,h);if(fallbackCtx)fallbackCtx.setTransform(dpr,0,0,dpr,0,0);}
function activateFallback(reason){if(!fallbackCanvas){fallbackCanvas=document.createElement('canvas');fallbackCanvas.id='avlFpsFallbackCanvas';fallbackCanvas.setAttribute('aria-hidden','true');fallbackCanvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:1';el('avlFpsWorld').appendChild(fallbackCanvas);}if(!fallbackCtx)fallbackCtx=fallbackCanvas.getContext('2d',{alpha:false});if(!fallbackCtx){el('avlStatusText').textContent='مرورگر امکان نمایش محیط آزمایشگاه را فراهم نکرد.';throw new Error('نمایش گرافیکی در این مرورگر در دسترس نیست.');}fallbackActive=true;fallbackCanvas.style.display='block';if(canvas)canvas.style.opacity='0';gl=null;program=null;gpuBatches=[];rendererReady=true;resize();drawFallback();if(reason)el('avlStatusText').textContent=reason;toast('حالت سازگار آزمایشگاه فعال شد.');}function initFallback(){activateFallback('نمای سازگار فعال است؛ می‌توانی در آزمایشگاه حرکت کنی.');}
var FALLBACK_NEAR=.055;
function cameraPoint3(p){var yaw=player.yaw,pitch=player.pitch,cp=Math.cos(pitch),f=[Math.sin(yaw)*cp,Math.sin(pitch),Math.cos(yaw)*cp],right=[Math.cos(yaw),0,-Math.sin(yaw)],up=[-Math.sin(yaw)*Math.sin(pitch),Math.cos(pitch),-Math.cos(yaw)*Math.sin(pitch)],rx=p[0]-(player.x+Math.cos(yaw)*(player.sway||0)),ry=p[1]-(player.y+player.bob),rz=p[2]-(player.z-Math.sin(yaw)*(player.sway||0));return{x:rx*right[0]+ry*right[1]+rz*right[2],y:rx*up[0]+ry*up[1]+rz*up[2],z:rx*f[0]+ry*f[1]+rz*f[2]};}
function labFov(width,height){var ratio=width/Math.max(1,height);return ratio<.48?91:ratio<.78?84:72;}
function projectCamera3(q,W,H){var foc=H/(2*Math.tan(deg(labFov(W,H))/2)),z=Math.max(FALLBACK_NEAR,q.z);return{x:W/2+q.x*foc/z,y:H/2-q.y*foc/z,z:q.z};}
function project3(p,W,H){var q=cameraPoint3(p);if(!isFinite(q.z)||q.z<FALLBACK_NEAR)return null;return projectCamera3(q,W,H);}
function clipPolygonNear3(poly){if(!poly.length)return[];var out=[],prev=poly[poly.length-1],prevIn=prev.z>=FALLBACK_NEAR;for(var i=0;i<poly.length;i++){var cur=poly[i],curIn=cur.z>=FALLBACK_NEAR;if(curIn!==prevIn){var t=(FALLBACK_NEAR-prev.z)/(cur.z-prev.z);out.push({x:prev.x+(cur.x-prev.x)*t,y:prev.y+(cur.y-prev.y)*t,z:FALLBACK_NEAR+.0001});}if(curIn)out.push(cur);prev=cur;prevIn=curIn;}return out;}
function drawFallback(){if(!fallbackCtx||!fallbackCanvas)return;var ctx=fallbackCtx,rect=fallbackCanvas.getBoundingClientRect(),W=rect.width,H=rect.height,dpr=Math.min(window.devicePixelRatio||1,W<760?qualityProfile().mobileDpr:qualityProfile().desktopDpr);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);var sky=ctx.createLinearGradient(0,0,0,H*.65);sky.addColorStop(0,'#a9c5d0');sky.addColorStop(.62,'#d7d9d4');sky.addColorStop(1,'#9b9e9a');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
function poly3(pts,fill,stroke){var clipped=clipPolygonNear3(pts.map(cameraPoint3));if(clipped.length<3)return;var pp=clipped.map(function(q){return projectCamera3(q,W,H);});ctx.beginPath();ctx.moveTo(pp[0].x,pp[0].y);for(var i=1;i<pp.length;i++)ctx.lineTo(pp[i].x,pp[i].y);ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}}
function line3(a,b,stroke,width){var p=cameraPoint3(a),q=cameraPoint3(b),pi=p.z>=FALLBACK_NEAR,qi=q.z>=FALLBACK_NEAR;if(!pi&&!qi)return;if(pi!==qi){var t=(FALLBACK_NEAR-p.z)/(q.z-p.z),hit={x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t,z:FALLBACK_NEAR+.0001};if(!pi)p=hit;else q=hit;}var pp=projectCamera3(p,W,H),qq=projectCamera3(q,W,H);ctx.beginPath();ctx.moveTo(pp.x,pp.y);ctx.lineTo(qq.x,qq.y);ctx.strokeStyle=stroke;ctx.lineWidth=width||1;ctx.stroke();}
function box3(x,y,z,sx,sy,sz,fill,yaw){var a=[x-sx/2,y-sy/2,z-sz/2],b=[x+sx/2,y+sy/2,z+sz/2],faces=[[[a[0],a[1],a[2]],[b[0],a[1],a[2]],[b[0],b[1],a[2]],[a[0],b[1],a[2]]],[[b[0],a[1],b[2]],[a[0],a[1],b[2]],[a[0],b[1],b[2]],[b[0],b[1],b[2]]],[[a[0],b[1],b[2]],[b[0],b[1],b[2]],[b[0],b[1],a[2]],[a[0],b[1],a[2]]],[[a[0],a[1],a[2]],[a[0],a[1],b[2]],[b[0],a[1],b[2]],[b[0],a[1],a[2]]]];if(yaw){var cs=Math.cos(yaw),sn=Math.sin(yaw);faces=faces.map(function(face){return face.map(function(p){var dx=p[0]-x,dz=p[2]-z;return[x+dx*cs+dz*sn,p[1],z-dx*sn+dz*cs];});});}var order=faces.map(function(f){return{f:f,z:f.reduce(function(sum,p){return sum+cameraPoint3(p).z;},0)/4};}).sort(function(p,q){return q.z-p.z;});order.forEach(function(o,i){poly3(o.f,i===2?shade(fill,.8):i===3?shade(fill,.88):i===1?shade(fill,1.14):fill,'rgba(24,36,45,.28)');});}
function shade(hex,k){if(typeof hex!=='string'||hex.charAt(0)!=='#')return hex;var raw=hex.slice(1);if(raw.length===3)raw=raw.split('').map(function(c){return c+c;}).join('');var n=parseInt(raw,16);if(!isFinite(n))return hex;var r=Math.min(255,((n>>16)&255)*k),g=Math.min(255,((n>>8)&255)*k),b=Math.min(255,(n&255)*k);return 'rgb('+Math.round(r)+','+Math.round(g)+','+Math.round(b)+')';}
function sphere3(x,y,z,r,fill){var cp=cameraPoint3([x,y,z]);if(cp.z+r<FALLBACK_NEAR)return;var safeZ=Math.max(FALLBACK_NEAR,cp.z),p=projectCamera3({x:cp.x,y:cp.y,z:safeZ},W,H);if(!isFinite(p.x)||!isFinite(p.y))return;var focal=H/(2*Math.tan(deg(labFov(W,H))/2)),rad=clamp(focal*r/Math.max(FALLBACK_NEAR,cp.z-r*.72),2,Math.max(W,H)*.68);if(!isFinite(rad))return;if(!isFinite(rad)||!isFinite(p.x)||!isFinite(p.y))return;var gr=ctx.createRadialGradient(p.x-rad*.35,p.y-rad*.45,1,p.x,p.y,rad);gr.addColorStop(0,'#ffffff');gr.addColorStop(.22,fill);gr.addColorStop(1,shade(fill,.45));ctx.beginPath();ctx.arc(p.x,p.y,rad,0,Math.PI*2);ctx.fillStyle=gr;ctx.fill();ctx.strokeStyle='rgba(20,30,40,.35)';ctx.stroke();}
function cyl3(a,b,r,fill,highlight){var p=cameraPoint3(a),q=cameraPoint3(b);if(p.z<FALLBACK_NEAR&&q.z<FALLBACK_NEAR)return;var pp=project3(a,W,H),qq=project3(b,W,H);if(!pp||!qq)return;var width=clamp((H/(p.z+q.z+1))*r*1.35,1.2,46);ctx.lineCap='round';ctx.strokeStyle='rgba(13,25,32,.26)';ctx.lineWidth=width+2;ctx.beginPath();ctx.moveTo(pp.x+1,pp.y+2);ctx.lineTo(qq.x+1,qq.y+2);ctx.stroke();var g=ctx.createLinearGradient(pp.x-width,pp.y,qq.x+width,qq.y);g.addColorStop(0,shade(fill,.58));g.addColorStop(.35,fill);g.addColorStop(.70,shade(fill,1.18));g.addColorStop(1,shade(fill,.66));ctx.strokeStyle=g;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(pp.x,pp.y);ctx.lineTo(qq.x,qq.y);ctx.stroke();if(highlight){ctx.strokeStyle=highlight;ctx.lineWidth=Math.max(1,width*.18);ctx.beginPath();ctx.moveTo(pp.x-width*.15,pp.y-width*.13);ctx.lineTo(qq.x-width*.15,qq.y-width*.13);ctx.stroke();}}
function curve3(points,col,width){for(var i=1;i<points.length;i++)line3(points[i-1],points[i],col,width||2);}
function ring3(x,y,z,r,col,segments){var pts=[],n=segments||36;for(var i=0;i<=n;i++){var a=i/n*Math.PI*2;pts.push([x+Math.cos(a)*r,y,z+Math.sin(a)*r]);}curve3(pts,col,2);}
function roundedScreen3(pos,title,value){var p=project3(pos,W,H);if(!p||p.z<0||p.z>10)return;var w=clamp(400/(p.z+1),52,138),h=w*.43;ctx.save();ctx.translate(p.x,p.y);ctx.fillStyle='rgba(9,20,28,.94)';ctx.strokeStyle='rgba(128,207,218,.8)';ctx.lineWidth=1.2;ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,Math.max(4,w*.06));ctx.fill();ctx.stroke();ctx.fillStyle='#9ce7dc';ctx.font='bold '+Math.max(6,w*.095)+'px Vazirmatn,AtrakOfflineArabic,Tahoma';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(title||'ATRAK').slice(0,20),0,-h*.19);ctx.fillStyle='#fff';ctx.font='bold '+Math.max(7,w*.15)+'px Vazirmatn,AtrakOfflineArabic,Tahoma';ctx.fillText(String(value||'READY').slice(0,15),0,h*.18);ctx.restore();}
function drawLiveFallback(e,W,H){
 var x=e.stationX||e.side*3.35,z=e.z,v=experimentValues||{},tm=simTime,model=e.model;
 function livePoint(dx,dy,dz){var a=e.isPlaced?(e.placementYaw||0):0,c=Math.cos(a),sn=Math.sin(a);return[x+dx*c+dz*sn,1.17+dy,z-dx*sn+dz*c];}
 function drawLogoPlaque(pos,w){if(!logoImageReady)return;var p=project3(pos,W,H);if(!p||p.z<0||p.z>22)return;var ww=clamp(w/(p.z+1),12,48),hh=ww*.92;ctx.save();ctx.fillStyle='#f8f8f5';ctx.strokeStyle='#d5b674';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(p.x-ww/2,p.y-hh/2,ww,hh,Math.max(2,ww*.08));ctx.fill();ctx.stroke();drawOfficialLogo(ctx,p.x-ww*.45,p.y-hh*.45,ww*.90,hh*.90);ctx.restore();}
 if(e.isPlaced)drawLogoPlaque(livePoint(-.82,.70,-.70),92);
 function B(dx,dy,dz,sx,sy,sz,col,rot){var p=livePoint(dx,dy,dz);box3(p[0],p[1],p[2],sx,sy,sz,col,e.isPlaced?(e.placementYaw||0):0);}
 function L(a,b,col,w){line3(livePoint(a[0],a[1],a[2]),livePoint(b[0],b[1],b[2]),col,w||3);}
 function T(a,b,r,col){cyl3(livePoint(a[0],a[1],a[2]),livePoint(b[0],b[1],b[2]),r,col,'rgba(255,255,255,.55)');}
 function S(dx,dy,dz,r,col){var p=livePoint(dx,dy,dz);sphere3(p[0],p[1],p[2],r,col);}
 function curveApp(points,col,w){curve3(points.map(function(p){return livePoint(p[0],p[1],p[2]);}),col,w||3);}
 function ring(dx,dy,dz,r,col){var p=livePoint(dx,dy,dz);ring3(p[0],p[1],p[2],r,col,32);}
 function gauge(dx,dy,dz,value,max,col){
   B(dx,dy,dz,.24,.24,.08,'#263944');
   S(dx,dy,dz+.055,.087,'#d9e3e3');
   var arc=[];for(var gi=0;gi<=18;gi++){var ga=-.95+gi/18*1.9;arc.push([dx+Math.sin(ga)*.065,dy+Math.cos(ga)*.065,dz+.11]);}
   curveApp(arc,'#657c86',1.5);
   var an=-.95+clamp(value/(max||1),0,1)*1.9;
   T([dx,dy,dz+.12],[dx+Math.sin(an)*.064,dy+Math.cos(an)*.064,dz+.12],.009,col||'#d97868');
   S(dx,dy,dz+.125,.014,'#ffffff');
 }
 // Discipline-specific base plates and mounting rails, visible in the first-person view.
 var family=['track','ramp','tower','trajectory','block','friction','spring','pendulum','oscillator','energy','momentum','cart','collision','spinner','centripetal','lever','torque','dynamometer','work'].indexOf(model)>=0?'mechanical':['piston','pressure','watercolumn','tank','buoyancy','pipe','bernoulli','continuity'].indexOf(model)>=0?'fluid':['calorimeter','heat','thermalrod','thermal','gas'].indexOf(model)>=0?'thermal':['circuit','series','parallel','bulb','charges','coulomb','capacitor','magnet','lorentz'].indexOf(model)>=0?'electrical':['wave','speaker','doppler','sound'].indexOf(model)>=0?'acoustic':['prism','lens','mirror','slit','diffraction','spectrum','photon'].indexOf(model)>=0?'optics':'astronomy';
 var baseCol=family==='mechanical'?'#354650':family==='fluid'?'#396f82':family==='thermal'?'#9c8b73':family==='electrical'?'#275f52':family==='acoustic'?'#795f4c':family==='optics'?'#303a48':'#55486b';
 B(0,-.02,0,2.26,.10,1.66,baseCol);B(0,.045,0,2.15,.035,1.57,family==='optics'?'#404a57':'#9aa9ad');
 // Discipline-specific fixtures make worktops visually distinct.
 if(family==='mechanical'){B(0,.071,-.63,1.92,.025,.10,'#c7d0cf');for(var mi=0;mi<19;mi++)B(-.88+mi*.098,.086,-.63,mi%5===0?.018:.009,.008,mi%5===0?.16:.085,'#43545d');B(0,.073,.64,1.86,.02,.055,'#d7ad62');}
 else if(family==='fluid'){B(0,.073,0,1.95,.018,1.32,'#47798a');B(-.68,.105,0,.32,.045,1.22,'#253f4c');B(.68,.105,0,.32,.045,1.22,'#253f4c');for(var fi=0;fi<5;fi++)B(-.52+fi*.26,.13,-.30,.12,.08,.12,'#8dc0c7');}
 else if(family==='thermal'){B(0,.074,0,1.86,.028,1.30,'#62584d');for(var ti=0;ti<4;ti++)B(-.58+ti*.39,.095,0,.31,.025,1.12,ti%2?'#b98a5e':'#d0b38a');B(0,.12,.55,.72,.07,.18,'#8b4d3e');}
 else if(family==='electrical'){B(0,.078,0,1.92,.025,1.36,'#1d5149');for(var ei=0;ei<7;ei++)for(var ej=0;ej<4;ej++)S(-.75+ei*.25,.105,-.48+ej*.32,.017,(ei+ej)%2?'#d7b45b':'#b8c8c8');B(0,.105,.62,1.72,.06,.12,'#d0b16a');}
 else if(family==='optics'){B(0,.078,0,1.98,.025,1.34,'#222d38');B(0,.11,-.02,1.82,.035,.15,'#87949d');for(var oi=0;oi<9;oi++)B(-.78+oi*.195,.135,-.02,.022,.035,.34,'#c5cdd1');}
 else if(family==='acoustic'){B(0,.078,0,1.98,.025,1.38,'#493b35');for(var ai=0;ai<6;ai++)B(-.78+ai*.31,.105,0,.16,.03,1.18,ai%2?'#735c51':'#8c7160');}
 else{B(0,.078,0,1.92,.025,1.32,'#403955');ring(0,.11,0,.56,'#83a9c5',48);B(0,.11,-.62,.92,.07,.12,'#aa8b5a');}
 [-.92,.92].forEach(function(dx){[-.62,.62].forEach(function(dz){S(dx,.09,dz,.035,'#d9e0df');S(dx,.055,dz,.048,'#26343a');});});
 if(family==='mechanical'||family==='optics'){for(var mk=0;mk<=12;mk++){var mx=-.78+mk*.13;T([mx,.091,-.68],[mx,.091,-.68+(mk%3===0?.13:.055)],.006,mk%3===0?'#34464d':'#7b8b8c');}}
 if(family==='electrical'){for(var gx=0;gx<9;gx++)for(var gz=0;gz<5;gz++)S(-.58+gx*.145,.088,-.42+gz*.20,.008,'#d1d9d4');}
 var res=compute(e.id,v),read=res&&res[0]?nfmt(res[0].value,3):'—';
 if(['pressure','gas','ohm','series','parallel','bulb','capacitor','orbit','density'].indexOf(model)>=0){var rp=livePoint(-e.side*.78,.51,.46);roundedScreen3(rp,e.title,read);}
 switch(model){
 case'track':case'ramp':case'block':case'friction':case'cart':case'collision':
   B(0,.16,-.02,1.72,.12,.72,'#596b75');B(0,.23,-.02,1.61,.035,.64,'#b7c2c5');for(var i=0;i<10;i++)B(-.68+i*.15,.255,.34,.018,.016,.1,'#e8e9df');
   if(model==='ramp'){var accel=((v.v||14)-(v.u||2))/(v.t||4),slope=clamp(.17+accel*.006,.12,.34),phase=(tm%3.4),travel=clamp(.08+Math.max(0,accel)*phase*phase*.055,0,1.1),p=-.48+travel;B(0,.44,0,1.45,.12,.68,'#957458');B(0,.51,0,1.35,.035,.61,'#c5b39a');T([-.72,.30,-.30],[-.72,.60,-.30],.035,'#c7d0d2');T([.72,.30,-.30],[.72,.60,-.30],.035,'#c7d0d2');for(var rt=0;rt<9;rt++)B(-.60+rt*.15,.54,-.27,.012,.018,.12,'#e7e6dc');B(p,.66,0,.32,.28,.34,'#d5a14f');S(p-.10,.82,.07,.07,'#fff0c8');T([p-.10,.52,.19],[p+.10,.52,.19],.028,'#353f44');}
   else if(model==='collision'){var u=(tm%3.2)/3.2,sep=u<.5?.55-u*1.8:-.35+(u-.5)*1.8,m1=v.m1||2,m2=v.m2||3,rad1=clamp(.095+Math.cbrt(m1)*.025,.10,.17),rad2=clamp(.095+Math.cbrt(m2)*.025,.10,.17);B(-sep,.43,0,.34,.23,.34,'#4e9fbd');B(sep,.43,0,.34,.23,.34,'#bd6f66');S(-sep,.31,.19,rad1,'#263944');S(sep,.31,.19,rad2,'#263944');T([-.78,.29,.36],[-.78,.29,-.36],.025,'#a8b6b9');T([.78,.29,.36],[.78,.29,-.36],.025,'#a8b6b9');}
   else {var vel=clamp((model==='block'?(v.a||2.5)*.8:(v.v||((v.s||24)/(v.t||6)))/24),.12,.9),p=Math.sin(tm*(.5+vel))*.55,blockSize=.46;if(model==='friction'){var mu=v.u||.32,mass=v.m||5,gf=v.g||9.81,tt=tm%4.5,initial=1.1,travel=Math.max(0,initial*tt-.5*mu*gf*.035*tt*tt);p=clamp(-.52+travel*.35,-.52,.60);blockSize=clamp(.34+Math.cbrt(mass)*.04,.36,.55);}else if(model==='block'){var aa=v.a||2.5,mm=v.m||4,tt=tm%2.1;p=clamp(-.52+.5*aa*tt*tt*.11,-.52,.54);blockSize=clamp(.31+Math.cbrt(mm)*.055,.34,.60);}else if(model==='cart'){var mass=v.m||2,sp=v.v||8,tt=tm%3.8;p=-.64+(tt*sp*.10)%1.25;blockSize=clamp(.36+Math.cbrt(mass)*.045,.39,.57);}B(p,.46,0,blockSize,.27,blockSize*.92,model==='friction'?'#986f4f':'#4e8eaf');for(var q=0;q<4;q++){var wx=p-blockSize*.35+q*blockSize*.23;T([wx,.29,.22],[wx,.29,.30],.035,'#303a3f');}S(p+.16,.61,-.02,.065,'#dba54e');if(model==='block'){var force=(v.m||4)*(v.a||2.5),arrow=clamp(force/28,.08,.56);T([p,.82,0],[p+arrow,.82,0],.024,'#d65d58');S(p+arrow,.82,0,.035,'#ef8b79');}if(model==='friction'){T([p-.30,.58,.02],[p+.30,.58,.02],.012,'#d9c6a9');}}
   break;
 case'tower':case'trajectory':
   T([-.60,.08,-.14],[-.60,1.50,-.14],.045,'#75878f');T([.60,.08,-.14],[.60,1.50,-.14],.045,'#75878f');T([-.60,1.50,-.14],[.60,1.50,-.14],.05,'#c5ced0');
   for(var q=0;q<10;q++)B(-.58+q*.13,.15,-.23,.014,.025,.10,'#e6e5dc');
   if(model==='tower'){var phase=(tm%2.8)/2.8,fall=clamp(1-(v.g||9.81)*phase*phase*1.4/(v.h||12),.08,1),yy=.15+fall*1.12;S(.04,yy,.12,.12,'#d9a24b');T([.04,yy+.15,.12],[.04,1.45,.12],.01,'#ca6461');S(.04,yy,.12,.055,'#fff2cd');}
   else{var a=deg(v.a||42),speed=v.v||18,g=v.g||9.81,duration=clamp(2*speed*Math.sin(a)/g,.2,4),phase=(tm%duration)/duration,px=-.58+1.16*phase,py=.20+Math.max(0,4*phase*(1-phase))*.82;B(-.72,.30,.10,.17,.36,.32,'#384b55');S(px,py,.1,.09,'#e7aa55');var path=[];for(var q=0;q<=16;q++){var u=q/16;path.push([-.58+1.16*u,.20+4*u*(1-u)*.82,.1]);}curveApp(path,'rgba(84,186,215,.85)',2);}
   break;
 case'spring':case'oscillator':case'pendulum':
   T([-.64,.08,-.1],[-.64,1.45,-.1],.052,'#7d8b91');T([.64,.08,-.1],[.64,1.45,-.1],.052,'#7d8b91');T([-.64,1.45,-.1],[.64,1.45,-.1],.06,'#d0d5d3');
   if(model==='pendulum'){var L=clamp(v.l||1,.15,2.5),g0=v.g||9.81,theta=.43*Math.sin(tm*Math.sqrt(g0/L)),arm=clamp(.36+L*.30,.40,1.06),px=Math.sin(theta)*arm,py=1.43-Math.cos(theta)*arm;B(0,.20,.10,1.32,.08,.40,'#6b7880');T([-.58,1.43,-.1],[-.58,1.48,-.1],.035,'#d3dadd');T([.58,1.43,-.1],[.58,1.48,-.1],.035,'#d3dadd');T([0,1.43,-.1],[px,py,-.1],.022,'#c5d0d2');S(px,py,-.1,.15,'#d8a34f');S(px-.04,py+.045,-.20,.043,'#fff2c9');S(px+.045,py-.035,-.02,.025,'#805c35');ring(0,1.43,-.1,.075,'#4facc1');var arc=[];for(var ai=0;ai<=20;ai++){var at=-.78+ai*.078;arc.push([Math.sin(at)*.31,1.43-Math.cos(at)*.31,-.11]);}curveApp(arc,'rgba(87,190,204,.9)',2);for(var ti=0;ti<=10;ti++){var at=-.78+ti*.156;T([Math.sin(at)*.28,1.43-Math.cos(at)*.28,-.11],[Math.sin(at)*.34,1.43-Math.cos(at)*.34,-.11],.009,'#6dbdc5');}for(var ri=0;ri<12;ri++)T([-.52+ri*.095,1.24,-.26],[-.52+ri*.095,1.31,-.26],.009,ri%3===0?'#e1b45e':'#d0d7d6');}
   else{var amp=model==='spring'?clamp((v.x||.08)*2,.05,.42):.25,mass0=model==='spring'?(v.m||1):(v.m||.6),stiff=v.k||35,omega=Math.sqrt(Math.max(.1,stiff/mass0)),pulse=Math.sin(tm*omega)*amp,top=1.27,bottom=.48+pulse;var coil=[];for(var q=0;q<=68;q++){var f=q/68,ang=f*14*Math.PI;coil.push([-.02+Math.cos(ang)*.17,top+(bottom-top)*f,-.1+Math.sin(ang)*.17]);}curveApp(coil,'#55b6c4',4);T([-.28,bottom-.10,-.1],[.28,bottom-.10,-.1],.022,'#3b454b');B(0,bottom-.03,-.1,.60,.27,.48,'#d4a14d');B(0,bottom-.19,-.1,.66,.04,.52,'#38464e');S(0,bottom+.14,-.1,.055,'#f3d9a0');}
   break;
 case'energy':
   B(-.43,.22,0,.52,.40,.70,'#987456');B(.40,.48,0,.54,.92,.70,'#a5825d');B(.40,.96,0,.50,.04,.62,'#57a37e');var h0=clamp(v.h||4,.1,15),massE=v.m||3,ballR=clamp(.085+Math.cbrt(massE)*.025,.10,.18),heightY=.22+(.22+h0/15*.70);S(-.32,heightY,0,ballR,'#d9a34c');S(-.35,heightY+.035,-.06,ballR*.28,'#fff0c8');T([-.32,.18,.22],[-.32,heightY,.22],.012,'#d7e2e1');B(-.32,.16,0,.62,.045,.58,'#6b7b82');break;
 case'momentum':
   B(-.68,.22,0,.26,.36,.66,'#987456');B(.67,.22,0,.26,.36,.66,'#a5825d');B(0,.17,0,1.40,.08,.70,'#667a84');var velM=v.v||8,massM=v.m||2,phaseM=(tm*velM*.22)%1.10-.55,radM=clamp(.09+Math.cbrt(massM)*.025,.11,.19);S(phaseM,.48,0,radM,'#d9a34c');S(phaseM-.04,.53,-.075,radM*.30,'#fff1c7');T([phaseM-.5,.72,0],[phaseM+.40,.72,0],.012,'#56afc3');break;
 case'spinner':case'centripetal':case'orbit':
   T([0,.10,0],[0,.84,0],.09,'#768991');T([0,.84,0],[.20,.84,0],.06,'#d5d9d4');var speedC=v.v||6,radC=model==='orbit'?clamp(.42+(v.h||400)/2200,.48,1.16):clamp(v.r||1.2,.25,1.0),omegaC=model==='orbit'?Math.sqrt(1/Math.pow(radC,3))*1.5:speedC/Math.max(.25,radC),a=tm*omegaC,px=Math.cos(a)*radC,pz=Math.sin(a)*radC;T([0,.84,0],[px,.84,pz],.035,'#b7c3c6');S(px,.84,pz,model==='orbit'?.14:clamp(.09+Math.cbrt(v.m||1.5)*.018,.10,.17),'#dda54e');ring(0,.84,0,radC,'#5daec3');S(0,.84,0,.09,'#f4e3bf');for(var ot=0;ot<8;ot++){var oa=ot*Math.PI/4;S(Math.cos(oa)*radC,.84,Math.sin(oa)*radC,.018,'#9bced5');}break;
 case'lever':case'balance':case'dynamometer':case'work':
   T([0,.12,0],[0,.58,0],.10,'#8e9a9d');var torqueNow=(v.f||35)*(v.r||.7)*Math.sin(deg(v.a==null?90:v.a)),angle=clamp(torqueNow/950,-.30,.30)+.018*Math.sin(tm*.8);if(model==='balance')angle=.09*Math.sin(tm*.45);var armNow=model==='work'?clamp((v.d||5)/20,.32,.92):model==='lever'?clamp((v.r||.7)/2,.22,.78):.78,pts=[[-armNow,.62,0],[0,.62,0],[armNow,.62,0]].map(function(p){return[x+p[0],1.17+p[1]+p[0]*angle,z+p[2]];});curveApp(pts,'#d3a454',7);T([0,.50,0],[0,.78,0],.10,'#7f8e93');S(-armNow*.87,.62-armNow*.87*angle,0,.12,'#c85f5b');S(armNow*.87,.62+armNow*.87*angle,0,.12,'#5897bc');if(model==='dynamometer'||model==='work'){var ex=model==='work'?clamp((v.f||24)*(v.d||5)*Math.max(0,Math.cos(deg(v.a||25)))/500,.05,.78):clamp((v.f||24)/110,.05,.7);for(var q=0;q<12;q++){var xx=-.60+q*ex/12;T([xx,.55,-.15],[xx,.55,.15],.022,'#caa04d');}B(ex,.42,0,.28,.24,.35,'#4c92ad');T([-.62,.76,0],[ex,.76,0],.012,'#d65d5d');}else{T([-.42,.62-.42*angle,0],[-.42,.20,0],.02,'#89969b');T([.42,.62+.42*angle,0],[.42,.20,0],.02,'#89969b');B(-.42,.15,0,.46,.05,.36,'#9ba9ad');B(.42,.15,0,.46,.05,.36,'#9ba9ad');}break;
 case'piston':case'pressure':case'watercolumn':case'tank':case'buoyancy':
   B(0,.60,0,1.15,1.05,.82,'#9ec7cf');
   T([-.57,.12,-.40],[-.57,1.15,-.40],.025,'#c0d1d2');T([.57,.12,-.40],[.57,1.15,-.40],.025,'#c0d1d2');T([-.57,.12,.40],[.57,.12,.40],.025,'#c0d1d2');T([-.57,1.15,.40],[.57,1.15,.40],.025,'#c0d1d2');
   var lev=model==='watercolumn'?clamp((v.h||3)/12,.18,.88):.58;B(0,.15+lev*.43,0,1.02,lev*.84,.70,'rgba(50,143,184,.62)');
   if(model==='buoyancy'){var sub=clamp(700/(v.r||1000),.18,.95),vol=v.v||.004,dim=clamp(Math.cbrt(vol/.004),.55,1.65),yy=.19+sub*.62;B(0,yy,0,.34*dim,.28*dim,.34*dim,'#d6a64c');S(.08,yy+.15*dim,0,.045,'#fff0cf');T([-.21,yy+.16*dim,0],[-.21,yy+.32,0],.014,'#fff0cf');}
   if(model==='pressure'||model==='piston'){var force=(v.f||240)/(v.a||.04),comp=clamp(force/40000,.03,.62),py=1.06-comp,plateW=clamp(.75+Math.sqrt(v.a||.04)*1.15,.78,1.18);B(0,py,0,plateW,.14,.76,'#7c8b93');T([0,py+.1,0],[0,1.50,0],.07,'#c2cbcc');S(0,1.53,0,.09,'#bb5c59');T([-.44,py+.16,0],[.44,py+.16,0],.018,'#e2e7e5');}
   for(var q=0;q<5;q++){var yy=.22+q*.15;T([.63,yy,-.05],[.72,yy,-.05],.012,'#d7e2e1');}break;
 case'pipe':case'bernoulli':case'continuity':
   var area1=v.a1||.08,area2=v.a2||.025,ratioPipe=clamp(Math.sqrt(area2/area1),.18,1.35),radBig=clamp(.12+Math.sqrt(area1)*.28,.14,.25),radSmall=clamp(radBig*ratioPipe,.055,.21),velPipe=v.v1||2;
   T([-.72,.55,-.18],[-.25,.55,-.18],radBig,'#83bdc8');T([-.25,.55,-.18],[.25,.55,-.18],radSmall,'#6faebc');T([.25,.55,-.18],[.72,.55,-.18],radBig,'#83bdc8');
   T([-.72,.55,.18],[-.25,.55,.18],radBig,'#83bdc8');T([-.25,.55,.18],[.25,.55,.18],radSmall,'#6faebc');T([.25,.55,.18],[.72,.55,.18],radBig,'#83bdc8');
   for(var q=0;q<12;q++){var p=(tm*(.08+velPipe*.055)+q/12)%1,xx=-.68+p*1.34;S(xx,.55+Math.sin(tm*2+q)*.035,-.18,clamp(.018+velPipe*.002,.02,.05),'#e0f5f2');}
   if(model==='bernoulli'){var delta=Math.abs((v.v2||5)-(v.v1||2)),col1=clamp(.10+(v.v1||2)*.018,.10,.32),col2=clamp(.10+(v.v2||5)*.018,.10,.32);for(var q=0;q<3;q++){var xx=-.45+q*.45,lev=q===0?col1:q===1?Math.max(.06,.22-delta*.015):col2;T([xx,.57,.10],[xx,.57,.45],.018,'#d7e0df');T([xx,.43,.45],[xx,.43+lev,.45],.035,'#69aabb');S(xx,.43+lev,.45,.025,'#d5e7e6');}}break;
 case'calorimeter':case'heat':
   var tempRise=v.t||25,thermo=clamp(.22+tempRise/100*.70,.22,.92),heatCol=tempRise<35?'#4c9fcb':tempRise<70?'#d18a4d':'#d55d4c';
   T([-.34,.15,0],[-.34,1.03,0],.035,'#d5dedf');T([.34,.15,0],[.34,1.03,0],.035,'#d5dedf');T([-.34,1.03,0],[.34,1.03,0],.035,'#d5dedf');B(0,.40,0,.64,.50,.52,'#6aa9bb');B(0,.28,0,.58,.08,.46,heatCol);S(0,.70,0,.055,'#d8f4ec');T([.28,.16,0],[.28,1.05,0],.025,'#ce6762');T([.28,.20,0],[.28,thermo,0],.018,heatCol);S(.28,thermo,0,.027,heatCol);for(var q=0;q<4;q++)S(-.16+q*.10,.42+Math.sin(tm*2+q)*.025,.10,.025,'#b9ebee');S(-.40,.25,0,.08,'#f0aa51');for(var bb=0;bb<3;bb++){var bx=-.13+bb*.13,by=.63+Math.sin(tm*1.7+bb)*.11;S(bx,by,.11,.022,'#edf9fa');}break;
 case'thermalrod':case'thermal':
   var ext=clamp((v.a||12)*(v.l||2)*(v.t||40)*1e-6,.001,.12),len=.62+ext*4;T([-len,.58,0],[len,.58,0],.075,'#bfc9c9','#fff');T([-len,.22,0],[-len,.84,0],.035,'#bc615c');T([len,.22,0],[len,.84,0],.035,'#548fb0');for(var q=0;q<5;q++)S(-.4+q*.2,.68+Math.sin(tm*3+q)*.025,0,.025,'#e8ae58');break;
 case'gas':
   T([-.38,.14,-.30],[-.38,1.18,-.30],.03,'#d0dada');T([.38,.14,-.30],[.38,1.18,-.30],.03,'#d0dada');T([-.38,.14,.30],[.38,.14,.30],.03,'#d0dada');T([-.38,1.18,.30],[.38,1.18,.30],.03,'#d0dada');var p=clamp((v.v||10)/30,.1,.88),tempK=Math.max(80,(v.t||25)+273.15),pressureGauge=clamp((v.p||101)*10/(tempK*p),.45,1.45),py=.22+p*.92;B(0,py,0,.72,.12,.68,'#768992');B(0,py+.075,0,.65,.025,.61,'#aeb9bd');T([0,py+.08,0],[0,1.48,0],.055,'#b9c5c6');var gasSpeed=clamp(Math.sqrt(tempK/298)*1.7,.7,2.7);for(var q=0;q<16;q++){var a=tm*gasSpeed+q*2.399,rr=.12+(q%5)*.045,yy=.24+(q%7)*Math.max(.04,p*.105);S(Math.cos(a)*rr,yy,Math.sin(a)*rr,.023,q%3?'#64b9c6':'#dfa653');}gauge(.53,1.20,.24,(v.p||101),400,'#d97868');break;
 case'circuit':case'series':case'parallel':case'bulb':
   B(0,.14,0,1.72,.09,1.08,'#254f48');B(0,.195,0,1.64,.025,1.00,'#356f63');
   // Printed circuit rails, solder pads and brass terminals.
   var path=[[-.70,.30,-.38],[-.70,.40,-.38],[.70,.40,-.38],[.70,.30,-.38],[.70,.30,.38],[-.70,.30,.38],[-.70,.30,-.38]];curveApp(path.map(function(p){return[x+p[0],1.17+p[1],z+p[2]];}),'#c66d68',5);
   T([-.70,.36,-.38],[-.70,.49,-.38],.035,'#c9a35c');T([.70,.36,-.38],[.70,.49,-.38],.035,'#c9a35c');
   // Battery casing and terminals.
   B(-.48,.46,-.08,.32,.40,.38,'#263b45');T([-.48,.64,-.08],[-.48,.78,-.08],.035,'#c7d0d2');T([-.37,.64,-.08],[-.37,.75,-.08],.026,'#c85b59');
   var vIn=v.v||12,rEq=model==='series'?(v.r1||12)+(v.r2||22)+(v.r3||47):model==='parallel'?1/(1/(v.r1||20)+1/(v.r2||30)+1/(v.r3||60)):(v.r||30),current=model==='bulb'?(v.i||1.5):vIn/Math.max(.5,rEq),power=model==='bulb'?vIn*current:vIn*current,glow=clamp(power/32,.08,1);
   function resistor(cx,cz,scale){B(cx,.45,cz,.30*scale,.14*scale,.18*scale,'#c6cbd0');T([cx-.20*scale,.45,cz],[cx-.13*scale,.45,cz],.018,'#c5d0d2');T([cx+.13*scale,.45,cz],[cx+.20*scale,.45,cz],.018,'#c5d0d2');for(var band=0;band<3;band++)B(cx-.07*scale+band*.065*scale,.45,cz+.094*scale,.018*scale,.12*scale,.012*scale,['#8c5939','#d0a14f','#604f83'][band]);S(cx-.15*scale,.52,cz,.018,'#edf0e9');}
   if(model==='series'){for(var rr=0;rr<3;rr++){var rx=-.08+rr*.35;resistor(rx,-.08,1);if(rr<2)T([rx+.17,.45,-.08],[rx+.18,.45,-.08],.02,'#c7a86f');}}
   else if(model==='parallel'){for(var rr=0;rr<3;rr++){var rz=-.30+rr*.30;T([-.13,.40,rz],[.45,.40,rz],.018,'#c9b17a');resistor(.16,rz,.82);T([.48,.40,rz],[.63,.40,rz],.018,'#c9b17a');}T([-.13,.40,-.36],[-.13,.40,.36],.018,'#ce6d68');T([.63,.40,-.36],[.63,.40,.36],.018,'#4b8fa6');}
   else{resistor(.10,-.08,1.08);}
   // Lamp socket, threaded base and glass envelope with a live glow.
   B(.60,.34,.20,.22,.12,.22,'#303a40');T([.60,.35,.20],[.60,.55,.20],.045,'#c5cdd0');S(.60,.69,.20,.12+glow*.055,glow>.60?'#fff4bf':'#dfbd75');S(.57,.72,.13,.045,'#fff6df');
   var bulbP=project3(livePoint(.60,.70,.20),W,H);if(bulbP&&isFinite(bulbP.x)&&isFinite(bulbP.y)){var rGlow=clamp(120/(Math.max(.2,bulbP.z)+1),7,36);if(isFinite(rGlow)){var gr=ctx.createRadialGradient(bulbP.x,bulbP.y,1,bulbP.x,bulbP.y,rGlow);gr.addColorStop(0,'rgba(255,246,188,'+(glow*.58)+')');gr.addColorStop(1,'rgba(255,226,146,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(bulbP.x,bulbP.y,rGlow,0,Math.PI*2);ctx.fill();}}
   // Moving charge carriers travel around the circuit; higher current increases speed.
   for(var q=0;q<7;q++){var f=(tm*(.07+Math.abs(current)*.025)+q/7)%1,xx=-.67+f*1.34;S(xx,.43,-.38,.022,'#a8f3e7');}
   for(var q=0;q<4;q++)S(-.63+q*.08,.24,.48,.025,['#65d6a3','#e5b35d','#d76b70','#65d6a3'][q]);break;
 case'charges':case'coulomb':
   T([-.52,.12,0],[-.52,1.05,0],.045,'#808f95');T([.52,.12,0],[.52,1.05,0],.045,'#808f95');var sep=clamp((v.r||.15)*1.8,.22,.74),osc=Math.sin(tm*(.8+Math.sqrt((v.q1||4)*(v.q2||6))*.12))*.025,radA=clamp(.10+Math.sqrt(v.q1||4)*.018,.11,.19),radB=clamp(.10+Math.sqrt(v.q2||6)*.018,.11,.19);T([-.52,1.05,0],[-sep,.48+osc,0],.016,'#bfc9ca');T([.52,1.05,0],[sep,.48-osc,0],.016,'#bfc9ca');S(-sep,.43+osc,0,radA,'#cb6261');S(sep,.43-osc,0,radB,'#5d97bd');for(var q=0;q<4;q++){var aa=q*Math.PI/2;S(-sep+Math.cos(aa)*radA*.82,.43+osc+Math.sin(aa)*radA*.82,0,.018,'#fff0e8');S(sep+Math.cos(aa)*radB*.82,.43-osc+Math.sin(aa)*radB*.82,0,.018,'#e5f5ff');}break;
 case'capacitor':
   var gapC=clamp(.42-(v.c||22)*.0025,.16,.40),strengthC=v.v||18;B(-gapC/2,.58,0,.055,.92,.74,'#4e8eaa');B(gapC/2,.58,0,.055,.92,.74,'#cf9e56');T([-gapC/2,1.05,0],[gapC/2,1.05,0],.025,'#aebfc2');for(var q=0;q<clamp(Math.round(strengthC/8),2,12);q++){var yy=.22+(q%7)*.105,xx=-gapC/2+gapC*((q%2)? .75:.25)+Math.sin(tm*2+q)*.018;T([xx,yy,-.05],[xx,yy,.30],.010,'#7cd6df');S(xx,yy,.30,.020,'#7cd6df');}break;
 case'magnet':case'lorentz':
   B(-.43,.54,0,.33,.84,.42,'#c85b59');B(.43,.54,0,.33,.84,.42,'#4b83ad');B(-.43,1.00,0,.34,.045,.43,'#e5e9e4');B(.43,1.00,0,.34,.045,.43,'#e5e9e4');for(var q=0;q<4;q++)ring(0,.56,0,.30+q*.10,'rgba(91,182,206,.75)');var qv=v.q||2,vm=v.v||12,bm=v.b||.4,a=tm*vm*bm*1.8,orbitR=clamp(.12+vm/(Math.max(.05,bm)*95),.16,.58),px=orbitR*Math.cos(a),py=.56+orbitR*Math.sin(a);S(px,py,0,clamp(.045+Math.sqrt(qv)*.012,.05,.10),'#e3a34d');var orbitPts=[];for(var oi=0;oi<=24;oi++){var oa=oi/24*Math.PI*2;orbitPts.push([orbitR*Math.cos(oa),.56+orbitR*Math.sin(oa),.01]);}curveApp(orbitPts,'rgba(88,191,211,.62)',2);break;
 case'wave':
   T([-.77,.2,0],[.77,.2,0],.025,'#84939a');var wavePts=[],lam=clamp(v.l||1.5,.05,8),freq=v.f||12,ampWave=.16;for(var q=0;q<=36;q++){var xx=-.72+q*.04,yy=.52+Math.sin(xx*(2*Math.PI/lam*1.8)-tm*freq*.24)*ampWave;wavePts.push([xx,yy,0]);if(q%2===0)S(xx,yy,0,.027,'#61bdcb');}curveApp(wavePts,'#5ab6c5',3);for(var q=0;q<3;q++){var fx=-.50+q*.48;T([fx,.20,0],[fx,.52+Math.sin(fx*(2*Math.PI/lam*1.8)-tm*freq*.24)*ampWave,0],.012,'#d8a85e');}break;
 case'speaker':
   B(-.54,.52,0,.58,.84,.68,'#303b44');B(-.54,.52,.35,.46,.66,.06,'#7b8f9b');var push=Math.sin(tm*2*Math.PI*(v.f||440)/180)*.12;S(-.54+push,.55,.40,.25,'#8196a3');S(-.54+push,.55,.43,.12,'#283640');var echoT=v.t||.5,echoD=v.d||85,echoPhase=(tm%(echoT*2+1))/(echoT*2+1);for(var q=0;q<4;q++){var rr=.22+((echoPhase+q*.19)%1)*clamp(echoD/120,.25,1.05);ring(-.54,.55,.42,rr,'rgba(80,176,206,'+(0.52-q*.08)+')');}T([-.54,.55,.48],[clamp(echoD/200,.18,1.0),.55,.48],.012,'#d5a85c');break;
 case'doppler':
   var srcSpeed=v.vs||12,obsSpeed=v.vo||8,sourceX=clamp(-.48+Math.sin(tm*.42)*srcSpeed*.012,-.70,.10),sourceFreq=v.f||440;S(sourceX,.62,0,.15,'#cb5f5f');S(.57,.62,0,.13,'#5d9ab9');for(var q=0;q<5;q++){var waveAge=(tm*.55+q*.22)%1,spacing=clamp(.20+(.42-srcSpeed/110)*waveAge,.13,.55);ring(sourceX,.62,0,.18+q*spacing*.24,'rgba(83,164,203,.74)');}T([sourceX,.42,0],[sourceX+Math.sign(.10-sourceX)*.18,.42,0],.015,'#f0c16e');break;
 case'prism':case'lens':case'mirror':case'slit':case'diffraction':case'spectrum':case'photon':
   B(-.68,.50,0,.16,.86,.72,'#34434d');
   if(model==='prism'){var ni=v.n1||1,no=v.n2||1.5,inc=deg(v.a||40),sn=ni/no*Math.sin(inc),refract=Math.abs(sn)<=1?Math.asin(sn):Math.PI/2-inc;B(0,.56,0,.68,.72,.62,'#8c7aaa',[0,0,.16]);T([-.78,.30,0],[-.12,.54,0],.018,'#e4b85f');T([-.12,.54,0],[.66,.54+Math.tan(refract)*.42,0],.018,'#61c4d2');for(var q=0;q<4;q++)T([.10,.54+q*.07,0],[.62,.54+Math.tan(refract)*.42+q*.07,0],.008,['#dd6b6b','#e2b45c','#70bd9c','#689bd0'][q]);}
   else if(model==='lens'){var focal=v.f||10,obj=v.d||30,den=1/focal-1/obj,img=Math.abs(den)<.002?80:1/den,ix=clamp(img/30,.20,1.1);S(0,.56,0,.31,'#8ac4d0');T([-.78,.34,0],[0,.56,0],.018,'#d9a951');T([-.78,.78,.08],[0,.56,.08],.018,'#63c2cf');T([0,.56,0],[ix,.56-(ix*.22),0],.018,'#d9a951');T([0,.56,.08],[ix,.56+(ix*.22),.08],.018,'#63c2cf');S(ix,.56,0,.045,'#f0b75e');}
   else if(model==='mirror'){var ma=deg(v.a||35),endX=.70*Math.cos(2*ma),endY=.55+.70*Math.sin(2*ma);B(0,.55,0,.065,1.0,.78,'#9dbbc3');T([-.78,.55-.55*Math.tan(ma),0],[-.02,.55,0],.020,'#dca64f');T([-.02,.55,0],[endX,endY,0],.020,'#5bc1cf');T([-.02,.55,0],[-.02,.55+.40,0],.012,'#e9edf0');}
   else if(model==='photon'){var wavelength=v.l||550,photonColor=wavelength<450?'#7869d0':wavelength<495?'#4f9bd0':wavelength<570?'#5cbf82':wavelength<590?'#d2c75e':wavelength<620?'#e3a14f':'#ce5b5e';B(.5,.52,0,.08,.86,.76,'#89979c');B(.55,.52,.02,.03,.75,.68,'#3d515a');for(var q=0;q<4;q++){var px=-.62+((tm*.38+q*.22)%1)*1.02;S(px,.55+Math.sin(q+tm)*.06,0,.035,photonColor);if(px>.26)S(.67,.62+(q%3)*.12,0,.032,'#68d2df');}}
   else if(model==='spectrum'){var wl=v.l||550,bandCol=wl<450?'#7869d0':wl<495?'#4f9bd0':wl<570?'#5cbf82':wl<590?'#d2c75e':wl<620?'#e3a14f':'#ce5b5e';T([-.78,.42,0],[-.20,.56,0],.025,bandCol);['#d75d5d','#e79b4d','#e3d16a','#72ae83','#5bb9c5','#6a84ca'].forEach(function(c,i){B(.05+i*.13,.48,0,.08,.48,.10,c);});B(.05+clamp((wl-380)/370,0,1)*.78,.76,.14,.06,.045,.16,bandCol);}
   else if(model==='diffraction'||model==='slit'){var spacing=clamp(((v.l||550)/1000)/(v.a||12)*5,.07,.58);B(-.15,.53,0,.13,.92,.72,'#283640');B(.15,.53,0,.13,.92,.72,'#283640');T([-.80,.55,0],[-.20,.55,0],.020,'#e1b45e');for(var q=0;q<7;q++){var rr=.08+q*spacing*.18;ring(.46,.55,0,rr,'rgba(86,177,204,.7)');}}
   break;
 case'density':case'balance':
   if(e.id==='density'){B(-.28,.48,0,.46,.78,.42,'rgba(117,190,202,.24)');T([-.50,.13,-.22],[-.50,.90,-.22],.025,'#c6d6d7');T([-.06,.13,-.22],[-.06,.90,-.22],.025,'#c6d6d7');T([-.50,.13,-.22],[-.06,.13,-.22],.025,'#c6d6d7');var volD=v.v||2,massD=v.m||5,scaleD=clamp(Math.cbrt(volD/2),.35,1.75),rhoD=massD/Math.max(.01,volD),sampleCol=rhoD<1.5?'#b68c63':rhoD<4?'#8a9ba6':'#a1a7aa';B(.38,.30,0,.30*scaleD,.30*scaleD,.30*scaleD,sampleCol);S(.29,.42,.10,.035,'#f2dfb6');for(var q=0;q<8;q++)T([-.47,.20+q*.075,-.24],[-.38,.20+q*.075,-.24],.009,'#e2e7e4');T([.15,.18,0],[.15,.85,0],.03,'#8b989c');S(.15,.88,0,.09,'#d6a34f');}
   else{T([0,.12,0],[0,.78,0],.09,'#87969b');T([-.78,.80,0],[.78,.80,0],.05,'#c9d1d2');[-.52,.52].forEach(function(dx){T([dx,.80,0],[dx,.28,0],.018,'#aebbbd');B(dx,.24,0,.48,.06,.38,'#9eacb1');});S(-.52,.43,0,.12,'#d9a14d');S(.52,.43,0,.12,'#549cc0');B(-.52,.54,0,.18,.16,.18,'#b68c63');B(.52,.54,0,.18,.16,.18,'#8e9fa8');}break;
 default:B(0,.38,0,1.1,.48,.78,'#718b96');S(.2,.72,0,.14,'#d9a14d');T([-.5,.2,0],[.5,.2,0],.025,'#58afc2');
 }
 // Official Atrak identity plaque remains attached to every live apparatus in the fallback renderer.
 drawLogoPlaque(livePoint(-.82,.70,-.70),92);
 // Active station rim, tactile knobs and small in-world display; all are within the 3D scene.
 var disp=project3(livePoint(-e.side*.80,.51,.50),W,H);if(disp&&disp.z<9){var ww=clamp(420/(disp.z+1),48,112),hh=ww*.42;ctx.save();ctx.translate(disp.x,disp.y);ctx.fillStyle='rgba(9,20,27,.96)';ctx.strokeStyle='rgba(114,217,220,.85)';ctx.lineWidth=1.3;ctx.beginPath();ctx.roundRect(-ww/2,-hh/2,ww,hh,5);ctx.fill();ctx.stroke();ctx.fillStyle='#8fe2d7';ctx.font='bold '+Math.max(6,ww*.10)+'px Vazirmatn,AtrakOfflineArabic,Tahoma';ctx.textAlign='center';ctx.fillText(e.title.slice(0,17),0,-hh*.15);ctx.fillStyle='#fff';ctx.font='bold '+Math.max(7,ww*.16)+'px Vazirmatn,AtrakOfflineArabic,Tahoma';ctx.fillText(read,0,hh*.23);ctx.restore();}
}

var horizon=H*.38;var roomLight=ctx.createLinearGradient(0,horizon,0,H);roomLight.addColorStop(0,'#c6cecb');roomLight.addColorStop(.42,'#b7c1bf');roomLight.addColorStop(1,'#a4aeac');ctx.fillStyle=roomLight;ctx.fillRect(0,horizon,W,H-horizon);
// Ceiling and distant wall planes
poly3([[-6,4.5,player.z+1],[6,4.5,player.z+1],[6,4.5,roomLength],[-6,4.5,roomLength]],'#d5d9d6');
poly3([[-6.15,.02,player.z+1],[6.15,.02,player.z+1],[6.15,.02,roomLength],[-6.15,.02,roomLength]],'#bfc2bd');
poly3([[-6.15,.02,player.z+1],[-6.15,4.5,player.z+1],[-6.15,4.5,roomLength],[-6.15,.02,roomLength]],'#cbd0cc');
poly3([[6.15,.02,player.z+1],[6.15,.02,roomLength],[6.15,4.5,roomLength],[6.15,4.5,player.z+1]],'#c7cecb');
// Floor grout in perspective
for(var zz=Math.floor(player.z/1.5)*1.5;zz<Math.min(roomLength,player.z+32);zz+=1.5){line3([-6,.035,zz],[6,.035,zz],'rgba(70,80,82,.2)',1);}for(var xx=-6;xx<=6;xx+=1.5)line3([xx,.035,player.z+1],[xx,.035,Math.min(roomLength,player.z+32)],'rgba(70,80,82,.16)',1);
// Side windows, panel frames and overhead LEDs
for(var wz=Math.floor(player.z/5.5)*5.5;wz<Math.min(roomLength,player.z+25);wz+=5.5){[-1,1].forEach(function(side){box3(side*6,2.7,wz, .08,1.55,2.8,'#77a8b7');box3(side*5.94,2.7,wz, .025,1.38,2.58,'#b7d1d2');line3([side*5.91,2.1,wz-1.2],[side*5.91,3.28,wz+.95],'rgba(255,255,255,.82)',2);line3([side*5.91,1.95,wz-1.35],[side*5.91,3.45,wz-1.35],'#e8ece8',3);line3([side*5.91,1.95,wz+1.35],[side*5.91,3.45,wz+1.35],'#e8ece8',3);});box3(0,4.36,wz,2.9,.05,.85,'#fff0c9');box3(0,4.325,wz,2.56,.012,.67,'#fff8dd');}
// Wall-mounted storage and upper-wall Atrak identity panels in the player's actual perspective.
 for(var cabZ=Math.floor(player.z/5.6)*5.6;cabZ<Math.min(roomLength,player.z+22);cabZ+=5.6){[-1,1].forEach(function(side){box3(side*5.73,3.30,cabZ+.55,.34,.48,2.25,'#657780');box3(side*5.53,3.30,cabZ+.55,.035,.36,2.02,'#9aa8a9');line3([side*5.50,3.10,cabZ-.40],[side*5.50,3.48,cabZ-.40],'#d6dedc',2);line3([side*5.50,3.10,cabZ+.55],[side*5.50,3.48,cabZ+.55],'#d6dedc',2);box3(side*5.70,2.05,cabZ+.62,.44,.055,2.35,'#687980');for(var gls=0;gls<5;gls++){var gz=cabZ-.25+gls*.42;box3(side*5.70,2.28,gz,.12,.42,.12,'#8cb9c1');box3(side*5.70,2.50,gz,.20,.035,.20,'#d5e0dc');}});}
 var wallBrandPositions=[7.2,21.8,36.4,51.0];
 wallBrandPositions.forEach(function(wz){[-1,1].forEach(function(side){var bp=project3([side*5.86,3.95,wz],W,H);if(!bp||bp.z<FALLBACK_NEAR||bp.z>34)return;var focal=H/(2*Math.tan(deg(labFov(W,H))/2)),sc=focal/bp.z,bw=clamp(sc*3.65,38,Math.min(W*.72,420)),bh=clamp(sc*.62,13,70);ctx.save();ctx.translate(bp.x,bp.y);var bg=ctx.createLinearGradient(-bw/2,-bh/2,bw/2,bh/2);bg.addColorStop(0,'#152c41');bg.addColorStop(1,'#332d4b');ctx.fillStyle=bg;ctx.strokeStyle='#d8b979';ctx.lineWidth=clamp(sc*.025,1,3);ctx.beginPath();ctx.roundRect(-bw/2,-bh/2,bw,bh,clamp(bh*.10,3,9));ctx.fill();ctx.stroke();if(logoImageReady){var badge=Math.min(bh*.76,bw*.16);ctx.fillStyle='#f8f8f5';ctx.strokeStyle='#d8bf86';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(-bw/2+4,-badge/2,badge,badge,Math.max(2,badge*.08));ctx.fill();ctx.stroke();drawOfficialLogo(ctx,-bw/2+5,-badge/2+1,badge-2,badge-2);}ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction='rtl';ctx.font='bold '+clamp(bh*.39,6,21)+'px Vazirmatn,AtrakOfflineArabic,Tahoma';ctx.fillText('مدرسه آموزش از راه دور اترک',bw*.075,-bh*.02,bw*.77);ctx.fillStyle='#d8bf86';ctx.font='bold '+clamp(bh*.15,4,9)+'px Vazirmatn,AtrakOfflineArabic,Tahoma';ctx.direction='ltr';ctx.fillText('ATRAK DISTANCE LEARNING SCHOOL',bw*.075,bh*.30,bw*.74);ctx.restore();});});
 // Utility sinks and taps at intervals along the benches.
 for(var sk=Math.floor(player.z/13)*13+8;sk<Math.min(roomLength,player.z+22);sk+=13){[-1,1].forEach(function(side){var sx=side*5.12;box3(sx,1.20,sk,1.05,.08,1.18,'#68777b');box3(sx,1.245,sk,.78,.018,.88,'#34454c');line3([sx,1.25,sk-.30],[sx,1.62,sk-.30],'#b8c5c8',3);line3([sx,1.62,sk-.30],[sx+side*.22,1.62,sk-.30],'#b8c5c8',3);line3([sx+side*.22,1.62,sk-.30],[sx+side*.22,1.43,sk-.30],'#b8c5c8',3);});}
 // Stools beside the benches, leaving a clear centre walking lane.
 for(var stz=Math.floor(player.z/7.2)*7.2+4;stz<Math.min(roomLength,player.z+19);stz+=7.2){[-1,1].forEach(function(side){var sx=side*1.72;box3(sx,.72,stz,.52,.085,.52,'#46545d');box3(sx,.765,stz,.46,.025,.46,'#9c8060');[-1,1].forEach(function(dx){[-1,1].forEach(function(dz){box3(sx+dx*.17,.39,stz+dz*.17,.045,.58,.045,'#66757c');});});box3(sx,.22,stz,.42,.035,.42,'#526169');});}
// Continuous long benches with metal cabinet fronts
[-1,1].forEach(function(side){var x=side*4.15;box3(x,.58,(player.z+roomLength)/2,3.85,.85,roomLength-player.z-1,'#889297');box3(x,1.03,(player.z+roomLength)/2,4.02,.16,roomLength-player.z-1,'#5e6466');box3(x,1.115,(player.z+roomLength)/2,4.04,.025,roomLength-player.z-1,'#aeb9b8');for(var cz=Math.floor(player.z/2.88)*2.88;cz<Math.min(roomLength,player.z+21);cz+=2.88){box3(x,.62,cz,3.6,.68,2.1,'#a5acae');box3(x,.7,cz-1.05,3.45,.04,.05,'#59656b');box3(x,.7,cz+1.05,3.45,.04,.05,'#59656b');[-1,1].forEach(function(dx){box3(x+dx*1.62,.63,cz,.035,.56,1.88,'#78858a');box3(x+dx*1.25,.78,cz-1.02,.19,.025,.055,'#c4ccca');box3(x+dx*1.25,.43,cz-.40,.055,.025,.28,'#65747b');});box3(x,.19,cz,3.7,.12,1.9,'#66757c');box3(x,.27,cz-.90,3.34,.035,.045,'#d1d6d3');box3(x,.27,cz+.90,3.34,.035,.045,'#d1d6d3');}});
// Apparatus in view, with a different silhouette for each station
var drawnStationTags=[];
EXP.forEach(function(e,i){var dz=e.z-player.z,dx=(e.stationX||e.side*3.35)-player.x,distSq=dx*dx+dz*dz,forward=dx*Math.sin(player.yaw)+dz*Math.cos(player.yaw);if((!activeExperiment||activeExperiment.id!==e.id)&&(distSq>19.5*19.5||forward< -3.5||dz< -5.5||dz>16.5))return;var x=e.stationX||e.side*3.35,z=e.z;if(activeExperiment&&activeExperiment.id===e.id){drawLiveFallback(activeExperiment,W,H);return;}var perspectiveScale=clamp(16/(dz+4),.35,2.2);
// Soft contact shadow and a layered, beveled instrument base give every station more depth.
var shadowPoint=project3([x,1.265,z],W,H);if(shadowPoint){var shadowRadius=clamp(210/(dz+5),7,55);ctx.fillStyle='rgba(20,30,36,.20)';ctx.beginPath();ctx.ellipse(shadowPoint.x,shadowPoint.y+shadowRadius*.9,shadowRadius*1.9,shadowRadius*.52,0,0,Math.PI*2);ctx.fill();}
box3(x,1.18,z,2.24,.13,1.72,'#3f4e58');box3(x,1.255,z,2.13,.045,1.62,'#7c8f96');box3(x,1.282,z,1.98,.018,1.48,'#aab8b8');
switch(e.model){
case'track':box3(x,1.34,z,1.4,.09,.55,'#667b83');line3([x-.7,1.43,z-.2],[x+.7,1.43,z-.2],'#d1d8dc',3);line3([x-.7,1.43,z+.2],[x+.7,1.43,z+.2],'#d1d8dc',3);sphere3(x-.34,1.59,z,.13,'#dca34e');break;
case'ramp':box3(x,1.48,z,1.28,.13,.68,'#94795c');box3(x-.2,1.61,z,.38,.16,.34,'#d6a64f');sphere3(x-.45,1.72,z,.12,'#dba34c');break;
case'tower':line3([x-.44,1.25,z],[x-.44,2.35,z],'#7a8a91',4);line3([x+.44,1.25,z],[x+.44,2.35,z],'#7a8a91',4);line3([x-.44,2.35,z],[x+.44,2.35,z],'#7a8a91',4);line3([x,1.4,z],[x,2.25,z],'#4f9db9',2);sphere3(x+.15,1.55,z,.11,'#daa34e');break;
case'trajectory':for(var q=0;q<9;q++){var t=q/8;sphere3(x-.55+t*1.1,1.38+Math.sin(Math.PI*t)*.55,z,.055,'#58b8d0');}line3([x-.6,1.38,z],[x+.6,1.38,z],'#aab5bc',2);break;
case'block':box3(x,1.53,z,.58,.38,.52,'#c38d4b');line3([x-.85,1.35,z],[x-.3,1.35,z],'#c65e5e',4);sphere3(x+.5,1.44,z,.075,'#d5e0e3');break;
case'friction':box3(x-.15,1.45,z,.66,.28,.54,'#98775c');line3([x-.9,1.3,z],[x-.45,1.3,z],'#c75d5d',4);box3(x+.55,1.36,z,.3,.16,.3,'#697d87');break;
case'spring':case'oscillator':line3([x-.53,1.3,z],[x-.53,2.12,z],'#75848b',4);line3([x+.53,1.3,z],[x+.53,2.12,z],'#75848b',4);line3([x-.53,2.12,z],[x+.53,2.12,z],'#75848b',4);for(var q=0;q<7;q++){var yy=1.4+q*.09;line3([x-.22,yy,z],[x+.22,yy+.05,z],'#58b5c5',2);line3([x+.22,yy+.05,z],[x-.22,yy+.1,z],'#58b5c5',2);}box3(x,1.38,z,.55,.16,.4,'#d6a64f');break;
case'pendulum':line3([x-.52,1.28,z],[x-.52,2.3,z],'#69767d',3);line3([x+.52,1.28,z],[x+.52,2.3,z],'#69767d',3);line3([x-.52,2.3,z],[x+.52,2.3,z],'#69767d',3);line3([x,2.28,z],[x+.22,1.42,z],'#c5cbd0',2);sphere3(x+.22,1.35,z,.14,'#daa34e');break;
case'energy':box3(x-.3,1.38,z,.46,.32,.55,'#a8805b');box3(x+.35,1.56,z,.46,.68,.55,'#a8805b');sphere3(x-.3,1.72,z,.105,'#dca34e');break;
case'cart':case'collision':box3(x-.35,1.43,z,.52,.2,.4,'#4e8fa7');box3(x+.35,1.43,z,.52,.2,.4,'#b66d61');[-.58,-.12,.12,.58].forEach(function(dx){sphere3(x+dx,1.28,z+.2,.085,'#394950');});break;
case'spinner':line3([x,1.3,z],[x,1.95,z],'#7a8990',4);line3([x-.62,1.86,z],[x+.62,1.86,z],'#b88e4c',5);sphere3(x+.62,1.86,z,.09,'#cf6464');break;
case'lever':line3([x-.7,1.78,z],[x+.7,1.78,z],'#d0a04e',5);box3(x,1.4,z,.25,.4,.3,'#6d7b83');sphere3(x-.58,1.86,z,.1,'#c65d5d');sphere3(x+.58,1.86,z,.1,'#5d9bb5');break;
case'dynamometer':line3([x-.42,1.3,z],[x-.42,2.15,z],'#7d8b91',4);line3([x-.42,2.15,z],[x+.42,2.15,z],'#7d8b91',4);for(var q=0;q<5;q++)sphere3(x-.25+q*.12,1.68,z,.045,'#d6a64f');box3(x+.42,1.48,z,.25,.32,.3,'#4e91a4');break;
case'piston':case'watercolumn':case'tank':case'gas':box3(x,1.64,z,.55,.88,.5,'rgba(120,190,205,.85)');box3(x,1.48,z,.46,.42,.42,'#3986a6');line3([x-.36,1.25,z],[x-.36,2.1,z],'#dbe6e7',2);line3([x+.36,1.25,z],[x+.36,2.1,z],'#dbe6e7',2);break;
case'pipe':line3([x-.58,1.5,z-.2],[x+.58,1.5,z-.2],'#4f9db9',9);line3([x-.58,1.5,z+.2],[x+.58,1.5,z+.2],'#647d8a',9);sphere3(x-.58,1.5,z,.1,'#d3a24e');sphere3(x+.58,1.5,z,.1,'#d3a24e');break;
case'bernoulli':line3([x-.65,1.5,z],[x-.2,1.5,z],'#64a8bf',8);line3([x-.2,1.5,z],[x+.2,1.5,z],'#64a8bf',4);line3([x+.2,1.5,z],[x+.65,1.5,z],'#64a8bf',8);break;
case'calorimeter':box3(x,1.62,z,.55,.8,.5,'#98c4cb');box3(x,1.43,z,.44,.38,.4,'#448fa7');line3([x+.4,1.3,z],[x+.4,2.04,z],'#d05d5d',3);break;
case'thermalrod':line3([x-.68,1.55,z],[x+.68,1.55,z],'#b1bbc0',7);sphere3(x-.68,1.55,z,.1,'#d45b59');sphere3(x+.68,1.55,z,.1,'#4a91b5');break;
case'circuit':case'series':case'parallel':box3(x,1.33,z,1.35,.12,.82,'#438a78');line3([x-.55,1.48,z],[x+.55,1.48,z],'#d45e5f',3);box3(x-.3,1.56,z,.25,.22,.28,'#d5a14a');sphere3(x+.48,1.59,z,.12,'#75d0da');break;
case'bulb':line3([x,1.3,z],[x,1.58,z],'#7c8c91',4);sphere3(x,1.8,z,.23,'#f3d37b');sphere3(x,1.8,z,.16,'#fff2be');break;
case'charges':line3([x-.45,1.3,z],[x-.45,2.05,z],'#78878e',4);line3([x+.45,1.3,z],[x+.45,2.05,z],'#78878e',4);sphere3(x-.45,2.08,z,.16,'#d15d61');sphere3(x+.45,2.08,z,.16,'#5d9ac0');break;
case'capacitor':box3(x-.18,1.65,z,.08,.78,.62,'#4e8da5');box3(x+.18,1.65,z,.08,.78,.62,'#d0a15b');line3([x-.18,2.05,z],[x+.18,2.05,z],'#b5c5ca',3);break;
case'magnet':box3(x-.36,1.58,z,.3,.62,.35,'#c95a58');box3(x+.36,1.58,z,.3,.62,.35,'#4b83ad');line3([x-.2,1.9,z],[x+.2,1.9,z],'#bfc9cd',5);break;
case'wave':line3([x-.65,1.35,z],[x+.65,1.35,z],'#7f8e93',3);for(var q=0;q<9;q++)sphere3(x-.58+q*.145,1.57+Math.sin(q*.8)*.16,z,.07,'#59b8c7');break;
case'speaker':box3(x,1.58,z,.55,.55,.5,'#3b454d');sphere3(x,1.6,z+.28,.22,'#8599a5');sphere3(x,1.6,z+.29,.11,'#2d363d');break;
case'doppler':sphere3(x-.48,1.65,z,.17,'#ca5e5f');sphere3(x+.48,1.65,z,.15,'#5a9cbb');for(var q=0;q<3;q++){var pp=project3([x-.48,1.65,z],W,H);if(pp){ctx.beginPath();ctx.ellipse(pp.x,pp.y,12+q*10,8+q*7,0,0,Math.PI*2);ctx.strokeStyle='rgba(87,165,190,.65)';ctx.lineWidth=2;ctx.stroke();}}break;
case'prism':box3(x,1.65,z,.65,.72,.52,'#8873a4');line3([x-.8,1.45,z],[x+.8,1.95,z],'#d4a84e',2);break;
case'lens':line3([x-.75,1.4,z],[x+.75,1.4,z],'#bcc6ce',3);sphere3(x,1.65,z,.17,'#81becb');break;
case'mirror':box3(x,1.62,z,.12,.95,.75,'#9cb9c0');line3([x-.7,1.35,z],[x-.05,1.65,z],'#d7a24f',3);line3([x-.05,1.65,z],[x+.62,1.95,z],'#65c4d2',3);break;
case'slit':box3(x-.22,1.6,z,.13,.85,.7,'#303943');box3(x+.22,1.6,z,.13,.85,.7,'#303943');line3([x-.75,1.6,z],[x+.75,1.6,z],'#e1ba64',2);break;
case'spectrum':line3([x-.72,1.45,z],[x-.25,1.65,z],'#d3a14e',3);['#d75d5d','#e79b4d','#e3d16a','#72ae83','#5bb9c5','#6a84ca'].forEach(function(col,q){box3(x+.02+q*.14,1.52,z,.09,.55,.1,col);});break;
case'orbit':sphere3(x,1.65,z,.2,'#d9aa56');var pp=project3([x,1.65,z],W,H);if(pp){ctx.beginPath();ctx.ellipse(pp.x,pp.y,Math.max(7,28/(dz/8+1)),Math.max(3,8/(dz/8+1)),0,0,Math.PI*2);ctx.strokeStyle='#5e99b9';ctx.lineWidth=2;ctx.stroke();}break;
case'balance':line3([x-.6,1.7,z],[x+.6,1.7,z],'#7a8b92',5);line3([x,1.3,z],[x,1.85,z],'#7a8b92',5);box3(x-.45,1.33,z,.4,.1,.35,'#a6b0b4');box3(x+.45,1.33,z,.4,.1,.35,'#a6b0b4');sphere3(x-.45,1.49,z,.1,'#d6a14c');break;
default:box3(x,1.45,z,.9,.42,.65,['#4b91a4','#b78d56','#6d8392','#8a6da3','#4f9a87'][i%5]);sphere3(x+.35,1.78,z,.1,['#de9d51','#65b8c3','#b86a71'][i%3]);line3([x-.55,1.36,z],[x+.55,1.36,z],'#c6cfd1',2);}
// Aisle-facing instrumentation is appropriate to the experiment, not a repeated screen on every bench.
var panelX=x-e.side*.79;
if(['pressure','gas','ohm','series','parallel','bulb','capacitor'].indexOf(e.model)>=0){
 box3(panelX,1.60,z-.38,.10,.46,.78,'#263944');box3(panelX-e.side*.055,1.60,z-.38,.018,.31,.61,'#123d4c');
 line3([panelX-e.side*.068,1.70,z-.61],[panelX-e.side*.068,1.70,z-.15],'rgba(119,224,230,.9)',2);
 for(var led=0;led<3;led++)sphere3(panelX-e.side*.075,1.38,z-.58+led*.19,.028,['#62d79d','#e3b65e','#d97577'][led]);
}else if(['piston','watercolumn','tank','buoyancy','pipe','bernoulli','continuity'].indexOf(e.model)>=0){
 var gx=x-e.side*.72;box3(gx,1.62,z-.35,.10,.38,.38,'#263944');sphere3(gx-e.side*.06,1.65,z-.35,.13,'#d9e3e3');line3([gx-e.side*.08,1.65,z-.35],[gx-e.side*.18,1.72,z-.35],'#d97868',2);
}else if(['dynamometer','lever','balance','work','friction'].indexOf(e.model)>=0){
 var mx=x-e.side*.72;box3(mx,1.49,z-.36,.08,.22,.36,'#34434a');sphere3(mx-e.side*.055,1.58,z-.36,.10,'#e1e6e5');line3([mx-e.side*.065,1.58,z-.36],[mx-e.side*.14,1.64,z-.36],'#d97868',2);
}else if(['wave','speaker','doppler'].indexOf(e.model)>=0){
 box3(panelX,1.53,z-.34,.28,.22,.18,'#263944');for(var q=0;q<5;q++)line3([panelX-.11+q*.055,1.45,z-.44],[panelX-.11+q*.055,1.62,z-.44],q%2?'#64b8c5':'#c9a15b',2);
}else if(['prism','lens','mirror','slit','spectrum','orbit'].indexOf(e.model)>=0){
 line3([x-e.side*.85,1.48,z-.42],[x-e.side*.85,1.48,z+.42],'#a4b9c3',3);sphere3(x-e.side*.88,1.48,z,.055,'#e5c16d');
}
// Aisle-facing placards: show only the nearest/active label on phones, and prevent desktop overlaps.
var p=project3([e.side*2.35,1.92,z],W,H),mobileView=W<520;
var isNearest=nearest&&nearest.id===e.id,isActive=activeExperiment&&activeExperiment.id===e.id;
var labelAllowed=mobileView?(!!isNearest||!!isActive):(p&&p.z<15);
if(p&&labelAllowed){var tagW=clamp(1120/(p.z+8),mobileView?46:62,mobileView?76:108),tagH=clamp(245/(p.z+8),mobileView?13:15,mobileView?18:24);var collision=drawnStationTags.some(function(t){return Math.abs(t.x-p.x)<(t.w+tagW)*.48&&Math.abs(t.y-p.y)<(t.h+tagH)*.72;});if(!collision||isActive){ctx.fillStyle='rgba(15,29,39,.96)';ctx.fillRect(p.x-tagW/2,p.y-tagH/2,tagW,tagH);ctx.strokeStyle='rgba(124,205,206,.8)';ctx.lineWidth=1;ctx.strokeRect(p.x-tagW/2,p.y-tagH/2,tagW,tagH);if(logoImageReady){var lw=Math.min(tagH*.78,tagW*.20);ctx.fillStyle='#f8f8f5';ctx.fillRect(p.x-tagW/2+2,p.y-lw*.55,lw,lw);drawOfficialLogo(ctx,p.x-tagW/2+2,p.y-lw*.55,lw,lw);}ctx.fillStyle='#fff';ctx.font='bold '+clamp(112/(p.z+8),mobileView?6:7,mobileView?8:10)+'px Vazirmatn,AtrakOfflineArabic,Tahoma';ctx.textAlign='right';ctx.textBaseline='middle';ctx.fillText(String(i+1).padStart(2,'0')+' · '+e.title.slice(0,mobileView?10:16),p.x+tagW/2-3,p.y,tagW-19);drawnStationTags.push({x:p.x,y:p.y,w:tagW,h:tagH});}}
});
// Ceiling light pools, bench edge rails and a subtle selected-station cue.
for(var li=Math.floor(player.z/5)*5;li<Math.min(roomLength,player.z+32);li+=5){var lp=project3([0,4.24,li],W,H);if(lp){var glow=ctx.createRadialGradient(lp.x,lp.y,2,lp.x,lp.y,Math.max(28,Math.min(150,H/(lp.z+1)*1.25)));glow.addColorStop(0,'rgba(255,246,218,.24)');glow.addColorStop(1,'rgba(255,244,207,0)');ctx.fillStyle=glow;ctx.fillRect(lp.x-160,lp.y-160,320,320);}}
labStations.forEach(function(e){if(!activeExperiment||activeExperiment.id!==e.id)return;var p=project3([e.side*2.35,1.34,e.z],W,H);if(p){var rr=clamp(280/(p.z+1),8,26);ctx.beginPath();ctx.ellipse(p.x,p.y+rr*1.7,rr*1.9,rr*.55,0,0,Math.PI*2);ctx.strokeStyle='rgba(170,111,205,.94)';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='rgba(170,111,205,.09)';ctx.fill();}});
// A large Atrak identity panel on the far wall, aligned with the real 3D sign.
var rearBrand=project3([0,3.40,roomLength-.20],W,H);if(rearBrand&&rearBrand.z>FALLBACK_NEAR){var rf=H/(2*Math.tan(deg(labFov(W,H))/2))/rearBrand.z,rw=clamp(rf*4.05,42,W*.84),rh=clamp(rf*.82,16,92);ctx.save();ctx.translate(rearBrand.x,rearBrand.y);var rg=ctx.createLinearGradient(-rw/2,-rh/2,rw/2,rh/2);rg.addColorStop(0,'#142b40');rg.addColorStop(1,'#342c49');ctx.fillStyle=rg;ctx.strokeStyle='#d8b979';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(-rw/2,-rh/2,rw,rh,8);ctx.fill();ctx.stroke();if(logoImageReady){var rb=Math.min(rh*.82,rw*.15);ctx.fillStyle='#f8f8f5';ctx.strokeStyle='#d8bf86';ctx.lineWidth=1.2;ctx.beginPath();ctx.roundRect(-rw/2+5,-rb/2,rb,rb,Math.max(2,rb*.08));ctx.fill();ctx.stroke();drawOfficialLogo(ctx,-rw/2+6,-rb/2+1,rb-2,rb-2);}ctx.fillStyle='#fff';ctx.direction='rtl';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+clamp(rh*.40,7,23)+'px Vazirmatn,AtrakOfflineArabic,Tahoma';ctx.fillText('مدرسه آموزش از راه دور اترک',rw*.07,-rh*.03,rw*.78);ctx.fillStyle='#d8bf86';ctx.direction='ltr';ctx.font='bold '+clamp(rh*.15,5,10)+'px Vazirmatn,AtrakOfflineArabic,Tahoma';ctx.fillText('ATRAK DISTANCE LEARNING SCHOOL',rw*.07,rh*.32,rw*.76);ctx.restore();}
// Room depth highlights and soft vignette
var grad=ctx.createRadialGradient(W/2,H*.48,Math.min(W,H)*.18,W/2,H*.48,Math.max(W,H)*.82);grad.addColorStop(0,'rgba(0,0,0,0)');grad.addColorStop(1,'rgba(12,21,30,.24)');ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
}
function render(){if(fallbackActive&&fallbackCtx&&rendererReady){var now=performance.now();if(now-fallbackLastRender<34)return;fallbackLastRender=now;drawFallback();return;}if(!gl||!rendererReady)return;var eye=[player.x+Math.cos(player.yaw)*(player.sway||0),player.y+player.bob,player.z-Math.sin(player.yaw)*(player.sway||0)],cp=Math.cos(player.pitch),dir=[Math.sin(player.yaw)*cp,Math.sin(player.pitch),Math.cos(player.yaw)*cp],target=[eye[0]+dir[0],eye[1]+dir[1],eye[2]+dir[2]],vp=matMul(perspective(deg(labFov(canvas.clientWidth,canvas.clientHeight)),canvas.width/canvas.height,.055,82),lookAt(eye,target));gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);gl.uniformMatrix4fv(program.uVP,false,vp);gl.uniform3f(program.uEye,eye[0],eye[1],eye[2]);gl.uniform3f(program.uLight,-.42,.96,.30);gl.uniform3f(program.uFogColor,.70,.75,.75);gl.uniform1f(program.uFogFar,qualityProfile().fog);gl.uniform1f(program.uTime,simTime);gl.uniform1f(program.uExposure,graphicQuality==='cinematic'?1.12:graphicQuality==='ultra'?1.06:1.0);gl.uniform1f(program.uMicroDetail,graphicQuality==='cinematic'?1.0:graphicQuality==='ultra'?1.0:graphicQuality==='high'?.78:graphicQuality==='balanced'?.35:0.0);gl.uniform1f(program.uLightingTier,graphicQuality==='cinematic'?1.0:graphicQuality==='ultra'?1.0:graphicQuality==='high'?.90:graphicQuality==='balanced'?.52:.25);gl.uniform1i(program.uTexture,0);function drawOne(b){if(!b.isLive&&b.stationId&&activeExperiment&&b.stationId===activeExperiment.id)return;if(!b.isLive&&b.stationId){var st=stationLookup[b.stationId];if(st){var dx=st.stationX-player.x,dz=st.z-player.z;if(dx*dx+dz*dz>22*22)return;}}if(b.chunk){var chunkCenter=(b.chunk-1)*8+4;if(Math.abs(chunkCenter-player.z)>19)return;}gl.bindBuffer(gl.ARRAY_BUFFER,b.buffer);var stride=48;gl.vertexAttribPointer(attribs.position,3,gl.FLOAT,false,stride,0);gl.vertexAttribPointer(attribs.normal,3,gl.FLOAT,false,stride,12);gl.vertexAttribPointer(attribs.color,4,gl.FLOAT,false,stride,24);gl.vertexAttribPointer(attribs.uv,2,gl.FLOAT,false,stride,40);if(b.texture){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,b.texture);gl.uniform1f(program.uUseTexture,1);}else gl.uniform1f(program.uUseTexture,0);gl.drawArrays(gl.TRIANGLES,0,b.count);}for(var i=0;i<gpuBatches.length;i++)drawOne(gpuBatches[i]);for(var j=0;j<liveGpuBatches.length;j++)drawOne(liveGpuBatches[j]);if(gl.isContextLost&&gl.isContextLost())throw new Error('بافت گرافیکی مرورگر از دسترس خارج شد.');var glError=gl.getError();if(glError!==gl.NO_ERROR)throw new Error('خطای پردازش گرافیکی: '+glError);if(!glValidated){var sample=new Uint8Array(4);gl.readPixels(Math.floor(canvas.width/2),Math.floor(canvas.height/2),1,1,gl.RGBA,gl.UNSIGNED_BYTE,sample);if(sample[0]+sample[1]+sample[2]<12)throw new Error('خروجی گرافیکی خالی است.');glValidated=true;}}
function updateNearest(){if(!el('avlExperiment').hidden||approachTarget){el('avlNear').hidden=true;return;}var zone=clamp(Math.floor((player.z-5.2)/2.88)+1,1,20);el('avlPos').textContent=(player.x<0?'میز مکانیک و سیالات':'میز الکتریسیته و نورشناسی')+' · بخش '+nfmt(zone,0);var best=null,bestScore=1e9,bestD=1e9,fx=Math.sin(player.yaw),fz=Math.cos(player.yaw);labStations.forEach(function(e){var dx=e.side*2.25-player.x,dz=e.z-player.z,d=Math.hypot(dx,dz),dot=(dx*fx+dz*fz)/(d||1),score=d+(dot<0?3.5:0)+(1-dot)*.85;if(d<4.15&&dot>-.55&&score<bestScore){bestScore=score;bestD=d;best=e;}});nearest=best&&bestD<4.15?best:null;var box=el('avlNear');if(nearest){box.hidden=false;el('avlNearTitle').textContent=(EXP.indexOf(nearest)+1)+' · '+nearest.title;el('avlStatusText').textContent='کنار میز ایستاده‌ای · برای انجام آزمایش E را بزن';}else{box.hidden=true;if(worldStationsBuilt<worldStationsTotal&&worldStationsTotal>0)el('avlStatusText').textContent='آماده‌سازی تجهیزات · '+nfmt(worldStationsBuilt,0)+' از '+nfmt(worldStationsTotal,0);else el('avlStatusText').textContent=pointerLocked?'در راهرو قدم بزن و کنار یک میز توقف کن':'برای حرکت کلیک کن · W/A/S/D حرکت · Shift دویدن';}}
function shortestAngle(a,b){var d=(b-a+Math.PI)%(Math.PI*2);if(d<0)d+=Math.PI*2;return d-Math.PI;}
function updateApproach(dt){if(!approachTarget)return;var a=approachTarget;a.elapsed+=dt;var u=clamp(a.elapsed/a.duration,0,1),k=u*u*(3-2*u);player.x=a.fromX+(a.x-a.fromX)*k;player.z=a.fromZ+(a.z-a.fromZ)*k;player.yaw=a.fromYaw+shortestAngle(a.fromYaw,a.yaw)*k;player.pitch=a.fromPitch+(a.pitch-a.fromPitch)*k;player.vx=0;player.vz=0;player.bob=Math.sin(a.elapsed*18)*.018*(1-u);if(u>=1){approachTarget=null;player.bob=0;if(a.cameraOnly){updateCameraViewButtons();el('avlStatusText').textContent='نمای آزمایش تنظیم شد؛ دستگاه کامل روبه‌روی تو قرار دارد.';}else{openExp(a.experiment);}}}
function updatePlayer(dt){if(approachTarget){updateApproach(dt);return;}if(!el('avlStationDrawer').hidden||!el('avlHelp').hidden){player.vx=0;player.vz=0;player.bob*=Math.max(0,1-dt*10);player.sway*=Math.max(0,1-dt*10);return;}var f=(keys.KeyW||keys.ArrowUp||touchMove.forward?1:0)-(keys.KeyS||keys.ArrowDown||touchMove.back?1:0),r=(keys.KeyD||keys.ArrowRight||touchMove.right?1:0)-(keys.KeyA||keys.ArrowLeft||touchMove.left?1:0),mag=Math.hypot(f,r)||1;f/=mag;r/=mag;var run=!!(keys.ShiftLeft||keys.ShiftRight),speed=run?4.25:2.65;var tx=(Math.sin(player.yaw)*f+Math.cos(player.yaw)*r)*speed,tz=(Math.cos(player.yaw)*f-Math.sin(player.yaw)*r)*speed,accel=(f||r)?7.5:10;player.vx+=(tx-player.vx)*Math.min(1,dt*accel);player.vz+=(tz-player.vz)*Math.min(1,dt*accel);var oldX=player.x,oldZ=player.z;player.x=clamp(player.x+player.vx*dt,-2.08,2.08);player.z=clamp(player.z+player.vz*dt,1.15,roomLength-1.15);if(player.x!==oldX+player.vx*dt)player.vx=0;if(player.z!==oldZ+player.vz*dt)player.vz=0;var actual=Math.hypot(player.vx,player.vz),moveRatio=clamp(actual/4.25,0,1);if(actual>.12){player.bobPhase+=dt*(run?12.5:9.2);player.bob=Math.sin(player.bobPhase*2)*.042*moveRatio;player.sway=Math.sin(player.bobPhase)*.012*moveRatio;}else{player.bob*=Math.max(0,1-dt*7);player.sway*=Math.max(0,1-dt*7);}}


function frame(t){if(!opened)return;var dt=Math.min(.04,(t-lastTime)/1000||.016);lastTime=t;if(!activeExperiment||!simulationPaused)simTime+=dt;var animated=activeExperiment&&['track','ramp','tower','trajectory','friction','spring','pendulum','oscillator','energy','cart','collision','spinner','centripetal','orbit','lever','work','watercolumn','tank','buoyancy','pipe','bernoulli','calorimeter','heat','gas','circuit','series','parallel','bulb','charges','coulomb','capacitor','magnet','lorentz','wave','speaker','doppler','prism','lens','mirror','slit','spectrum','diffraction','photon'].indexOf(activeExperiment.model)>=0;if(!el('avlExperiment').hidden&&activeExperiment&&(liveMeshDirty||(animated&&!simulationPaused&&simTime-lastLiveMeshTime>.12))){if(gl&&rendererReady&&!fallbackActive){try{rebuildLiveRigBuffer();}catch(meshErr){toast('به‌روزرسانی وسیله ناموفق بود؛ نمای سازگار فعال است.');}}}updatePlayer(dt);updateNearest();try{render();}catch(err){activateFallback('خطای گرافیکی شناسایی شد؛ نمای سازگار فعال شد.');}raf=requestAnimationFrame(frame);}

function beginLoop(){if(raf)cancelAnimationFrame(raf);lastTime=performance.now();raf=requestAnimationFrame(frame);}
function stopLoop(){if(raf)cancelAnimationFrame(raf);raf=0;}
function toast(msg){var t=el('avlToast');t.textContent=msg;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(function(){t.classList.remove('show');},2500);}
function openExp(e){if(pointerLocked&&document.exitPointerLock)document.exitPointerLock();activeExperiment=e;simulationPaused=false;simTime=0;experimentViewMode=experimentViewMode||'threequarter';experimentValues={};e.params.forEach(function(p){experimentValues[p[0]]=p[5];});el('avlExperiment').hidden=false;el('avlNear').hidden=true;root.classList.add('avl-in-experiment');renderExp();updateCameraViewButtons();liveMeshDirty=true;if(gl&&rendererReady&&!fallbackActive)rebuildLiveRigBuffer();el('avlStatusText').textContent=pointerLocked?'آزمایش زنده است · WASD برای حرکت · ماوس برای نگاه · Esc برای آزادکردن نشانگر':'آزمایش زنده است · با WASD قدم بزن و روی فضای خالی بکش تا اطراف را ببینی.';}
function renderExp(){var e=activeExperiment;if(!e)return;el('avlExpToggle').textContent=simulationPaused?'▶':'Ⅱ';el('avlExpRunState').textContent=simulationPaused?'Ⅱ شبیه‌سازی متوقف':'● شبیه‌سازی زنده';el('avlExpCat').textContent=e.cat+' · آزمایش '+String(Math.max(1,EXP.findIndex(function(x){return x.id===e.id;})+1)).padStart(2,'0')+(e.isPlaced?' · میز سیار اترک':'');el('avlExpTitle').textContent=e.title;el('avlExpDesc').textContent=(e.isPlaced?'دستگاه در نقطهٔ انتخابی تو مستقر شده است؛ ':'')+'آزمایش بدون توقف اجرا می‌شود؛ هم‌زمان با WASD یا دکمه‌های جهت حرکت کن و با کشیدن ماوس یا انگشت، اطراف دستگاه را ببین. کنترل‌های آزمایش هم‌زمان در دسترس می‌مانند.';el('avlExpFormula').textContent=e.formula;el('avlExpControls').innerHTML=e.params.map(function(p){return `<label class="avl-fps-control"><span><b>${p[1]}</b><em id="avlVal-${p[0]}">${nfmt(experimentValues[p[0]],2)} ${p[6]}</em></span><input type="range" data-var="${p[0]}" min="${p[2]}" max="${p[3]}" step="${p[4]}" value="${experimentValues[p[0]]}"></label>`;}).join('');updateExpResults();}
function updateExpResults(){var e=activeExperiment;if(!e)return;var results=compute(e.id,experimentValues);el('avlExpResults').innerHTML=results.slice(0,3).map(function(r){return `<div class="avl-fps-live-readout"><small>${r.label}</small><b>${nfmt(r.value,3)}</b><em>${r.unit}</em></div>`;}).join('');e.params.forEach(function(p){var o=el('avlVal-'+p[0]);if(o)o.textContent=nfmt(experimentValues[p[0]],2)+' '+p[6];});liveMeshDirty=true;}
function drawChart(){var c=el('avlExpChart');if(!c||!activeExperiment)return;var ctx=c.getContext('2d'),w=c.width,h=c.height;ctx.clearRect(0,0,w,h);ctx.fillStyle='rgba(122,104,144,.06)';ctx.fillRect(0,0,w,h);ctx.strokeStyle='rgba(130,113,151,.22)';ctx.lineWidth=1;for(var i=1;i<5;i++){ctx.beginPath();ctx.moveTo(30,h*i/5);ctx.lineTo(w-15,h*i/5);ctx.stroke();}var e=activeExperiment,p=e.params[0],min=p[2],max=p[3],vals=[];for(var j=0;j<=60;j++){var v=Object.assign({},experimentValues);v[p[0]]=min+(max-min)*j/60;var out=compute(e.id,v)[0];vals.push(out&&isFinite(out.value)?out.value:0);}var mn=Math.min.apply(null,vals),mx=Math.max.apply(null,vals);if(Math.abs(mx-mn)<1e-9){mx=mn+1;}ctx.beginPath();vals.forEach(function(v,i){var x=30+(w-50)*i/60,y=h-22-(v-mn)/(mx-mn)*(h-45);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);});ctx.strokeStyle='#8c63ac';ctx.lineWidth=4;ctx.lineJoin='round';ctx.stroke();ctx.fillStyle='#8c63ac';ctx.font='16px Vazirmatn,AtrakOfflineArabic,Tahoma';ctx.textAlign='right';ctx.fillText('تغییر '+p[1],w-18,21);}
function drawVisual(){
var c=el('avlExpVisual');if(!c||!activeExperiment)return;var ctx=c.getContext('2d'),W=c.width,H=c.height,e=activeExperiment,v=experimentValues,dark=root.getAttribute('data-theme')==='dark';
var bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,dark?'#242235':'#f4f4f8');bg.addColorStop(1,dark?'#171a26':'#e7eef2');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
ctx.strokeStyle=dark?'rgba(181,170,210,.10)':'rgba(82,103,120,.11)';ctx.lineWidth=1;for(var x=0;x<W;x+=32){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}for(var y=0;y<H;y+=28){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
var ink=dark?'#e7e4f0':'#344250',muted=dark?'#a7a3b6':'#71808a',cyan='#51b9c9',gold='#d9a64e',red='#d96a6a',blue='#6a9ec5',green='#59a98b',violet='#9a78bd';
function line(x1,y1,x2,y2,col,w){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=col||ink;ctx.lineWidth=w||3;ctx.lineCap='round';ctx.stroke();}
function ball(x,y,r,col){var g=ctx.createRadialGradient(x-r*.35,y-r*.4,1,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.24,col);g.addColorStop(1,dark?'#303141':'#52606a');ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='rgba(20,30,40,.25)';ctx.stroke();}
function box(x,y,w,h,col){var g=ctx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,shade(col,1.12));g.addColorStop(1,shade(col,.72));ctx.fillStyle=g;ctx.fillRect(x,y,w,h);ctx.strokeStyle='rgba(24,36,45,.28)';ctx.strokeRect(x,y,w,h);}
function shade(hex,k){if(typeof hex!=='string'||hex.charAt(0)!=='#')return hex;var raw=hex.slice(1);if(raw.length===3)raw=raw.split('').map(function(c){return c+c;}).join('');var n=parseInt(raw,16);if(!isFinite(n))return hex;var r=Math.min(255,((n>>16)&255)*k),g=Math.min(255,((n>>8)&255)*k),b=Math.min(255,(n&255)*k);return 'rgb('+Math.round(r)+','+Math.round(g)+','+Math.round(b)+')';}
function arrow(x1,y1,x2,y2,col,label){line(x1,y1,x2,y2,col,3);var a=Math.atan2(y2-y1,x2-x1);ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x2-10*Math.cos(a-.45),y2-10*Math.sin(a-.45));ctx.lineTo(x2-10*Math.cos(a+.45),y2-10*Math.sin(a+.45));ctx.closePath();ctx.fillStyle=col;ctx.fill();if(label){ctx.fillStyle=col;ctx.font='bold 14px Vazirmatn,AtrakOfflineArabic,Tahoma';ctx.textAlign='center';ctx.fillText(label,(x1+x2)/2,(y1+y2)/2-10);}}
function label(t,x,y,col){ctx.fillStyle=col||ink;ctx.font='bold 15px Vazirmatn,AtrakOfflineArabic,Tahoma';ctx.textAlign='center';ctx.fillText(t,x,y);}
function spring(x1,x2,y,amp,col){var n=12,dx=(x2-x1)/n;ctx.beginPath();ctx.moveTo(x1,y);for(var i=1;i<n;i++)ctx.lineTo(x1+i*dx,y+(i%2?amp:-amp));ctx.lineTo(x2,y);ctx.strokeStyle=col;ctx.lineWidth=3;ctx.stroke();}
function base(){ctx.fillStyle=dark?'#444353':'#aab4bb';ctx.beginPath();ctx.moveTo(55,160);ctx.lineTo(575,160);ctx.lineTo(610,188);ctx.lineTo(25,188);ctx.closePath();ctx.fill();ctx.fillStyle=dark?'#606075':'#d6dbe0';ctx.fillRect(45,154,550,9);}
function tank(x,y,w,h,level){ctx.fillStyle=dark?'rgba(83,167,191,.13)':'rgba(83,167,191,.12)';ctx.fillRect(x,y,w,h);ctx.strokeStyle=dark?'#8aadb9':'#7b9ba8';ctx.lineWidth=3;ctx.strokeRect(x,y,w,h);ctx.fillStyle='rgba(66,167,197,.48)';ctx.fillRect(x+3,y+h*(1-level),w-6,h*level-3);}
function sinus(col,amp,cycles,phase){ctx.beginPath();for(var i=0;i<=100;i++){var xx=50+i*5.4,yy=105-Math.sin(i/100*cycles*Math.PI*2+phase)*amp;if(i===0)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy);}ctx.strokeStyle=col;ctx.lineWidth=4;ctx.stroke();}
base();
var result=compute(e.id,v),first=result&&result[0]?result[0].value:0;
switch(e.model){
case'track':case'ramp':case'block':case'friction':case'cart':case'collision':
 line(80,145,560,145,muted,2);if(e.id==='collision'){var u1=v.u1||6,u2=v.u2||0;box(190,105,46,34,blue);box(390,105,46,34,red);arrow(235,120,235+u1*8,120,blue,'u₁');arrow(390,95,390+u2*8,95,red,'u₂');label('برخورد دو جسم',320,55);}else{var pos=e.id==='motion'?80+clamp(v.s/100,0,1)*330:e.id==='acceleration'?100+clamp(v.v/50,0,1)*300:250;box(pos,105,70,38,e.id==='friction'?'#9b795a':blue);ball(pos+14,102,7,gold);arrow(pos+35,95,pos+105,95,e.id==='friction'?red:green,e.id==='friction'?'F اصطکاک':'حرکت');label(e.title,320,55);}break;
case'freefall':case'tower':
 line(205,42,205,158,muted,5);line(435,42,435,158,muted,5);line(205,42,435,42,muted,5);var yy=48+clamp(v.h/30,0,1)*88;ball(320,yy,14,gold);arrow(355,yy,355,150,red,'g');label('ارتفاع: '+(v.h||0)+' m',320,190);break;
case'projectile':
 line(65,154,575,154,muted,2);var va=deg(v.a),range=clamp(v.v*v.v*Math.sin(2*va)/v.g,0,110),hh=clamp(v.v*v.v*Math.sin(va)**2/(2*v.g),0,100);ctx.beginPath();for(var i=0;i<=60;i++){var t=i/60,x=90+t*440,y=152-Math.sin(Math.PI*t)*hh*.72;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.strokeStyle=cyan;ctx.lineWidth=4;ctx.stroke();ball(90,152,8,gold);ball(530,152,8,red);label('برد تقریبی: '+nfmt(result[0].value,2)+' m',320,38);break;
case'hooke':case'springosc':
 line(115,62,115,157,muted,8);var stretch=clamp((v.x||.08)*450,12,120);spring(123,365+stretch,112,12,cyan);box(365+stretch,91,60,42,gold);arrow(425+stretch,110,510+stretch,110,red,'F');label('کشش فنر',320,45);break;
case'pendulum':
 line(320,35,320,65,muted,5);var ang=.25,px=320+Math.sin(ang)*Math.min(130,(v.l||1)*90),py=65+Math.cos(ang)*Math.min(130,(v.l||1)*90);line(320,65,px,py,muted,3);ball(px,py,18,gold);line(230,65,410,65,muted,2);label('T = '+nfmt(result[0].value,3)+' s',320,190);break;
case'centripetal':case'orbit':
 ctx.beginPath();ctx.arc(320,108,e.id==='orbit'?70:58,0,Math.PI*2);ctx.strokeStyle=cyan;ctx.lineWidth=3;ctx.setLineDash([6,6]);ctx.stroke();ctx.setLineDash([]);var ang2=.6,rr=e.id==='orbit'?70:58;ball(320+Math.cos(ang2)*rr,108+Math.sin(ang2)*rr,14,gold);arrow(320+Math.cos(ang2)*rr,108+Math.sin(ang2)*rr,320+Math.cos(ang2)*rr*.68,108+Math.sin(ang2)*rr*.68,red,'F');label(e.id==='orbit'?'مدار دایره‌ای':'حرکت دایره‌ای',320,35);break;
case'energy':
 box(180,135,280,14,muted);box(205,90,75,45,'#9b795a');box(385,55,75,80,'#9b795a');ball(240,78,13,gold);arrow(480,130,480,55,green,'h');label('Eₚ = m g h',320,35);break;
case'torque':case'lever':case'balance':
 line(140,126,500,126,muted,7);box(295,125,50,45,'#89969c');if(e.model==='balance'){box(170,92,70,15,blue);box(400,92,70,15,red);line(205,107,205,126,muted,2);line(435,107,435,126,muted,2);}else{arrow(180,80,180,120,red,'F');arrow(465,120,465,78,green,'τ');}label(e.title,320,42);break;
case'pressure':case'piston':
 tank(225,48,190,110,.48);box(220,48,200,16,muted);arrow(320,20,320,46,red,'F');label('P = F / A',320,190);break;
case'hydrostatic':case'buoyancy':
 tank(210,36,220,128,.66);if(e.model==='buoyancy'){box(282,94,80,35,gold);arrow(322,92,322,48,green,'Fᵦ');arrow(375,74,375,130,red,'W');}else{arrow(455,48,455,150,blue,'h');}label(e.title,320,23);break;
case'continuity':case'bernoulli':case'pipe':
 line(70,80,200,80,cyan,24);line(200,80,265,90,cyan,14);line(265,90,375,90,cyan,12);line(375,90,440,80,cyan,14);line(440,80,570,80,cyan,24);for(var q=0;q<4;q++)arrow(95+q*125,118,145+q*125,118,green,'');label(e.id==='bernoulli'?'فشار و سرعت جریان':'پیوستگی جریان',320,42);break;
case'heat':case'thermal':case'thermalrod':case'calorimeter':
 tank(230,50,180,112,.58);ball(320,110,13,red);line(430,62,430,143,red,8);ctx.fillStyle=red;ctx.beginPath();ctx.arc(430,145,11,0,Math.PI*2);ctx.fill();label('ΔT = '+(v.t||0)+' K',320,28);break;
case'gas':
 tank(245,55,150,100,.42);box(238,53,164,14,muted);arrow(320,20,320,48,red,'P');line(270,110,370,110,cyan,2);label('PV = nRT',320,190);break;
case'ohm':case'electricpower':case'series':case'parallel':case'circuit':case'bulb':
 ctx.strokeStyle=green;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(155,70);ctx.lineTo(485,70);ctx.lineTo(485,145);ctx.lineTo(155,145);ctx.closePath();ctx.stroke();box(145,82,24,52,'#d7a64e');box(470,90,30,36,'#748b98');if(e.model==='parallel'){line(300,70,300,145,blue,3);line(365,70,365,145,blue,3);box(280,95,40,20,red);box(345,95,40,20,gold);}else{box(285,57,65,26,red);}ball(400,70,9,'#f3d37b');arrow(170,40,280,40,cyan,'I');label(e.title,320,190);break;
case'coulomb':case'charges':
 ball(230,104,28,red);ball(410,104,28,blue);label('+',230,110,'#fff');label('−',410,110,'#fff');line(258,104,382,104,muted,2);arrow(270,67,350,67,green,'F');label('r = '+nfmt(v.r,2)+' m',320,175);break;
case'capacitor':
 box(260,50,18,112,blue);box(362,50,18,112,red);for(var q=0;q<5;q++){ball(290+q*13,75,4,cyan);ball(290+q*13,130,4,cyan);}label('انرژی ذخیره‌شده در میدان',320,190);break;
case'lorentz':case'magnet':
 box(180,72,65,65,red);box(395,72,65,65,blue);label('N',212,110,'#fff');label('S',427,110,'#fff');for(var q=0;q<3;q++){ctx.beginPath();ctx.arc(320,105,42+q*20,Math.PI*1.1,Math.PI*1.9);ctx.strokeStyle=cyan;ctx.lineWidth=2;ctx.stroke();}arrow(320,145,370,105,gold,'F');break;
case'wave':case'speaker':case'doppler':case'sound':
 sinus(cyan,clamp((v.a||v.f||20)*.4,14,45),4,e.id==='doppler'?.6:0);if(e.model==='speaker'){ball(95,105,26,muted);for(var q=0;q<3;q++){ctx.beginPath();ctx.arc(95,105,42+q*24,-.75,.75);ctx.strokeStyle=cyan;ctx.stroke();}}else if(e.model==='doppler'){ball(235,105,13,red);ball(470,105,13,blue);}label(e.title,320,34);break;
case'snell':case'prism':case'lens':case'mirror':case'diffraction':case'spectrum':case'photon':
 line(70,145,570,145,muted,2);if(e.model==='spectrum'){['#d95055','#e58b48','#e3c75e','#65a879','#56aabf','#697cc4'].forEach(function(col,q){box(255+q*23,85,19,60,col);});}else if(e.model==='lens'){ctx.beginPath();ctx.ellipse(320,105,23,70,0,0,Math.PI*2);ctx.fillStyle='rgba(93,177,200,.22)';ctx.fill();ctx.strokeStyle=cyan;ctx.lineWidth=3;ctx.stroke();line(80,105,560,105,gold,2);line(320,45,320,165,muted,1);}else if(e.model==='mirror'){box(315,38,12,130,'#91aab3');line(130,145,315,95,red,3);line(315,95,500,45,cyan,3);}else{line(90,145,280,90,gold,4);box(290,68,70,70,'#8f79b7');line(360,90,550,145,cyan,4);}label(e.title,320,25);break;
default:
 box(250,70,140,80,violet);ball(320,55,14,gold);label(e.title,320,185);
}
ctx.fillStyle=muted;ctx.font='11px Vazirmatn,AtrakOfflineArabic,Tahoma';ctx.textAlign='right';ctx.fillText('مدل دیداری آموزشی · تغییر متغیرها، نتیجه را به‌روز می‌کند',W-14,H-9);
}

function showStations(filter){var list=el('avlStationItems'),s=(filter||'').trim();var html='';EXP.forEach(function(e,i){if(s&&!((e.title+' '+e.cat).includes(s)))return;html+=`<button type="button" class="avl-fps-station-item" data-goto="${e.id}"><span class="avl-fps-station-number">${String(i+1).padStart(2,'0')}</span><span><b>${e.title}</b><small>${e.cat} · ${stationPickMode==='deploy'?'استقرار در محل فعلی':'ایستگاه '+(e.side<0?'سمت چپ':'سمت راست')}</small></span><i>›</i></button>`;});list.innerHTML=html||'<div class="avl-fps-empty">آزمایشی پیدا نشد.</div>';}
function openDeployPicker(){if(!el('avlExperiment').hidden)return;deployAnchor={x:player.x,z:player.z,yaw:player.yaw,pitch:player.pitch};stationPickMode='deploy';el('avlDrawerTitle').textContent='انتخاب آزمایش برای استقرار در همین نقطه';el('avlStationDrawer').hidden=false;showStations('');el('avlStationSearch').value='';el('avlStationSearch').focus();el('avlStatusText').textContent='در همین نقطه ایستاده‌ای؛ یک آزمایش را انتخاب کن تا میز آن روبه‌رویت قرار بگیرد.';}
function deployExperimentAtCurrentSpot(exp){var a=deployAnchor||{x:player.x,z:player.z,yaw:player.yaw,pitch:player.pitch},yaw=a.yaw,sx=a.x,sz=a.z,halfX=1.14,halfZ=.84,dist=1.52;for(var pass=0;pass<3;pass++){halfX=Math.abs(Math.cos(yaw))*1.14+Math.abs(Math.sin(yaw))*.84;halfZ=Math.abs(Math.sin(yaw))*1.14+Math.abs(Math.cos(yaw))*.84;dist=halfZ+.62;sx=clamp(a.x+Math.sin(yaw)*dist,-2.08+halfX+.06,2.08-halfX-.06);sz=clamp(a.z+Math.cos(yaw)*dist,1.15+halfZ+.12,roomLength-1.15-halfZ-.12);var vx=sx-a.x,vz=sz-a.z;if(Math.hypot(vx,vz)>.25)yaw=Math.atan2(vx,vz);}var side=sx<0?-1:1,placed=Object.assign({},exp,{side:side,stationX:sx,z:sz,isPlaced:true,placementYaw:yaw,cameraX:a.x,cameraZ:a.z,cameraYaw:yaw,cameraPitch:clamp(a.pitch,-.22,.04)});deployAnchor=null;stationPickMode='fixed';el('avlStationDrawer').hidden=true;player.x=a.x;player.z=a.z;player.yaw=yaw;player.pitch=clamp(a.pitch,-.22,.04);player.vx=0;player.vz=0;openExp(placed);el('avlStatusText').textContent='میز سیار اترک در محل توقف تو مستقر شد؛ دستگاه جلوی چشم قرار گرفته است.';}

function experimentCameraPose(e,mode){
 if(e.isPlaced){var back=mode==='wide'?.52:mode==='close'?-.18:.18,ang=e.cameraYaw||0;return{x:e.cameraX-Math.sin(ang)*back,z:e.cameraZ-Math.cos(ang)*back,yaw:ang+(mode==='threequarter'?.08:0),pitch:clamp((e.cameraPitch||0)+(mode==='wide'?.025:mode==='close'?-.018:0),-.35,.10)};}
 var side=e.side||1,stationX=e.stationX||side*3.35,back=mode==='wide'?4.10:mode==='close'?1.95:3.05;
 var tx=side*(mode==='close'?2.00:1.88),tz=clamp(e.z-back,1.25,roomLength-2.35);
 var targetZ=e.z+.04,targetY=mode==='wide'?1.50:1.42,dx=stationX-tx,dz=targetZ-tz;
 var horizontal=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz),pitch=clamp(Math.atan2(targetY-player.y,horizontal),-.30,.06);
 return{x:tx,z:tz,yaw:yaw,pitch:pitch};
}
function updateCameraViewButtons(){
 var ids={threequarter:'avlViewThreeQuarter',wide:'avlViewWide',close:'avlViewClose'};
 Object.keys(ids).forEach(function(mode){var b=el(ids[mode]);if(b){b.classList.toggle('is-active',experimentViewMode===mode);b.setAttribute('aria-pressed',experimentViewMode===mode?'true':'false');}});
}
function moveExperimentCamera(mode){if(!activeExperiment||!mode)return;experimentViewMode=mode;var pose=experimentCameraPose(activeExperiment,mode),dist=Math.hypot(pose.x-player.x,pose.z-player.z);approachTarget={cameraOnly:true,fromX:player.x,fromZ:player.z,fromYaw:player.yaw,fromPitch:player.pitch,x:pose.x,z:pose.z,yaw:pose.yaw,pitch:pose.pitch,elapsed:0,duration:clamp(dist/5.5,.42,.95)};player.vx=0;player.vz=0;updateCameraViewButtons();}
function goToStation(e){experimentViewMode='threequarter';var pose=experimentCameraPose(e,experimentViewMode),dist=Math.hypot(pose.x-player.x,pose.z-player.z);approachTarget={experiment:e,fromX:player.x,fromZ:player.z,fromYaw:player.yaw,fromPitch:player.pitch,x:pose.x,z:pose.z,yaw:pose.yaw,pitch:pose.pitch,elapsed:0,duration:clamp(dist/3.7,.78,2.15)};player.vx=0;player.vz=0;el('avlStationDrawer').hidden=true;el('avlStatusText').textContent='در حال نزدیک‌شدن از زاویهٔ سه‌ربع به میز '+e.title+'…';}
function interact(){if(nearest)goToStation(nearest);else openDeployPicker();}
function doAction(e){var go=e.target.closest('[data-goto]');if(go){var id=go.getAttribute('data-goto'),st=EXP.find(function(x){return x.id===id;});if(st){if(stationPickMode==='deploy')deployExperimentAtCurrentSpot(st);else goToStation(st);}return;}}
function closeExperiment(){if(el('avlExperiment').hidden)return;approachTarget=null;el('avlExperiment').hidden=true;root.classList.remove('avl-in-experiment');simulationPaused=false;activeExperiment=null;deployAnchor=null;stationPickMode='fixed';liveMeshDirty=false;liveGpuBatches.forEach(function(b){try{gl&&gl.deleteBuffer(b.buffer);}catch(e){}});liveGpuBatches=[];updateNearest();}
function bind(){
el('avlClose').addEventListener('click',close);el('avlBack').addEventListener('click',function(){close();if(window.AtrakMathToolbox)window.AtrakMathToolbox.open();});
el('avlListBtn').addEventListener('click',function(){stationPickMode='fixed';deployAnchor=null;el('avlDrawerTitle').textContent='فهرست ایستگاه‌های ثابت';el('avlStationDrawer').hidden=!el('avlStationDrawer').hidden;if(!el('avlStationDrawer').hidden){showStations('');el('avlStationSearch').focus();}});el('avlDeployHere').addEventListener('click',openDeployPicker);el('avlListClose').addEventListener('click',function(){el('avlStationDrawer').hidden=true;stationPickMode='fixed';deployAnchor=null;});el('avlQualityBtn').addEventListener('click',function(){el('avlQualityPanel').hidden=!el('avlQualityPanel').hidden;});el('avlQualitySelect').addEventListener('change',function(){setGraphicQuality(this.value);});el('avlStationSearch').addEventListener('input',function(){showStations(this.value);});el('avlHelpBtn').addEventListener('click',function(){el('avlHelp').hidden=false;});el('avlHelpClose').addEventListener('click',function(){el('avlHelp').hidden=true;});
el('avlInteract').addEventListener('click',interact);el('avlMobileAction').addEventListener('click',interact);
el('avlExpClose').addEventListener('click',closeExperiment);el('avlExpDone').addEventListener('click',closeExperiment);el('avlViewThreeQuarter').addEventListener('click',function(){moveExperimentCamera('threequarter');});el('avlViewWide').addEventListener('click',function(){moveExperimentCamera('wide');});el('avlViewClose').addEventListener('click',function(){moveExperimentCamera('close');});
el('avlExpToggle').addEventListener('click',function(){if(!activeExperiment)return;simulationPaused=!simulationPaused;el('avlExpToggle').textContent=simulationPaused?'▶':'Ⅱ';el('avlExpToggle').setAttribute('aria-label',simulationPaused?'ادامهٔ شبیه‌سازی':'توقف شبیه‌سازی');el('avlExpRunState').textContent=simulationPaused?'Ⅱ شبیه‌سازی متوقف':'● شبیه‌سازی زنده';if(!simulationPaused)lastTime=performance.now();});
el('avlExpStep').addEventListener('click',function(){if(!activeExperiment)return;simulationPaused=true;simTime+=.12;el('avlExpToggle').textContent='▶';el('avlExpRunState').textContent='Ⅱ شبیه‌سازی متوقف';liveMeshDirty=true;try{rebuildLiveRigBuffer();}catch(e){toast('گام آزمایش به‌روزرسانی نشد.');}});
el('avlExpReset').addEventListener('click',function(){if(activeExperiment){activeExperiment.params.forEach(function(p){experimentValues[p[0]]=p[5];});simTime=0;simulationPaused=false;el('avlExpToggle').textContent='Ⅱ';el('avlExpRunState').textContent='● شبیه‌سازی زنده';renderExp();liveMeshDirty=true;}});
root.addEventListener('input',function(e){var k=e.target.getAttribute('data-var');if(k&&activeExperiment){experimentValues[k]=Number(e.target.value);updateExpResults();liveMeshDirty=true;if(gl&&rendererReady&&!fallbackActive)rebuildLiveRigBuffer();}});
root.addEventListener('click',doAction);
root.querySelectorAll('[data-move]').forEach(function(b){b.addEventListener('pointerdown',function(e){e.preventDefault();touchMove[b.getAttribute('data-move')]=true;b.setPointerCapture&&b.setPointerCapture(e.pointerId);});['pointerup','pointercancel','lostpointercapture'].forEach(function(ev){b.addEventListener(ev,function(){touchMove[b.getAttribute('data-move')]=false;});});});
canvas.addEventListener('click',function(){if(activeExperiment){el('avlStatusText').textContent='آزمایش بدون توقف اجرا می‌شود · WASD حرکت · روی فضای خالی بکش تا نگاه کنی؛ کنترل‌های آزمایش در دسترس می‌مانند.';return;}if(!('ontouchstart'in window)&&canvas.requestPointerLock){try{var request=canvas.requestPointerLock();if(request&&request.catch)request.catch(function(){toast('برای نگاه با ماوس، روی فضای آزمایشگاه کلیک و بکش.');});}catch(e){toast('کنترل ماوس در این مرورگر در دسترس نیست؛ از WASD و کشیدن تصویر استفاده کن.');}}else{toast('از کلیدهای جهت برای حرکت و کشیدن صفحه برای نگاه استفاده کن.');}});
document.addEventListener('pointerlockchange',function(){pointerLocked=document.pointerLockElement===canvas;if(pointerLocked&&!activeExperiment){el('avlStatusText').textContent='کنترل ماوس فعال است · W/A/S/D حرکت · E ورود به آزمایش';}else if(activeExperiment){el('avlStatusText').textContent='آزمایش زنده است · هم‌زمان حرکت کن و با کشیدن فضای خالی نگاهت را بچرخان.';}});
document.addEventListener('mousemove',function(e){if(pointerLocked){player.yaw+=e.movementX*.0021;player.pitch=clamp(player.pitch-e.movementY*.0018,-1.15,1.15);}});
canvas.addEventListener('pointerdown',function(e){if(pointerLocked)return;dragLook={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture&&canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',function(e){if(dragLook&&dragLook.id===e.pointerId){var dx=e.clientX-dragLook.x,dy=e.clientY-dragLook.y;dragLook.x=e.clientX;dragLook.y=e.clientY;player.yaw+=dx*.006;player.pitch=clamp(player.pitch-dy*.004,-1.15,1.15);}});['pointerup','pointercancel','lostpointercapture'].forEach(function(ev){canvas.addEventListener(ev,function(){dragLook=null;});});
document.addEventListener('keydown',function(e){if(!opened)return;var rangeFocused=e.target&&e.target.tagName==='INPUT'&&e.target.type==='range';if(e.target&&(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))&&e.key!=='Escape'&&!rangeFocused)return;if(rangeFocused&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))return;if(e.key==='Escape'){if(pointerLocked){document.exitPointerLock();e.preventDefault();return;}if(!el('avlExperiment').hidden){closeExperiment();e.preventDefault();return;}close();return;}if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&el('avlStationDrawer').hidden&&el('avlHelp').hidden){keys[e.code]=true;e.preventDefault();}if(e.code==='KeyE'&&el('avlExperiment').hidden){interact();e.preventDefault();}if(e.code==='KeyP'&&el('avlExperiment').hidden){openDeployPicker();e.preventDefault();}});document.addEventListener('keyup',function(e){keys[e.code]=false;});window.addEventListener('blur',function(){keys={};touchMove={forward:false,back:false,left:false,right:false};});
window.addEventListener('resize',resize);window.addEventListener('orientationchange',function(){setTimeout(resize,120);});
}
function init(){prepareStations();createMarkup();bind();el('avlQualitySelect').value=graphicQuality;el('avlQualityBtn').textContent='گرافیک: '+qualityProfile().label;}
function themeSync(){if(!root)return;var d=document.documentElement,b=document.body,t=(d.getAttribute('data-theme')||(b&&b.getAttribute('data-theme'))||(b&&b.classList.contains('dark-mode')?'dark':'light')||'light').toLowerCase();root.setAttribute('data-theme',t==='dark'?'dark':'light');root.style.colorScheme=t==='dark'?'dark':'light';}
function open(){if(!root)init();themeSync();previousOverflow=document.body.style.overflow;opened=true;el('avlStationDrawer').hidden=true;el('avlHelp').hidden=true;el('avlExperiment').hidden=true;overlay.classList.add('is-open');overlay.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';document.body.classList.add('atrak-virtual-lab-open');if(!rendererReady){try{initGL();}catch(e){activateFallback('راه‌اندازی سه‌بعدی کامل نشد؛ نمای سازگار آزمایشگاه فعال است.');}}else{resize();scheduleStationBuild();}beginLoop();setTimeout(function(){canvas.focus();},60);}
function close(){if(!opened)return;opened=false;approachTarget=null;stopLoop();if(pointerLocked&&document.exitPointerLock)document.exitPointerLock();overlay.classList.remove('is-open');overlay.setAttribute('aria-hidden','true');document.body.style.overflow=previousOverflow;document.body.classList.remove('atrak-virtual-lab-open');}
window.addEventListener('pagehide',stopLoop);var themeObserver=new MutationObserver(function(){if(opened)themeSync();});themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});if(document.body)themeObserver.observe(document.body,{attributes:true,attributeFilter:['data-theme','class']});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.AtrakVirtualLab={open:open,close:close,selectStation:function(id){var e=EXP.find(function(x){return x.id===id;});if(e)goToStation(e);},experiments:EXP};
})();


//# sourceURL=atrak-virtual-lab.js