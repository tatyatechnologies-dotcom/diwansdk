/* Built by scripts/legacy/build.mjs from core.js and panel.js for old Android WebViews. Do not edit by hand. */
(function(){var gy=Object.create;var fo=Object.defineProperty;var yy=Object.getOwnPropertyDescriptor;var Sy=Object.getOwnPropertyNames;var Oy=Object.getPrototypeOf,by=Object.prototype.hasOwnProperty;var u=function(r,e){return function(){return e||r((e={exports:{}}).exports,e),e.exports}};var Ey=function(r,e,t,a){if(e&&typeof e=="object"||typeof e=="function")for(var i=Sy(e),n=0,o=i.length,s;n<o;n++)s=i[n],!by.call(r,s)&&s!==t&&fo(r,s,{get:function(v){return e[v]}.bind(null,s),enumerable:!(a=yy(e,s))||a.enumerable});return r};var q=function(r,e,t){return t=r!=null?gy(Oy(r)):{},Ey(e||!r||!r.__esModule?fo(t,"default",{value:r,enumerable:!0}):t,r)};var m=u(function(Fa,po){"use strict";var ce=function(r){return r&&r.Math===Math&&r};po.exports=ce(typeof globalThis=="object"&&globalThis)||ce(typeof window=="object"&&window)||ce(typeof self=="object"&&self)||ce(typeof global=="object"&&global)||ce(typeof Fa=="object"&&Fa)||function(){return this}()||Function("return this")()});var O=u(function($j,ho){"use strict";ho.exports=function(r){try{return!!r()}catch(e){return!0}}});var w=u(function(Mj,qo){"use strict";var my=O();qo.exports=!my(function(){return Object.defineProperty({},1,{get:function(){return 7}})[1]!==7})});var le=u(function(Bj,go){"use strict";var Iy=O();go.exports=!Iy(function(){var r=function(){}.bind();return typeof r!="function"||r.hasOwnProperty("prototype")})});var I=u(function(kj,yo){"use strict";var Ty=le(),ft=Function.prototype.call;yo.exports=Ty?ft.bind(ft):function(){return ft.apply(ft,arguments)}});var fe=u(function(bo){"use strict";var So={}.propertyIsEnumerable,Oo=Object.getOwnPropertyDescriptor,Ry=Oo&&!So.call({1:2},1);bo.f=Ry?function(e){var t=Oo(this,e);return!!t&&t.enumerable}:So});var hr=u(function(Kj,Eo){"use strict";Eo.exports=function(r,e){return{enumerable:!(r&1),configurable:!(r&2),writable:!(r&4),value:e}}});var b=u(function(Wj,To){"use strict";var mo=le(),Io=Function.prototype,La=Io.call,xy=mo&&Io.bind.bind(La,La);To.exports=mo?xy:function(r){return function(){return La.apply(r,arguments)}}});var X=u(function(Hj,xo){"use strict";var Ro=b(),Py=Ro({}.toString),wy=Ro("".slice);xo.exports=function(r){return wy(Py(r),8,-1)}});var pt=u(function(Vj,Po){"use strict";var Cy=b(),_y=O(),Ay=X(),Ua=Object,Ny=Cy("".split);Po.exports=_y(function(){return!Ua("z").propertyIsEnumerable(0)})?function(r){return Ay(r)==="String"?Ny(r,""):Ua(r)}:Ua});var pe=u(function(Jj,wo){"use strict";wo.exports=function(r){return r==null}});var G=u(function(Yj,Co){"use strict";var jy=pe(),Dy=TypeError;Co.exports=function(r){if(jy(r))throw new Dy("Can't call method on "+r);return r}});var Q=u(function(zj,_o){"use strict";var Fy=pt(),Ly=G();_o.exports=function(r){return Fy(Ly(r))}});var x=u(function(Xj,Ao){"use strict";var $a=typeof document=="object"&&document.all;Ao.exports=typeof $a=="undefined"&&$a!==void 0?function(r){return typeof r=="function"||r===$a}:function(r){return typeof r=="function"}});var C=u(function(Qj,No){"use strict";var Uy=x();No.exports=function(r){return typeof r=="object"?r!==null:Uy(r)}});var k=u(function(Zj,jo){"use strict";var Ma=m(),$y=x(),My=function(r){return $y(r)?r:void 0};jo.exports=function(r,e){return arguments.length<2?My(Ma[r]):Ma[r]&&Ma[r][e]}});var qr=u(function(rD,Do){"use strict";var By=b();Do.exports=By({}.isPrototypeOf)});var Ur=u(function(eD,Uo){"use strict";var ky=m(),Fo=ky.navigator,Lo=Fo&&Fo.userAgent;Uo.exports=Lo?String(Lo):""});var de=u(function(tD,Ko){"use strict";var Go=m(),Ba=Ur(),$o=Go.process,Mo=Go.Deno,Bo=$o&&$o.versions||Mo&&Mo.version,ko=Bo&&Bo.v8,Z,dt;ko&&(Z=ko.split("."),dt=Z[0]>0&&Z[0]<4?1:+(Z[0]+Z[1]));!dt&&Ba&&(Z=Ba.match(/Edge\/(\d+)/),(!Z||Z[1]>=74)&&(Z=Ba.match(/Chrome\/(\d+)/),Z&&(dt=+Z[1])));Ko.exports=dt});var gr=u(function(aD,Ho){"use strict";var Wo=de(),Gy=O(),Ky=m(),Wy=Ky.String;Ho.exports=!!Object.getOwnPropertySymbols&&!Gy(function(){var r=Symbol("symbol detection");return!Wy(r)||!(Object(r)instanceof Symbol)||!Symbol.sham&&Wo&&Wo<41})});var ka=u(function(iD,Vo){"use strict";var Hy=gr();Vo.exports=Hy&&!Symbol.sham&&typeof Symbol.iterator=="symbol"});var he=u(function(nD,Jo){"use strict";var Vy=k(),Jy=x(),Yy=qr(),zy=ka(),Xy=Object;Jo.exports=zy?function(r){return typeof r=="symbol"}:function(r){var e=Vy("Symbol");return Jy(e)&&Yy(e.prototype,Xy(r))}});var $r=u(function(uD,Yo){"use strict";var Qy=String;Yo.exports=function(r){try{return Qy(r)}catch(e){return"Object"}}});var H=u(function(oD,zo){"use strict";var Zy=x(),rS=$r(),eS=TypeError;zo.exports=function(r){if(Zy(r))return r;throw new eS(rS(r)+" is not a function")}});var sr=u(function(sD,Xo){"use strict";var tS=H(),aS=pe();Xo.exports=function(r,e){var t=r[e];return aS(t)?void 0:tS(t)}});var Ha=u(function(vD,Qo){"use strict";var Ga=I(),Ka=x(),Wa=C(),iS=TypeError;Qo.exports=function(r,e){var t,a;if(e==="string"&&Ka(t=r.toString)&&!Wa(a=Ga(t,r))||Ka(t=r.valueOf)&&!Wa(a=Ga(t,r))||e!=="string"&&Ka(t=r.toString)&&!Wa(a=Ga(t,r)))return a;throw new iS("Can't convert object to primitive value")}});var F=u(function(cD,Zo){"use strict";Zo.exports=!1});var ht=u(function(lD,es){"use strict";var rs=m(),nS=Object.defineProperty;es.exports=function(r,e){try{nS(rs,r,{value:e,configurable:!0,writable:!0})}catch(t){rs[r]=e}return e}});var qt=u(function(fD,is){"use strict";var uS=F(),oS=m(),sS=ht(),ts="__core-js_shared__",as=is.exports=oS[ts]||sS(ts,{});(as.versions||(as.versions=[])).push({version:"3.51.0",mode:uS?"pure":"global",copyright:"\xA9 2013\u20132025 Denis Pushkarev (zloirock.ru), 2025\u20132026 CoreJS Company (core-js.io). All rights reserved.",license:"https://github.com/zloirock/core-js/blob/v3.51.0/LICENSE",source:"https://github.com/zloirock/core-js"})});var Ir=u(function(pD,us){"use strict";var ns=qt(),vS=Object.create||Object;us.exports=function(r,e){return ns[r]||(ns[r]=e||vS(null))}});var V=u(function(dD,os){"use strict";var cS=G(),lS=Object;os.exports=function(r){return lS(cS(r))}});var _=u(function(hD,ss){"use strict";var fS=b(),pS=V(),dS=fS({}.hasOwnProperty);ss.exports=Object.hasOwn||function(e,t){return dS(pS(e),t)}});var qe=u(function(qD,vs){"use strict";var hS=b(),qS=0,gS=Math.random(),yS=hS(1.1.toString);vs.exports=function(r){return"Symbol("+(r===void 0?"":r)+")_"+yS(++qS+gS,36)}});var T=u(function(gD,ls){"use strict";var SS=m(),OS=Ir(),cs=_(),bS=qe(),ES=gr(),mS=ka(),Mr=SS.Symbol,Va=OS("wks"),IS=mS?Mr.for||Mr:Mr&&Mr.withoutSetter||bS;ls.exports=function(r){return cs(Va,r)||(Va[r]=ES&&cs(Mr,r)?Mr[r]:IS("Symbol."+r)),Va[r]}});var hs=u(function(yD,ds){"use strict";var TS=I(),fs=C(),ps=he(),RS=sr(),xS=Ha(),PS=T(),wS=TypeError,CS=PS("toPrimitive");ds.exports=function(r,e){if(!fs(r)||ps(r))return r;var t=RS(r,CS),a;if(t){if(e===void 0&&(e="default"),a=TS(t,r,e),!fs(a)||ps(a))return a;throw new wS("Can't convert object to primitive value")}return e===void 0&&(e="number"),xS(r,e)}});var gt=u(function(SD,qs){"use strict";var _S=hs(),AS=he();qs.exports=function(r){var e=_S(r,"string");return AS(e)?e:e+""}});var ge=u(function(OD,ys){"use strict";var NS=m(),gs=C(),Ja=NS.document,jS=gs(Ja)&&gs(Ja.createElement);ys.exports=function(r){return jS?Ja.createElement(r):{}}});var Ya=u(function(bD,Ss){"use strict";var DS=w(),FS=O(),LS=ge();Ss.exports=!DS&&!FS(function(){return Object.defineProperty(LS("div"),"a",{get:function(){return 7}}).a!==7})});var Br=u(function(bs){"use strict";var US=w(),$S=I(),MS=fe(),BS=hr(),kS=Q(),GS=gt(),KS=_(),WS=Ya(),Os=Object.getOwnPropertyDescriptor;bs.f=US?Os:function(e,t){if(e=kS(e),t=GS(t),WS)try{return Os(e,t)}catch(a){}if(KS(e,t))return BS(!$S(MS.f,e,t),e[t])}});var za=u(function(mD,Es){"use strict";var HS=w(),VS=O();Es.exports=HS&&VS(function(){return Object.defineProperty(function(){},"prototype",{value:42,writable:!1}).prototype!==42})});var P=u(function(ID,ms){"use strict";var JS=C(),YS=String,zS=TypeError;ms.exports=function(r){if(JS(r))return r;throw new zS(YS(r)+" is not an object")}});var K=u(function(Ts){"use strict";var XS=w(),QS=Ya(),ZS=za(),yt=P(),Is=gt(),rO=TypeError,Xa=Object.defineProperty,eO=Object.getOwnPropertyDescriptor,Qa="enumerable",Za="configurable",ri="writable";Ts.f=XS?ZS?function(e,t,a){if(yt(e),t=Is(t),yt(a),typeof e=="function"&&t==="prototype"&&"value"in a&&ri in a&&!a[ri]){var i=eO(e,t);i&&i[ri]&&(e[t]=a.value,a={configurable:Za in a?a[Za]:i[Za],enumerable:Qa in a?a[Qa]:i[Qa],writable:!1})}return Xa(e,t,a)}:Xa:function(e,t,a){if(yt(e),t=Is(t),yt(a),QS)try{return Xa(e,t,a)}catch(i){}if("get"in a||"set"in a)throw new rO("Accessors not supported");return"value"in a&&(e[t]=a.value),e}});var rr=u(function(RD,Rs){"use strict";var tO=w(),aO=K(),iO=hr();Rs.exports=tO?function(r,e,t){return aO.f(r,e,iO(1,t))}:function(r,e,t){return r[e]=t,r}});var ye=u(function(xD,Ps){"use strict";var ei=w(),nO=_(),xs=Function.prototype,uO=ei&&Object.getOwnPropertyDescriptor,ti=nO(xs,"name"),oO=ti&&function(){}.name==="something",sO=ti&&(!ei||ei&&uO(xs,"name").configurable);Ps.exports={EXISTS:ti,PROPER:oO,CONFIGURABLE:sO}});var St=u(function(PD,ws){"use strict";var vO=b(),cO=x(),ai=qt(),lO=vO(Function.toString);cO(ai.inspectSource)||(ai.inspectSource=function(r){return lO(r)});ws.exports=ai.inspectSource});var As=u(function(wD,_s){"use strict";var fO=m(),pO=x(),Cs=fO.WeakMap;_s.exports=pO(Cs)&&/native code/.test(String(Cs))});var Se=u(function(CD,js){"use strict";var dO=Ir(),hO=qe(),Ns=dO("keys");js.exports=function(r){return Ns[r]||(Ns[r]=hO(r))}});var Oe=u(function(_D,Ds){"use strict";Ds.exports={}});var ar=u(function(AD,Us){"use strict";var qO=As(),Ls=m(),gO=C(),yO=rr(),ii=_(),ni=qt(),SO=Se(),OO=Oe(),Fs="Object already initialized",ui=Ls.TypeError,bO=Ls.WeakMap,Ot,be,bt,EO=function(r){return bt(r)?be(r):Ot(r,{})},mO=function(r){return function(e){var t;if(!gO(e)||(t=be(e)).type!==r)throw new ui("Incompatible receiver, "+r+" required");return t}};qO||ni.state?(er=ni.state||(ni.state=new bO),er.get=er.get,er.has=er.has,er.set=er.set,Ot=function(r,e){if(er.has(r))throw new ui(Fs);return e.facade=r,er.set(r,e),e},be=function(r){return er.get(r)||{}},bt=function(r){return er.has(r)}):(Tr=SO("state"),OO[Tr]=!0,Ot=function(r,e){if(ii(r,Tr))throw new ui(Fs);return e.facade=r,yO(r,Tr,e),e},be=function(r){return ii(r,Tr)?r[Tr]:{}},bt=function(r){return ii(r,Tr)});var er,Tr;Us.exports={set:Ot,get:be,has:bt,enforce:EO,getterFor:mO}});var vi=u(function(ND,Bs){"use strict";var si=b(),IO=O(),TO=x(),Et=_(),oi=w(),RO=ye().CONFIGURABLE,xO=St(),Ms=ar(),PO=Ms.enforce,wO=Ms.get,$s=String,mt=Object.defineProperty,CO=si("".slice),_O=si("".replace),AO=si([].join),NO=oi&&!IO(function(){return mt(function(){},"length",{value:8}).length!==8}),jO=String(String).split("String"),DO=Bs.exports=function(r,e,t){CO($s(e),0,7)==="Symbol("&&(e="["+_O($s(e),/^Symbol\(([^)]*)\).*$/,"$1")+"]"),t&&t.getter&&(e="get "+e),t&&t.setter&&(e="set "+e),(!Et(r,"name")||RO&&r.name!==e)&&(oi?mt(r,"name",{value:e,configurable:!0}):r.name=e),NO&&t&&Et(t,"arity")&&r.length!==t.arity&&mt(r,"length",{value:t.arity});try{t&&Et(t,"constructor")&&t.constructor?oi&&mt(r,"prototype",{writable:!1}):r.prototype&&(r.prototype=void 0)}catch(i){}var a=PO(r);return Et(a,"source")||(a.source=AO(jO,typeof e=="string"?e:"")),r};Function.prototype.toString=DO(function(){return TO(this)&&wO(this).source||xO(this)},"toString")});var L=u(function(jD,ks){"use strict";var FO=x(),LO=K(),UO=vi(),$O=ht();ks.exports=function(r,e,t,a){a||(a={});var i=a.enumerable,n=a.name!==void 0?a.name:e;if(FO(t)&&UO(t,n,a),a.global)i?r[e]=t:$O(e,t);else{try{a.unsafe?r[e]&&(i=!0):delete r[e]}catch(o){}i?r[e]=t:LO.f(r,e,{value:t,enumerable:!1,configurable:!a.nonConfigurable,writable:!a.nonWritable})}return r}});var Ks=u(function(DD,Gs){"use strict";var MO=Math.ceil,BO=Math.floor;Gs.exports=Math.trunc||function(e){var t=+e;return(t>0?BO:MO)(t)}});var yr=u(function(FD,Ws){"use strict";var kO=Ks();Ws.exports=function(r){var e=+r;return e!==e||e===0?0:kO(e)}});var It=u(function(LD,Hs){"use strict";var GO=yr(),KO=Math.max,WO=Math.min;Hs.exports=function(r,e){var t=GO(r);return t<0?KO(t+e,0):WO(t,e)}});var kr=u(function(UD,Vs){"use strict";var HO=yr(),VO=Math.min;Vs.exports=function(r){var e=HO(r);return e>0?VO(e,9007199254740991):0}});var J=u(function($D,Js){"use strict";var JO=kr();Js.exports=function(r){return JO(r.length)}});var Ee=u(function(MD,zs){"use strict";var YO=Q(),zO=It(),XO=J(),Ys=function(r){return function(e,t,a){var i=YO(e),n=XO(i);if(n===0)return!r&&-1;var o=zO(a,n),s;if(r&&t!==t){for(;n>o;)if(s=i[o++],s!==s)return!0}else for(;n>o;o++)if((r||o in i)&&i[o]===t)return r||o||0;return!r&&-1}};zs.exports={includes:Ys(!0),indexOf:Ys(!1)}});var li=u(function(BD,Qs){"use strict";var QO=b(),ci=_(),ZO=Q(),rb=Ee().indexOf,eb=Oe(),Xs=QO([].push);Qs.exports=function(r,e){var t=ZO(r),a=0,i=[],n;for(n in t)!ci(eb,n)&&ci(t,n)&&Xs(i,n);for(;e.length>a;)ci(t,n=e[a++])&&(~rb(i,n)||Xs(i,n));return i}});var Tt=u(function(kD,Zs){"use strict";Zs.exports=["constructor","hasOwnProperty","isPrototypeOf","propertyIsEnumerable","toLocaleString","toString","valueOf"]});var Rt=u(function(rv){"use strict";var tb=li(),ab=Tt(),ib=ab.concat("length","prototype");rv.f=Object.getOwnPropertyNames||function(e){return tb(e,ib)}});var me=u(function(ev){"use strict";ev.f=Object.getOwnPropertySymbols});var fi=u(function(WD,tv){"use strict";var nb=k(),ub=b(),ob=Rt(),sb=me(),vb=P(),cb=ub([].concat);tv.exports=nb("Reflect","ownKeys")||function(e){var t=ob.f(vb(e)),a=sb.f;return a?cb(t,a(e)):t}});var xt=u(function(HD,iv){"use strict";var av=_(),lb=fi(),fb=Br(),pb=K();iv.exports=function(r,e,t){for(var a=lb(e),i=pb.f,n=fb.f,o=0;o<a.length;o++){var s=a[o];!av(r,s)&&!(t&&av(t,s))&&i(r,s,n(e,s))}}});var pi=u(function(VD,nv){"use strict";var db=O(),hb=x(),qb=/#|\.prototype\./,Ie=function(r,e){var t=yb[gb(r)];return t===Ob?!0:t===Sb?!1:hb(e)?db(e):!!e},gb=Ie.normalize=function(r){return String(r).replace(qb,".").toLowerCase()},yb=Ie.data={},Sb=Ie.NATIVE="N",Ob=Ie.POLYFILL="P";nv.exports=Ie});var S=u(function(JD,uv){"use strict";var Pt=m(),bb=Br().f,Eb=rr(),mb=L(),Ib=ht(),Tb=xt(),Rb=pi();uv.exports=function(r,e){var t=r.target,a=r.global,i=r.stat,n,o,s,v,c,l;if(a?o=Pt:i?o=Pt[t]||Ib(t,{}):o=Pt[t]&&Pt[t].prototype,o)for(s in e){if(c=e[s],r.dontCallGetSet?(l=bb(o,s),v=l&&l.value):v=o[s],n=Rb(a?s:t+(i?".":"#")+s,r.forced),!n&&v!==void 0){if(typeof c==typeof v)continue;Tb(c,v)}(r.sham||v&&v.sham)&&Eb(c,"sham",!0),mb(o,s,c,r)}}});var Te=u(function(YD,ov){"use strict";var xb=li(),Pb=Tt();ov.exports=Object.keys||function(e){return xb(e,Pb)}});var di=u(function(sv){"use strict";var wb=w(),Cb=za(),_b=K(),Ab=P(),Nb=Q(),jb=Te();sv.f=wb&&!Cb?Object.defineProperties:function(e,t){Ab(e);for(var a=Nb(t),i=jb(t),n=i.length,o=0,s;n>o;)_b.f(e,s=i[o++],a[s]);return e}});var hi=u(function(XD,vv){"use strict";var Db=k();vv.exports=Db("document","documentElement")});var vr=u(function(QD,qv){"use strict";var Fb=P(),Lb=di(),cv=Tt(),Ub=Oe(),$b=hi(),Mb=ge(),Bb=Se(),lv=">",fv="<",gi="prototype",yi="script",dv=Bb("IE_PROTO"),qi=function(){},hv=function(r){return fv+yi+lv+r+fv+"/"+yi+lv},pv=function(r){r.write(hv("")),r.close();var e=r.parentWindow.Object;return r=null,e},kb=function(){var r=Mb("iframe"),e="java"+yi+":",t;return r.style.display="none",$b.appendChild(r),r.src=String(e),t=r.contentWindow.document,t.open(),t.write(hv("document.F=Object")),t.close(),t.F},wt,Ct=function(){try{wt=new ActiveXObject("htmlfile")}catch(e){}Ct=typeof document!="undefined"?document.domain&&wt?pv(wt):kb():pv(wt);for(var r=cv.length;r--;)delete Ct[gi][cv[r]];return Ct()};Ub[dv]=!0;qv.exports=Object.create||function(e,t){var a;return e!==null?(qi[gi]=Fb(e),a=new qi,qi[gi]=null,a[dv]=e):a=Ct(),t===void 0?a:Lb.f(a,t)}});var Gr=u(function(ZD,gv){"use strict";var Gb=T(),Kb=vr(),Wb=K().f,Si=Gb("unscopables"),Oi=Array.prototype;Oi[Si]===void 0&&Wb(Oi,Si,{configurable:!0,value:Kb(null)});gv.exports=function(r){Oi[Si][r]=!0}});var yv=u(function(){"use strict";var Hb=S(),Vb=V(),Jb=J(),Yb=yr(),zb=Gr();Hb({target:"Array",proto:!0},{at:function(e){var t=Vb(this),a=Jb(t),i=Yb(e),n=i>=0?i:a+i;return n<0||n>=a?void 0:t[n]}});zb("at")});var Sr=u(function(tF,Sv){"use strict";var Xb=X();Sv.exports=Array.isArray||function(e){return Xb(e)==="Array"}});var Re=u(function(aF,Ov){"use strict";var Qb=TypeError,Zb=9007199254740991;Ov.exports=function(r){if(r>Zb)throw new Qb("Maximum allowed index exceeded");return r}});var cr=u(function(iF,bv){"use strict";var rE=w(),eE=K(),tE=hr();bv.exports=function(r,e,t){rE?eE.f(r,e,tE(0,t)):r[e]=t}});var xe=u(function(nF,Ev){"use strict";var aE=w(),iE=Sr(),nE=TypeError,uE=Object.getOwnPropertyDescriptor,oE=aE&&!function(){if(this!==void 0)return!0;try{Object.defineProperty([],"length",{writable:!1}).length=1}catch(r){return r instanceof TypeError}}();Ev.exports=oE?function(r,e){if(iE(r)&&!uE(r,"length").writable)throw new nE("Cannot set read only .length");return r.length=e}:function(r,e){return r.length=e}});var _t=u(function(uF,Iv){"use strict";var sE=T(),vE=sE("toStringTag"),mv={};mv[vE]="z";Iv.exports=String(mv)==="[object z]"});var Pe=u(function(oF,Tv){"use strict";var cE=_t(),lE=x(),At=X(),fE=T(),pE=fE("toStringTag"),dE=Object,hE=At(function(){return arguments}())==="Arguments",qE=function(r,e){try{return r[e]}catch(t){}};Tv.exports=cE?At:function(r){var e,t,a;return r===void 0?"Undefined":r===null?"Null":typeof(t=qE(e=dE(r),pE))=="string"?t:hE?At(e):(a=At(e))==="Object"&&lE(e.callee)?"Arguments":a}});var Ce=u(function(sF,Cv){"use strict";var gE=b(),yE=O(),Rv=x(),SE=Pe(),OE=k(),bE=St(),xv=function(){},Pv=OE("Reflect","construct"),bi=/^\s*(?:class|function)\b/,EE=gE(bi.exec),mE=!bi.test(xv),we=function(e){if(!Rv(e))return!1;try{return Pv(xv,[],e),!0}catch(t){return!1}},wv=function(e){if(!Rv(e))return!1;switch(SE(e)){case"AsyncFunction":case"GeneratorFunction":case"AsyncGeneratorFunction":return!1}try{return mE||!!EE(bi,bE(e))}catch(t){return!0}};wv.sham=!0;Cv.exports=!Pv||yE(function(){var r;return we(we.call)||!we(Object)||!we(function(){r=!0})||r})?wv:we});var jv=u(function(vF,Nv){"use strict";var _v=Sr(),IE=Ce(),TE=C(),RE=T(),xE=RE("species"),Av=Array;Nv.exports=function(r){var e;return _v(r)&&(e=r.constructor,IE(e)&&(e===Av||_v(e.prototype))?e=void 0:TE(e)&&(e=e[xE],e===null&&(e=void 0))),e===void 0?Av:e}});var Nt=u(function(cF,Dv){"use strict";var PE=jv();Dv.exports=function(r,e){return new(PE(r))(e===0?0:e)}});var _e=u(function(lF,Fv){"use strict";var wE=O(),CE=T(),_E=de(),AE=CE("species");Fv.exports=function(r){return _E>=51||!wE(function(){var e=[],t=e.constructor={};return t[AE]=function(){return{foo:1}},e[r](Boolean).foo!==1})}});var Mv=u(function(){"use strict";var NE=S(),jE=O(),DE=Sr(),FE=C(),LE=V(),UE=J(),Lv=Re(),Uv=cr(),$E=xe(),ME=Nt(),BE=_e(),kE=T(),GE=de(),$v=kE("isConcatSpreadable"),KE=GE>=51||!jE(function(){var r=[];return r[$v]=!1,r.concat()[0]!==r}),WE=function(r){if(!FE(r))return!1;var e=r[$v];return e!==void 0?!!e:DE(r)},HE=!KE||!BE("concat");NE({target:"Array",proto:!0,arity:1,forced:HE},{concat:function(e){var t=LE(this),a=ME(t,0),i=0,n,o,s,v,c;for(n=-1,s=arguments.length;n<s;n++)if(c=n===-1?t:arguments[n],WE(c))for(v=UE(c),Lv(i+v),o=0;o<v;o++,i++)o in c&&Uv(a,i,c[o]);else Lv(i+1),Uv(a,i++,c);return $E(a,i),a}})});var jt=u(function(dF,Bv){"use strict";var VE=X(),JE=b();Bv.exports=function(r){if(VE(r)==="Function")return JE(r)}});var Or=u(function(hF,Gv){"use strict";var kv=jt(),YE=H(),zE=le(),XE=kv(kv.bind);Gv.exports=function(r,e){return YE(r),e===void 0?r:zE?XE(r,e):function(){return r.apply(e,arguments)}}});var Kr=u(function(qF,Wv){"use strict";var QE=Or(),ZE=pt(),rm=V(),em=J(),Kv=Nt(),Ei=cr(),br=function(r){var e=r===1,t=r===2,a=r===3,i=r===4,n=r===6,o=r===7,s=r===5||n;return function(v,c,l){for(var f=rm(v),p=ZE(f),d=em(p),h=QE(c,l),y=0,g=0,E=e?Kv(v,d):t||o?Kv(v,0):void 0,N,R;d>y;y++)if((s||y in p)&&(N=p[y],R=h(N,y,f),r))if(e)Ei(E,y,R);else if(R)switch(r){case 3:return!0;case 5:return N;case 6:return y;case 2:Ei(E,g++,N)}else switch(r){case 4:return!1;case 7:Ei(E,g++,N)}return n?-1:a||i?i:E}};Wv.exports={forEach:br(0),map:br(1),filter:br(2),some:br(3),every:br(4),find:br(5),findIndex:br(6),filterReject:br(7)}});var Hv=u(function(){"use strict";var tm=S(),am=Kr().filter,im=_e(),nm=im("filter");tm({target:"Array",proto:!0,forced:!nm},{filter:function(e){return am(this,e,arguments.length>1?arguments[1]:void 0)}})});var Jv=u(function(){"use strict";var um=S(),om=Kr().find,sm=Gr(),mi="find",Vv=!0;mi in[]&&Array(1)[mi](function(){Vv=!1});um({target:"Array",proto:!0,forced:Vv},{find:function(e){return om(this,e,arguments.length>1?arguments[1]:void 0)}});sm(mi)});var Xv=u(function(bF,zv){"use strict";var vm=Sr(),cm=J(),lm=Re(),fm=Or(),pm=cr(),Yv=function(r,e,t,a,i,n,o,s){for(var v=i,c=0,l=o?fm(o,s):!1,f,p;c<a;)c in t&&(f=l?l(t[c],c,e):t[c],n>0&&vm(f)?(p=cm(f),v=Yv(r,e,f,p,v,n-1)-1):(lm(v+1),pm(r,v,f)),v++),c++;return v};zv.exports=Yv});var Qv=u(function(){"use strict";var dm=S(),hm=Xv(),qm=V(),gm=J(),ym=yr(),Sm=Nt();dm({target:"Array",proto:!0},{flat:function(){var e=arguments.length?arguments[0]:void 0,t=qm(this),a=gm(t),i=e===void 0?1:ym(e),n=Sm(t,0);return hm(n,t,t,a,0,i),n}})});var ir=u(function(IF,rc){"use strict";var Om=I(),Zv=P(),bm=sr();rc.exports=function(r,e,t){var a,i;Zv(r);try{if(a=bm(r,"return"),!a){if(e==="throw")throw t;return t}a=Om(a,r)}catch(n){i=!0,a=n}if(e==="throw")throw t;if(i)throw a;return Zv(a),t}});var Dt=u(function(TF,ec){"use strict";var Em=P(),mm=ir();ec.exports=function(r,e,t,a){try{return a?e(Em(t)[0],t[1]):e(t)}catch(i){mm(r,"throw",i)}}});var Ae=u(function(RF,tc){"use strict";tc.exports=Object.create?Object.create(null):{}});var Ii=u(function(xF,ac){"use strict";var Im=T(),Tm=Ae(),Rm=Im("iterator"),xm=Array.prototype;ac.exports=function(r){return r!==void 0&&(Tm.Array===r||xm[Rm]===r)}});var Ne=u(function(PF,uc){"use strict";var Pm=X(),wm=pe(),ic=sr(),Cm=T(),nc=Cm("iterator"),_m=Array.prototype;uc.exports=function(r){if(!wm(r))return ic(r,nc)||ic(r,"@@iterator")||(Pm(r)==="Arguments"?_m[nc]:void 0)}});var Ft=u(function(wF,oc){"use strict";var Am=I(),Nm=x(),jm=P(),Dm=$r(),Fm=Ne(),Lm=TypeError;oc.exports=function(r,e){var t=arguments.length<2?Fm(r):e;if(Nm(t))return jm(Am(t,r));throw new Lm(Dm(r)+" is not iterable")}});var fc=u(function(CF,lc){"use strict";var Um=Or(),$m=I(),Mm=V(),Bm=Dt(),km=Ii(),Gm=Ce(),Km=J(),sc=cr(),Wm=xe(),Hm=Ft(),Vm=Ne(),vc=ir(),Jm=Re(),cc=Array;lc.exports=function(e){var t=Gm(this),a=arguments.length,i=a>1?arguments[1]:void 0,n=i!==void 0;n&&(i=Um(i,a>2?arguments[2]:void 0));var o=Mm(e),s=Vm(o),v=0,c,l,f,p,d,h;if(s&&!(this===cc&&km(s)))for(l=t?new this:[],p=Hm(o,s),d=p.next;!(f=$m(d,p)).done;v++){try{Jm(v)}catch(y){vc(p,"throw",y)}h=n?Bm(p,i,[f.value,v],!0):f.value;try{sc(l,v,h)}catch(y){vc(p,"throw",y)}}else for(c=Km(o),l=t?new this(c):cc(c);c>v;v++)h=n?i(o[v],v):o[v],sc(l,v,h);return Wm(l,v),l}});var Ri=u(function(_F,qc){"use strict";var Ym=T(),dc=Ym("iterator"),hc=!1;try{pc=0,Ti={next:function(){return{done:!!pc++}},return:function(){hc=!0}},Ti[dc]=function(){return this},Array.from(Ti,function(){throw 2})}catch(r){}var pc,Ti;qc.exports=function(r,e){try{if(!e&&!hc)return!1}catch(i){return!1}var t=!1;try{var a={};a[dc]=function(){return{next:function(){return{done:t=!0}}}},r(a)}catch(i){}return t}});var gc=u(function(){"use strict";var zm=S(),Xm=fc(),Qm=Ri(),Zm=!Qm(function(r){Array.from(r)});zm({target:"Array",stat:!0,forced:Zm},{from:Xm})});var Sc=u(function(){"use strict";var rI=S(),eI=Ee().includes,yc=O(),tI=Gr(),aI=yc(function(){return!Array(1).includes()}),iI=yc(function(){return[,1].includes(void 0,1)});rI({target:"Array",proto:!0,forced:aI||iI},{includes:function(e){return eI(this,e,arguments.length>1?arguments[1]:void 0)}});tI("includes")});var xi=u(function(FF,Oc){"use strict";var nI=O();Oc.exports=function(r,e){var t=[][r];return!!t&&nI(function(){t.call(null,e||function(){return 1},1)})}});var Ec=u(function(){"use strict";var uI=S(),oI=jt(),sI=Ee().indexOf,vI=xi(),Pi=oI([].indexOf),bc=!!Pi&&1/Pi([1],1,-0)<0,cI=bc||!vI("indexOf");uI({target:"Array",proto:!0,forced:cI},{indexOf:function(e){var t=arguments.length>1?arguments[1]:void 0;return bc?Pi(this,e,t)||0:sI(this,e,t)}})});var Ic=u(function($F,mc){"use strict";var lI=O();mc.exports=!lI(function(){function r(){}return r.prototype.constructor=null,Object.getPrototypeOf(new r)!==r.prototype})});var je=u(function(MF,Rc){"use strict";var fI=_(),pI=x(),dI=V(),hI=Se(),qI=Ic(),Tc=hI("IE_PROTO"),wi=Object,gI=wi.prototype;Rc.exports=qI?wi.getPrototypeOf:function(r){var e=dI(r);if(fI(e,Tc))return e[Tc];var t=e.constructor;return pI(t)&&e instanceof t?t.prototype:e instanceof wi?gI:null}});var De=u(function(BF,wc){"use strict";var yI=O(),SI=x(),OI=C(),bI=vr(),xc=je(),EI=L(),mI=T(),II=F(),Ai=mI("iterator"),Pc=!1,lr,Ci,_i;[].keys&&(_i=[].keys(),"next"in _i?(Ci=xc(xc(_i)),Ci!==Object.prototype&&(lr=Ci)):Pc=!0);var TI=!OI(lr)||yI(function(){var r={};return lr[Ai].call(r)!==r});TI?lr={}:II&&(lr=bI(lr));SI(lr[Ai])||EI(lr,Ai,function(){return this});wc.exports={IteratorPrototype:lr,BUGGY_SAFARI_ITERATORS:Pc}});var Rr=u(function(kF,_c){"use strict";var RI=K().f,xI=_(),PI=T(),Cc=PI("toStringTag");_c.exports=function(r,e,t){r&&!t&&(r=r.prototype),r&&!xI(r,Cc)&&RI(r,Cc,{configurable:!0,value:e})}});var Ni=u(function(GF,Ac){"use strict";var wI=De().IteratorPrototype,CI=vr(),_I=hr(),AI=Rr(),NI=Ae(),jI=function(){return this};Ac.exports=function(r,e,t,a){var i=e+" Iterator";return r.prototype=CI(wI,{next:_I(+!a,t)}),AI(r,i,!1,!0),NI[i]=jI,r}});var jc=u(function(KF,Nc){"use strict";var DI=b(),FI=H();Nc.exports=function(r,e,t){try{return DI(FI(Object.getOwnPropertyDescriptor(r,e)[t]))}catch(a){}}});var Fc=u(function(WF,Dc){"use strict";var LI=C();Dc.exports=function(r){return LI(r)||r===null}});var Uc=u(function(HF,Lc){"use strict";var UI=Fc(),$I=String,MI=TypeError;Lc.exports=function(r){if(UI(r))return r;throw new MI("Can't set "+$I(r)+" as a prototype")}});var Fe=u(function(VF,$c){"use strict";var BI=jc(),kI=C(),GI=G(),KI=Uc();$c.exports=Object.setPrototypeOf||("__proto__"in{}?function(){var r=!1,e={},t;try{t=BI(Object.prototype,"__proto__","set"),t(e,[]),r=e instanceof Array}catch(a){}return function(i,n){return GI(i),KI(n),kI(i)&&(r?t(i,n):i.__proto__=n),i}}():void 0)});var Di=u(function(JF,Yc){"use strict";var WI=S(),HI=I(),Lt=F(),Vc=ye(),VI=x(),JI=Ni(),Mc=je(),Bc=Fe(),YI=Rr(),zI=rr(),ji=L(),XI=T(),kc=Ae(),Jc=De(),QI=Vc.PROPER,ZI=Vc.CONFIGURABLE,Gc=Jc.IteratorPrototype,Ut=Jc.BUGGY_SAFARI_ITERATORS,Le=XI("iterator"),Kc="keys",Ue="values",Wc="entries",Hc=function(){return this};Yc.exports=function(r,e,t,a,i,n,o){JI(t,e,a);var s=function(E){if(E===i&&p)return p;if(!Ut&&E&&E in l)return l[E];switch(E){case Kc:return function(){return new t(this,E)};case Ue:return function(){return new t(this,E)};case Wc:return function(){return new t(this,E)}}return function(){return new t(this)}},v=e+" Iterator",c=!1,l=r.prototype,f=l[Le]||l["@@iterator"]||i&&l[i],p=!Ut&&f||s(i),d=e==="Array"&&l.entries||f,h,y,g;if(d&&(h=Mc(d.call(new r)),h!==Object.prototype&&h.next&&(!Lt&&Mc(h)!==Gc&&(Bc?Bc(h,Gc):VI(h[Le])||ji(h,Le,Hc)),YI(h,v,!0,!0),Lt&&(kc[v]=Hc))),QI&&i===Ue&&f&&f.name!==Ue&&(!Lt&&ZI?zI(l,"name",Ue):(c=!0,p=function(){return HI(f,this)})),i)if(y={values:s(Ue),keys:n?p:s(Kc),entries:s(Wc)},o)for(g in y)(Ut||c||!(g in l))&&ji(l,g,y[g]);else WI({target:e,proto:!0,forced:Ut||c},y);return(!Lt||o)&&l[Le]!==p&&ji(l,Le,p,{name:i}),kc[e]=p,y}});var $e=u(function(YF,zc){"use strict";zc.exports=function(r,e){return{value:r,done:e}}});var Mt=u(function(zF,el){"use strict";var rT=Q(),Fi=Gr(),Xc=Ae(),Zc=ar(),eT=K().f,tT=Di(),$t=$e(),aT=F(),iT=w(),rl="Array Iterator",nT=Zc.set,uT=Zc.getterFor(rl);el.exports=tT(Array,"Array",function(r,e){nT(this,{type:rl,target:rT(r),index:0,kind:e})},function(){var r=uT(this),e=r.target,t=r.index++;if(!e||t>=e.length)return r.target=null,$t(void 0,!0);switch(r.kind){case"keys":return $t(t,!1);case"values":return $t(e[t],!1)}return $t([t,e[t]],!1)},"values");var Qc=Xc.Arguments=Xc.Array;Fi("keys");Fi("values");Fi("entries");if(!aT&&iT&&Qc.name!=="values")try{eT(Qc,"name",{value:"values"})}catch(r){}});var tl=u(function(){"use strict";var oT=S(),sT=Kr().map,vT=_e(),cT=vT("map");oT({target:"Array",proto:!0,forced:!cT},{map:function(e){return sT(this,e,arguments.length>1?arguments[1]:void 0)}})});var al=u(function(){"use strict";var lT=S(),fT=V(),pT=J(),dT=xe(),hT=Re(),qT=O(),gT=qT(function(){return[].push.call({length:4294967296},1)!==4294967297}),yT=function(){try{Object.defineProperty([],"length",{writable:!1}).push()}catch(r){return r instanceof TypeError}},ST=gT||!yT();lT({target:"Array",proto:!0,arity:1,forced:ST},{push:function(e){var t=fT(this),a=pT(t),i=arguments.length;hT(a+i);for(var n=0;n<i;n++)t[a]=arguments[n],a++;return dT(t,a),a}})});var Me=u(function(eL,il){"use strict";var OT=b();il.exports=OT([].slice)});var ol=u(function(){"use strict";var bT=S(),nl=Sr(),ET=Ce(),mT=C(),ul=It(),IT=J(),TT=Q(),RT=cr(),xT=xe(),PT=T(),wT=_e(),CT=Me(),_T=wT("slice"),AT=PT("species"),Li=Array,NT=Math.max;bT({target:"Array",proto:!0,forced:!_T},{slice:function(e,t){var a=TT(this),i=IT(a),n=ul(e,i),o=ul(t===void 0?i:t,i),s,v,c;if(nl(a)&&(s=a.constructor,ET(s)&&(s===Li||nl(s.prototype))?s=void 0:mT(s)&&(s=s[AT],s===null&&(s=void 0)),s===Li||s===void 0))return CT(a,n,o);for(v=new(s===void 0?Li:s)(NT(o-n,0)),c=0;n<o;n++,c++)n in a&&RT(v,c,a[n]);return xT(v,c),v}})});var sl=u(function(){"use strict";var jT=Gr();jT("flat")});var cl=u(function(uL,vl){"use strict";var DT=P(),FT=Ha(),LT=TypeError;vl.exports=function(r){if(DT(this),r==="string"||r==="default")r="string";else if(r!=="number")throw new LT("Incorrect hint");return FT(this,r)}});var pl=u(function(){"use strict";var UT=_(),$T=L(),MT=cl(),BT=T(),ll=BT("toPrimitive"),fl=Date.prototype;UT(fl,ll)||$T(fl,ll,MT)});var Bt=u(function(vL,gl){"use strict";var kT=le(),ql=Function.prototype,dl=ql.apply,hl=ql.call;gl.exports=typeof Reflect=="object"&&Reflect.apply||(kT?hl.bind(dl):function(){return hl.apply(dl,arguments)})});var Sl=u(function(cL,yl){"use strict";var GT=K().f;yl.exports=function(r,e,t){t in r||GT(r,t,{configurable:!0,get:function(){return e[t]},set:function(a){e[t]=a}})}});var El=u(function(lL,bl){"use strict";var KT=x(),WT=C(),Ol=Fe();bl.exports=function(r,e,t){var a,i;return Ol&&KT(a=e.constructor)&&a!==t&&WT(i=a.prototype)&&i!==t.prototype&&Ol(r,i),r}});var A=u(function(fL,ml){"use strict";var HT=Pe(),VT=String;ml.exports=function(r){if(HT(r)==="Symbol")throw new TypeError("Cannot convert a Symbol value to a string");return VT(r)}});var Tl=u(function(pL,Il){"use strict";var JT=A();Il.exports=function(r,e){return r===void 0?arguments.length<2?"":e:JT(r)}});var xl=u(function(dL,Rl){"use strict";var YT=C(),zT=rr();Rl.exports=function(r,e){YT(e)&&"cause"in e&&zT(r,"cause",e.cause)}});var _l=u(function(hL,Cl){"use strict";var XT=b(),Pl=Error,QT=XT("".replace),ZT=function(r){return String(new Pl(r).stack)}("zxcasd"),wl=/\n\s*at [^:]*:[^\n]*/,rR=wl.test(ZT);Cl.exports=function(r,e){if(rR&&typeof r=="string"&&!Pl.prepareStackTrace)for(;e--;)r=QT(r,wl,"");return r}});var Nl=u(function(qL,Al){"use strict";var eR=O(),tR=hr();Al.exports=!eR(function(){var r=new Error("a");return"stack"in r?(Object.defineProperty(r,"stack",tR(1,7)),r.stack!==7):!0})});var Fl=u(function(gL,Dl){"use strict";var aR=rr(),iR=_l(),nR=Nl(),jl=Error.captureStackTrace;Dl.exports=function(r,e,t,a){nR&&(jl?jl(r,e):aR(r,"stack",iR(t,a)))}});var Kl=u(function(yL,Gl){"use strict";var Ll=k(),uR=_(),Ul=rr(),oR=qr(),$l=Fe(),Ml=xt(),Bl=Sl(),sR=El(),vR=Tl(),cR=xl(),lR=Fl(),fR=w(),kl=F();Gl.exports=function(r,e,t,a){var i="stackTraceLimit",n=a?2:1,o=r.split("."),s=o[o.length-1],v=Ll.apply(null,o);if(v){var c=v.prototype;if(!kl&&uR(c,"cause")&&delete c.cause,!t)return v;var l=Ll("Error"),f=e(function(p,d){var h=vR(a?d:p,void 0),y=a?new v(p):new v;return h!==void 0&&Ul(y,"message",h),lR(y,f,y.stack,2),this&&oR(c,this)&&sR(y,this,f),arguments.length>n&&cR(y,arguments[n]),y});if(f.prototype=c,s!=="Error"?$l?$l(f,l):Ml(f,l,{name:!0}):fR&&i in v&&(Bl(f,v,i),Bl(f,v,"prepareStackTrace")),Ml(f,v),!kl)try{c.name!==s&&Ul(c,"name",s),c.constructor=f}catch(p){}return f}}});var Jl=u(function(){"use strict";var Hl=S(),pR=m(),nr=Bt(),Vl=Kl(),Ui="WebAssembly",Wl=pR[Ui],kt=new Error("e",{cause:7}).cause!==7,xr=function(r,e){var t={};t[r]=Vl(r,e,kt),Hl({global:!0,constructor:!0,arity:1,forced:kt},t)},$i=function(r,e){if(Wl&&Wl[r]){var t={};t[r]=Vl(Ui+"."+r,e,kt),Hl({target:Ui,stat:!0,constructor:!0,arity:1,forced:kt},t)}};xr("Error",function(r){return function(t){return nr(r,this,arguments)}});xr("EvalError",function(r){return function(t){return nr(r,this,arguments)}});xr("RangeError",function(r){return function(t){return nr(r,this,arguments)}});xr("ReferenceError",function(r){return function(t){return nr(r,this,arguments)}});xr("SyntaxError",function(r){return function(t){return nr(r,this,arguments)}});xr("TypeError",function(r){return function(t){return nr(r,this,arguments)}});xr("URIError",function(r){return function(t){return nr(r,this,arguments)}});$i("CompileError",function(r){return function(t){return nr(r,this,arguments)}});$i("LinkError",function(r){return function(t){return nr(r,this,arguments)}});$i("RuntimeError",function(r){return function(t){return nr(r,this,arguments)}})});var Gt=u(function(bL,Yl){"use strict";var dR=qr(),hR=TypeError;Yl.exports=function(r,e){if(dR(e,r))return r;throw new hR("Incorrect invocation")}});var Pr=u(function(EL,Xl){"use strict";var zl=vi(),qR=K();Xl.exports=function(r,e,t){return t.get&&zl(t.get,e,{getter:!0}),t.set&&zl(t.set,e,{setter:!0}),qR.f(r,e,t)}});var af=u(function(){"use strict";var gR=S(),yR=m(),SR=Gt(),OR=P(),bR=x(),ER=je(),mR=Pr(),IR=cr(),TR=O(),ki=_(),RR=T(),ur=De().IteratorPrototype,xR=w(),PR=F(),Mi="constructor",Zl="Iterator",Ql=RR("toStringTag"),rf=TypeError,Bi=yR[Zl],ef=PR||!bR(Bi)||Bi.prototype!==ur||!TR(function(){Bi({})}),Gi=function(){if(SR(this,ur),ER(this)===ur)throw new rf("Abstract class Iterator not directly constructable")},tf=function(r,e){xR?mR(ur,r,{configurable:!0,get:function(){return e},set:function(t){if(OR(this),this===ur)throw new rf("You can't redefine this property");ki(this,r)?this[r]=t:IR(this,r,t)}}):ur[r]=e};ki(ur,Ql)||tf(Ql,Zl);(ef||!ki(ur,Mi)||ur[Mi]===Object)&&tf(Mi,Gi);Gi.prototype=ur;gR({global:!0,constructor:!0,forced:ef},{Iterator:Gi})});var Be=u(function(TL,nf){"use strict";nf.exports=function(r){return{iterator:r,next:r.next,done:!1}}});var Ki=u(function(RL,uf){"use strict";var wR=L();uf.exports=function(r,e,t){for(var a in e)wR(r,a,e[a],t);return r}});var sf=u(function(xL,of){"use strict";var CR=ir();of.exports=function(r,e,t){for(var a=r.length-1;a>=0;a--)if(r[a]!==void 0)try{t=CR(r[a].iterator,e,t)}catch(i){e="throw",t=i}if(e==="throw")throw t;return t}});var cf=u(function(PL,vf){"use strict";vf.exports=function(r){r.iterator=r.next=r.nextHandler=r.mapper=r.predicate=r.inner=r.iterables=r.iters=r.openIters=r.padding=r.finishResults=r.buffer=null}});var Vi=u(function(wL,gf){"use strict";var _R=I(),AR=vr(),NR=rr(),jR=Ki(),DR=T(),ff=ar(),FR=sr(),LR=De().IteratorPrototype,ke=$e(),Kt=ir(),UR=sf(),Wi=cf(),$R=DR("toStringTag"),pf="IteratorHelper",df="WrapForValidIterator",Hi="normal",lf="throw",MR=ff.set,hf=function(r){var e=ff.getterFor(r?df:pf);return jR(AR(LR),{next:function(){var a=e(this);if(r)return a.nextHandler();if(a.done)return ke(void 0,!0);try{var i=a.nextHandler();return a.done&&Wi(a),a.returnHandlerResult?i:ke(i,a.done)}catch(n){throw a.done=!0,Wi(a),n}},return:function(){var t=e(this),a=t.iterator,i=t.inner,n=t.openIters,o=t.done;if(t.done=!0,r){var s=FR(a,"return");return s?_R(s,a):ke(void 0,!0)}if(Wi(t),o)return ke(void 0,!0);if(i)try{Kt(i.iterator,Hi)}catch(v){return Kt(a,lf,v)}if(n)try{UR(n,Hi)}catch(v){if(a)return Kt(a,lf,v);throw v}return a&&Kt(a,Hi),ke(void 0,!0)}})},BR=hf(!0),qf=hf(!1);NR(qf,$R,"Iterator Helper");gf.exports=function(r,e,t){var a=function(n,o){o?(o.iterator=n.iterator,o.next=n.next):o=n,o.type=e?df:pf,o.returnHandlerResult=!!t,o.nextHandler=r,o.counter=0,o.done=!1,MR(this,o)};return a.prototype=e?BR:qf,a}});var Ji=u(function(CL,yf){"use strict";yf.exports=function(r,e){var t=typeof Iterator=="function"&&Iterator.prototype[r];if(t)try{t.call({next:null},e).next()}catch(a){return!0}}});var Ge=u(function(_L,Sf){"use strict";var kR=m();Sf.exports=function(r,e){var t=kR.Iterator,a=t&&t.prototype,i=a&&a[r],n=!1;if(i)try{i.call({next:function(){return{done:!0}},return:function(){n=!0}},-1)}catch(o){o instanceof e||(n=!1)}if(!n)return i}});var mf=u(function(){"use strict";var GR=S(),Of=I(),KR=H(),bf=P(),WR=Be(),HR=Vi(),VR=Dt(),zi=F(),JR=ir(),YR=Ji(),zR=Ge(),Ef=!zi&&!YR("filter",function(){}),Yi=!zi&&!Ef&&zR("filter",TypeError),XR=zi||Ef||Yi,QR=HR(function(){for(var r=this.iterator,e=this.predicate,t=this.next,a,i,n;;){if(a=bf(Of(t,r)),i=this.done=!!a.done,i)return;if(n=a.value,VR(r,e,[n,this.counter++],!0))return n}});GR({target:"Iterator",proto:!0,real:!0,forced:XR},{filter:function(e){bf(this);try{KR(e)}catch(t){JR(this,"throw",t)}return Yi?Of(Yi,this,e):new QR(WR(this),{predicate:e})}})});var Ke=u(function(jL,xf){"use strict";var ZR=Or(),rx=I(),ex=P(),tx=$r(),ax=Ii(),ix=J(),If=qr(),nx=Ft(),ux=Ne(),Tf=ir(),ox=TypeError,Wt=function(r,e){this.stopped=r,this.result=e},Rf=Wt.prototype;xf.exports=function(r,e,t){var a=t&&t.that,i=!!(t&&t.AS_ENTRIES),n=!!(t&&t.IS_RECORD),o=!!(t&&t.IS_ITERATOR),s=!!(t&&t.INTERRUPTED),v=ZR(e,a),c,l,f,p,d,h,y,g=function(R){var M=c;return c=void 0,M&&Tf(M,"normal"),new Wt(!0,R)},E=function(R){return i?(ex(R),s?v(R[0],R[1],g):v(R[0],R[1])):s?v(R,g):v(R)};if(n)c=r.iterator;else if(o)c=r;else{if(l=ux(r),!l)throw new ox(tx(r)+" is not iterable");if(ax(l)){for(f=0,p=ix(r);p>f;f++)if(d=E(r[f]),d&&If(Rf,d))return d;return new Wt(!1)}c=nx(r,l)}for(h=n?r.next:c.next;!(y=rx(h,c)).done;){var N=y.value;try{d=E(N)}catch(R){if(c)Tf(c,"throw",R);else throw R}if(typeof d=="object"&&d&&If(Rf,d))return d}return new Wt(!1)}});var Pf=u(function(){"use strict";var sx=S(),vx=I(),cx=Ke(),lx=H(),fx=P(),px=Be(),dx=ir(),hx=Ge(),Xi=hx("find",TypeError);sx({target:"Iterator",proto:!0,real:!0,forced:Xi},{find:function(e){fx(this);try{lx(e)}catch(i){dx(this,"throw",i)}if(Xi)return vx(Xi,this,e);var t=px(this),a=0;return cx(t,function(i,n){if(e(i,a++))return n(i)},{IS_RECORD:!0,INTERRUPTED:!0}).result}})});var wf=u(function(){"use strict";var qx=S(),gx=I(),yx=Ke(),Sx=H(),Ox=P(),bx=Be(),Ex=ir(),mx=Ge(),Qi=mx("forEach",TypeError);qx({target:"Iterator",proto:!0,real:!0,forced:Qi},{forEach:function(e){Ox(this);try{Sx(e)}catch(i){Ex(this,"throw",i)}if(Qi)return gx(Qi,this,e);var t=bx(this),a=0;yx(t,function(i){e(i,a++)},{IS_RECORD:!0})}})});var Nf=u(function(){"use strict";var Ix=S(),Cf=I(),Tx=H(),_f=P(),Rx=Be(),xx=Vi(),Px=Dt(),wx=ir(),Cx=Ji(),_x=Ge(),rn=F(),Af=!rn&&!Cx("map",function(){}),Zi=!rn&&!Af&&_x("map",TypeError),Ax=rn||Af||Zi,Nx=xx(function(){var r=this.iterator,e=_f(Cf(this.next,r)),t=this.done=!!e.done;if(!t)return Px(r,this.mapper,[e.value,this.counter++],!0)});Ix({target:"Iterator",proto:!0,real:!0,forced:Ax},{map:function(e){_f(this);try{Tx(e)}catch(t){wx(this,"throw",t)}return Zi?Cf(Zi,this,e):new Nx(Rx(this),{mapper:e})}})});var Df=u(function(BL,jf){"use strict";var jx=C(),Dx=ar().get;jf.exports=function(e){if(!jx(e))return!1;var t=Dx(e);return!!t&&t.type==="RawJSON"}});var Lf=u(function(kL,Ff){"use strict";var Fx=b();Ff.exports=Fx(1.1.valueOf)});var tn=u(function(GL,Bf){"use strict";var en=b(),Lx=_(),Ht=SyntaxError,Ux=parseInt,$x=String.fromCharCode,Mx=en("".charAt),Uf=en("".slice),$f=en(/./.exec),Mf={'\\"':'"',"\\\\":"\\","\\/":"/","\\b":"\b","\\f":"\f","\\n":"\n","\\r":"\r","\\t":"	"},Bx=/^[\da-f]{4}$/i,kx=/^[\u0000-\u001F]$/;Bf.exports=function(r,e){for(var t=!0,a="";e<r.length;){var i=Mx(r,e);if(i==="\\"){var n=Uf(r,e,e+2);if(Lx(Mf,n))a+=Mf[n],e+=2;else if(n==="\\u"){e+=2;var o=Uf(r,e,e+4);if(!$f(Bx,o))throw new Ht("Bad Unicode escape at: "+e);a+=$x(Ux(o,16)),e+=4}else throw new Ht('Unknown escape sequence: "'+n+'"')}else if(i==='"'){t=!1,e++;break}else{if($f(kx,i))throw new Ht("Bad control character in string literal at: "+e);a+=i,e++}}if(t)throw new Ht("Unterminated string at: "+e);return{value:a,end:e}}});var Gf=u(function(KL,kf){"use strict";var Gx=O();kf.exports=!Gx(function(){var r="9007199254740993",e=JSON.rawJSON(r);return!JSON.isRawJSON(e)||JSON.stringify(e)!==r})});var pn=u(function(){"use strict";var Kx=S(),Yt=k(),sn=I(),tr=b(),Zf=O(),vn=Sr(),cn=x(),rp=C(),ep=vr(),Wx=Df(),Hx=he(),an=X(),Vx=Lf(),Kf=Ee().includes,Jx=_(),Yx=A(),zx=tn(),ln=qe(),Xx=gr(),nn=Gf(),Qx=String,Zx=TypeError,Er=Yt("JSON","stringify"),Wf=Yt("BigInt"),rP=tr("".valueOf),eP=tr((!0).valueOf),Hf=Wf&&tr(Wf.prototype.valueOf),He=tr(/./.exec),un=tr("".charAt),tP=tr("".charCodeAt),aP=tr("".replace),We=tr("".slice),Jt=tr([].push),Vf=tr([].pop),iP=tr(1.1.toString),nP=/[\uD800-\uDFFF]/g,Jf=/^[\uD800-\uDBFF]$/,Yf=/^[\uDC00-\uDFFF]$/,uP=/^\d+$/,on=ln(),fn=ln(),tp=ln(),zf=on.length,Xf=fn.length,ap=!Xx||Zf(function(){var r=Yt("Symbol")("stringify detection");return Er([r])!=="[null]"||Er({a:r})!=="{}"||Er(Object(r))!=="{}"}),Qf=Zf(function(){return Er("\uDF06\uD834")!=='"\\udf06\\ud834"'||Er("\uDEAD")!=='"\\udead"'}),oP=nn?Yt("JSON","isRawJSON"):Wx,sP=ap?function(r,e,t){return Er(r,function(a,i){var n=sn(e,this,a,i);if(!Hx(n))return n},t)}:Er,vP=function(r,e,t){var a=un(t,e-1),i=un(t,e+1);return He(Jf,r)&&!He(Yf,i)||He(Yf,r)&&!He(Jf,a)?"\\u"+iP(tP(r,0),16):r},cP=function(r){if(vn(r)){for(var e=r.length,t=[],a=ep(null),i=0;i<e;i++){var n=r[i],o;if(typeof n=="string")o=n;else if(typeof n=="number"||an(n)==="Number"||an(n)==="String")o=Yx(n);else continue;Jx(a,o)||(a[o]=!0,Jt(t,o))}return t}},Vt=function(r,e){try{return r(e),!0}catch(t){return!1}},lP=function(r){var e=an(r);return e==="Number"&&Vt(Vx,r)||e==="String"&&Vt(rP,r)||e==="Boolean"&&Vt(eP,r)||!!Hf&&e==="BigInt"&&Vt(Hf,r)},fP=function(r){if(!rp(r)||cn(r)||vn(r))return!1;try{return!lP(r)}catch(e){return!0}},pP=function(r,e){return{toJSON:function(){var t=r[e];if(rp(t)||typeof t=="bigint"){var a=t.toJSON;cn(a)&&(t=sn(a,t,e))}return t}}},dP=function(r){for(var e=0,t=r.length;e<t;e++)if(He(uP,r[e]))return fn;return""},hP=function(r,e,t){for(var a=ep(null),i=0,n=e.length;i<n;i++){var o=e[i];a[t+o]=pP(r,o)}return a[tp]=null,a};Er&&Kx({target:"JSON",stat:!0,arity:3,forced:ap||Qf||!nn},{stringify:function(e,t,a){var i=cn(t)?t:void 0,n=i?void 0:cP(t),o=n&&dP(n),s=[],v=[],c=[],l,f=!1,p=!0,d=sP(e,function(M,B){if(M=Qx(M),n){if(M===tp){Vf(v),l=Vf(c);return}if(p)p=!1;else if(this!==l&&!vn(this)&&!Kf(n,M))return}else i&&(B=sn(i,this,M,B));if(oP(B))return nn?B:(f=!0,on+(Jt(s,B.rawJSON)-1));if(n&&fP(B)){if(Kf(v,B))throw new Zx("Converting circular structure to JSON");var Lr=hP(B,n,o);return Jt(v,B),Jt(c,l),l=Lr,o&&(f=!0),Lr}return B},a);if(typeof d!="string"||(Qf&&(d=aP(d,nP,vP)),!f))return d;for(var h="",y=d.length,g=0;g<y;g++){var E=un(d,g);if(E==='"'){var N=zx(d,++g).end-1,R=We(d,g,N);We(R,0,zf)===on?h+=s[We(R,zf)]:We(R,0,Xf)===fn?h+='"'+We(R,Xf)+'"':h+='"'+R+'"',g=N}else h+=E}return h}})});var np=u(function(){"use strict";var qP=S(),ip=Math.hypot,gP=Math.abs,yP=Math.sqrt,SP=!!ip&&ip(1/0,NaN)!==1/0;qP({target:"Math",stat:!0,arity:2,forced:SP},{hypot:function(e,t){for(var a=0,i=0,n=arguments.length,o=0,s,v;i<n;)s=gP(arguments[i++]),o<s?(v=o/s,a=a*v*v+1,o=s):s>0?(v=s/o,a+=v*v):a+=s;return o===1/0?1/0:o*yP(a)}})});var vp=u(function(YL,sp){"use strict";var up=w(),OP=b(),bP=I(),EP=O(),dn=Te(),mP=me(),IP=fe(),TP=V(),RP=pt(),Wr=Object.assign,op=Object.defineProperty,xP=OP([].concat);sp.exports=!Wr||EP(function(){if(up&&Wr({b:1},Wr(op({},"a",{enumerable:!0,get:function(){op(this,"b",{value:3,enumerable:!1})}}),{b:2})).b!==1)return!0;var r={},e={},t=Symbol("assign detection"),a="abcdefghijklmnopqrst";return r[t]=7,a.split("").forEach(function(i){e[i]=i}),Wr({},r)[t]!==7||dn(Wr({},e)).join("")!==a})?function(e,t){for(var a=TP(e),i=arguments.length,n=1,o=mP.f,s=IP.f;i>n;)for(var v=RP(arguments[n++]),c=o?xP(dn(v),o(v)):dn(v),l=c.length,f=0,p;l>f;)p=c[f++],(!up||bP(s,v,p))&&(a[p]=v[p]);return a}:Wr});var lp=u(function(){"use strict";var PP=S(),cp=vp();PP({target:"Object",stat:!0,arity:2,forced:Object.assign!==cp},{assign:cp})});var gp=u(function(QL,qp){"use strict";var pp=w(),wP=O(),dp=b(),CP=je(),_P=Te(),AP=Q(),NP=fe().f,hp=dp(NP),jP=dp([].push),DP=pp&&wP(function(){var r=Object.create(null);return r[2]=2,!hp(r,2)}),fp=function(r){return function(e){for(var t=AP(e),a=_P(t),i=DP&&CP(t)===null,n=a.length,o=0,s=[],v;n>o;)v=a[o++],(!pp||(i?v in t:hp(t,v)))&&jP(s,r?[v,t[v]]:t[v]);return s}};qp.exports={entries:fp(!0),values:fp(!1)}});var yp=u(function(){"use strict";var FP=S(),LP=gp().entries;FP({target:"Object",stat:!0},{entries:function(e){return LP(e)}})});var Sp=u(function(){"use strict";var UP=S(),$P=w(),MP=fi(),BP=Q(),kP=Br(),GP=cr();UP({target:"Object",stat:!0,sham:!$P},{getOwnPropertyDescriptors:function(e){for(var t=BP(e),a=kP.f,i=MP(t),n={},o=0,s,v;i.length>o;)v=a(t,s=i[o++]),v!==void 0&&GP(n,s,v);return n}})});var bp=u(function(aU,Op){"use strict";var KP=_t(),WP=Pe();Op.exports=KP?{}.toString:function(){return"[object "+WP(this)+"]"}});var Ep=u(function(){"use strict";var HP=_t(),VP=L(),JP=bp();HP||VP(Object.prototype,"toString",JP,{unsafe:!0})});var hn=u(function(uU,mp){"use strict";var Ve=m(),YP=Ur(),zP=X(),zt=function(r){return YP.slice(0,r.length)===r};mp.exports=function(){return zt("Bun/")?"BUN":zt("Cloudflare-Workers")?"CLOUDFLARE":zt("Deno/")?"DENO":zt("Node.js/")?"NODE":Ve.Bun&&typeof Bun.version=="string"?"BUN":Ve.Deno&&typeof Deno.version=="object"?"DENO":zP(Ve.process)==="process"?"NODE":Ve.window&&Ve.document?"BROWSER":"REST"}()});var Xt=u(function(oU,Ip){"use strict";var XP=hn();Ip.exports=XP==="NODE"});var qn=u(function(sU,Tp){"use strict";var QP=m();Tp.exports=QP});var Pp=u(function(vU,xp){"use strict";var ZP=k(),rw=Pr(),ew=T(),tw=w(),Rp=ew("species");xp.exports=function(r){var e=ZP(r);tw&&e&&!e[Rp]&&rw(e,Rp,{configurable:!0,get:function(){return this}})}});var Cp=u(function(cU,wp){"use strict";var aw=Ce(),iw=$r(),nw=TypeError;wp.exports=function(r){if(aw(r))return r;throw new nw(iw(r)+" is not a constructor")}});var gn=u(function(lU,Ap){"use strict";var _p=P(),uw=Cp(),ow=pe(),sw=T(),vw=sw("species");Ap.exports=function(r,e){var t=_p(r).constructor,a;return t===void 0||ow(a=_p(t)[vw])?e:uw(a)}});var Je=u(function(fU,Np){"use strict";var cw=TypeError;Np.exports=function(r,e){if(r<e)throw new cw("Not enough arguments");return r}});var yn=u(function(pU,Dp){"use strict";var jp=Ur();Dp.exports=/ipad|iphone|ipod/i.test(jp)&&/applewebkit/i.test(jp)});var xn=u(function(dU,Kp){"use strict";var W=m(),lw=Bt(),fw=Or(),Fp=x(),pw=_(),Gp=O(),Lp=hi(),dw=Me(),Up=ge(),hw=Je(),qw=yn(),gw=Xt(),In=W.setImmediate,Tn=W.clearImmediate,yw=W.process,Sn=W.Dispatch,Sw=W.Function,$p=W.MessageChannel,Ow=W.String,On=0,Ye={},Mp="onreadystatechange",ze,wr,bn,En;Gp(function(){ze=W.location});var Rn=function(r){if(pw(Ye,r)){var e=Ye[r];delete Ye[r],e()}},mn=function(r){return function(){Rn(r)}},Bp=function(r){Rn(r.data)},kp=function(r){W.postMessage(Ow(r),ze.protocol+"//"+ze.host)};(!In||!Tn)&&(In=function(e){hw(arguments.length,1);var t=Fp(e)?e:Sw(e),a=dw(arguments,1);return Ye[++On]=function(){lw(t,void 0,a)},wr(On),On},Tn=function(e){delete Ye[e]},gw?wr=function(r){yw.nextTick(mn(r))}:Sn&&Sn.now?wr=function(r){Sn.now(mn(r))}:$p&&!qw?(bn=new $p,En=bn.port2,bn.port1.onmessage=Bp,wr=fw(En.postMessage,En)):W.addEventListener&&Fp(W.postMessage)&&!W.importScripts&&ze&&ze.protocol!=="file:"&&!Gp(kp)?(wr=kp,W.addEventListener("message",Bp,!1)):Mp in Up("script")?wr=function(r){Lp.appendChild(Up("script"))[Mp]=function(){Lp.removeChild(this),Rn(r)}}:wr=function(r){setTimeout(mn(r),0)});Kp.exports={set:In,clear:Tn}});var Pn=u(function(hU,Hp){"use strict";var Wp=m(),bw=w(),Ew=Object.getOwnPropertyDescriptor;Hp.exports=function(r){if(!bw)return Wp[r];var e=Ew(Wp,r);return e&&e.value}});var wn=u(function(qU,Jp){"use strict";var Vp=function(){this.head=null,this.tail=null};Vp.prototype={add:function(r){var e={item:r,next:null},t=this.tail;t?t.next=e:this.head=e,this.tail=e},get:function(){var r=this.head;if(r){var e=this.head=r.next;return e===null&&(this.tail=null),r.item}}};Jp.exports=Vp});var zp=u(function(gU,Yp){"use strict";var mw=Ur();Yp.exports=/ipad|iphone|ipod/i.test(mw)&&typeof Pebble!="undefined"});var Qp=u(function(yU,Xp){"use strict";var Iw=Ur();Xp.exports=/web0s(?!.*chrome)/i.test(Iw)});var nd=u(function(SU,id){"use strict";var Vr=m(),Tw=Pn(),Zp=Or(),Cn=xn().set,Rw=wn(),xw=yn(),Pw=zp(),ww=Qp(),_n=Xt(),rd=Vr.MutationObserver||Vr.WebKitMutationObserver,ed=Vr.document,td=Vr.process,Qt=Vr.Promise,jn=Tw("queueMicrotask"),Hr,An,Nn,Zt,ad;jn||(Xe=new Rw,Qe=function(){var r,e;for(_n&&(r=td.domain)&&r.exit();e=Xe.get();)try{e()}catch(t){throw Xe.head&&Hr(),t}r&&r.enter()},!xw&&!_n&&!ww&&rd&&ed?(An=!0,Nn=ed.createTextNode(""),new rd(Qe).observe(Nn,{characterData:!0}),Hr=function(){Nn.data=An=!An}):!Pw&&Qt&&Qt.resolve?(Zt=Qt.resolve(void 0),Zt.constructor=Qt,ad=Zp(Zt.then,Zt),Hr=function(){ad(Qe)}):_n?Hr=function(){td.nextTick(Qe)}:(Cn=Zp(Cn,Vr),Hr=function(){Cn(Qe)}),jn=function(r){Xe.head||Hr(),Xe.add(r)});var Xe,Qe;id.exports=jn});var od=u(function(OU,ud){"use strict";ud.exports=function(r,e){try{arguments.length===1?console.error(r):console.error(r,e)}catch(t){}}});var ra=u(function(bU,sd){"use strict";sd.exports=function(r){try{return{error:!1,value:r()}}catch(e){return{error:!0,value:e}}}});var Jr=u(function(EU,vd){"use strict";var Cw=m();vd.exports=Cw.Promise});var Yr=u(function(mU,pd){"use strict";var _w=m(),Ze=Jr(),Aw=x(),Nw=pi(),jw=St(),Dw=T(),cd=hn(),Fw=F(),Dn=de(),ld=Ze&&Ze.prototype,Lw=Dw("species"),Fn=!1,fd=Aw(_w.PromiseRejectionEvent),Uw=Nw("Promise",function(){var r=jw(Ze),e=r!==String(Ze);if(!e&&Dn===66||Fw&&!(ld.catch&&ld.finally))return!0;if(!Dn||Dn<51||!/native code/.test(r)){var t=new Ze(function(n){n(1)}),a=function(n){n(function(){},function(){})},i=t.constructor={};if(i[Lw]=a,Fn=t.then(function(){})instanceof a,!Fn)return!0}return!e&&(cd==="BROWSER"||cd==="DENO")&&!fd});pd.exports={CONSTRUCTOR:Uw,REJECTION_EVENT:fd,SUBCLASSING:Fn}});var zr=u(function(IU,hd){"use strict";var dd=H(),$w=TypeError,Mw=function(r){var e,t;this.promise=new r(function(a,i){if(e!==void 0||t!==void 0)throw new $w("Bad Promise constructor");e=a,t=i}),this.resolve=dd(e),this.reject=dd(t)};hd.exports.f=function(r){return new Mw(r)}});var Dd=u(function(){"use strict";var Bw=S(),kw=F(),ia=Xt(),mr=m(),Gw=qn(),re=I(),qd=L(),gd=Fe(),Kw=Rr(),Ww=Pp(),Hw=H(),aa=x(),Vw=C(),Jw=Gt(),Yw=gn(),Ed=xn().set,Bn=nd(),zw=od(),Xw=ra(),Qw=wn(),md=ar(),na=Jr(),kn=Yr(),Id=zr(),ua="Promise",Td=kn.CONSTRUCTOR,Zw=kn.REJECTION_EVENT,r0=kn.SUBCLASSING,Ln=md.getterFor(ua),e0=md.set,Xr=na&&na.prototype,Cr=na,ea=Xr,Rd=mr.TypeError,Un=mr.document,Gn=mr.process,$n=Id.f,t0=$n,a0=!!(Un&&Un.createEvent&&mr.dispatchEvent),xd="unhandledrejection",i0="rejectionhandled",yd=0,Pd=1,n0=2,Kn=1,wd=2,ta,Sd,Cd,Od,_d=function(r){var e;return Vw(r)&&aa(e=r.then)?e:!1},Ad=function(r,e){var t=e.value,a=e.state===Pd,i=a?r.ok:r.fail,n=r.resolve,o=r.reject,s=r.domain,v,c,l;try{i?(a||(e.rejection===wd&&o0(e),e.rejection=Kn),i===!0?v=t:(s&&s.enter(),v=i(t),s&&(s.exit(),l=!0)),v===r.promise?o(new Rd("Promise-chain cycle")):(c=_d(v))?re(c,v,n,o):n(v)):o(t)}catch(f){s&&!l&&s.exit(),o(f)}},Nd=function(r,e){r.notified||(r.notified=!0,Bn(function(){for(var t=r.reactions,a;a=t.get();)Ad(a,r);r.notified=!1,e&&!r.rejection&&u0(r)}))},jd=function(r,e,t){var a,i;a0?(a=Un.createEvent("Event"),a.promise=e,a.reason=t,a.initEvent(r,!1,!0),mr.dispatchEvent(a)):a={promise:e,reason:t},!Zw&&(i=mr["on"+r])?i(a):r===xd&&zw("Unhandled promise rejection",t)},u0=function(r){re(Ed,mr,function(){var e=r.facade,t=r.value,a=bd(r),i;if(a&&(i=Xw(function(){ia?Gn.emit("unhandledRejection",t,e):jd(xd,e,t)}),r.rejection=ia||bd(r)?wd:Kn,i.error))throw i.value})},bd=function(r){return r.rejection!==Kn&&!r.parent},o0=function(r){re(Ed,mr,function(){var e=r.facade;ia?Gn.emit("rejectionHandled",e):jd(i0,e,r.value)})},Qr=function(r,e,t){return function(a){r(e,a,t)}},Zr=function(r,e,t){r.done||(r.done=!0,t&&(r=t),r.value=e,r.state=n0,Nd(r,!0))},Mn=function(r,e,t){if(!r.done){r.done=!0,t&&(r=t);try{if(r.facade===e)throw new Rd("Promise can't be resolved itself");var a=_d(e);a?Bn(function(){var i={done:!1};try{re(a,e,Qr(Mn,i,r),Qr(Zr,i,r))}catch(n){Zr(i,n,r)}}):(r.value=e,r.state=Pd,Nd(r,!1))}catch(i){Zr({done:!1},i,r)}}};if(Td&&(Cr=function(e){Jw(this,ea),Hw(e),re(ta,this);var t=Ln(this);try{e(Qr(Mn,t),Qr(Zr,t))}catch(a){Zr(t,a)}},ea=Cr.prototype,ta=function(e){e0(this,{type:ua,done:!1,notified:!1,parent:!1,reactions:new Qw,rejection:!1,state:yd,value:null})},ta.prototype=qd(ea,"then",function(e,t){var a=Ln(this),i=$n(Yw(this,Cr));return a.parent=!0,i.ok=aa(e)?e:!0,i.fail=aa(t)&&t,i.domain=ia?Gn.domain:void 0,a.state===yd?a.reactions.add(i):Bn(function(){Ad(i,a)}),i.promise}),Sd=function(){var r=new ta,e=Ln(r);this.promise=r,this.resolve=Qr(Mn,e),this.reject=Qr(Zr,e)},Id.f=$n=function(r){return r===Cr||r===Cd?new Sd(r):t0(r)},!kw&&aa(na)&&Xr!==Object.prototype)){Od=Xr.then,r0||qd(Xr,"then",function(e,t){var a=this;return new Cr(function(i,n){re(Od,a,i,n)}).then(e,t)},{unsafe:!0});try{delete Xr.constructor}catch(r){}gd&&gd(Xr,ea)}Bw({global:!0,constructor:!0,wrap:!0,forced:Td},{Promise:Cr});Cd=Gw.Promise;Kw(Cr,ua,!1,!0);Ww(ua)});var Wn=u(function(xU,Fd){"use strict";var s0=Jr(),v0=Ri(),c0=Yr().CONSTRUCTOR;Fd.exports=c0||!v0(function(r){s0.all(r).then(void 0,function(){})})});var Ld=u(function(){"use strict";var l0=S(),f0=I(),p0=H(),d0=zr(),h0=ra(),q0=Ke(),g0=Wn();l0({target:"Promise",stat:!0,forced:g0},{all:function(e){var t=this,a=d0.f(t),i=a.resolve,n=a.reject,o=h0(function(){var s=p0(t.resolve),v=[],c=0,l=1;q0(e,function(f){var p=c++,d=!1;l++,f0(s,t,f).then(function(h){d||(d=!0,v[p]=h,--l||i(v))},n)}),--l||i(v)});return o.error&&n(o.value),a.promise}})});var $d=u(function(){"use strict";var y0=S(),S0=F(),O0=Yr().CONSTRUCTOR,Vn=Jr(),b0=k(),E0=x(),m0=L(),Ud=Vn&&Vn.prototype;y0({target:"Promise",proto:!0,forced:O0,real:!0},{catch:function(r){return this.then(void 0,r)}});!S0&&E0(Vn)&&(Hn=b0("Promise").prototype.catch,Ud.catch!==Hn&&m0(Ud,"catch",Hn,{unsafe:!0}));var Hn});var Md=u(function(){"use strict";var I0=S(),T0=I(),R0=H(),x0=zr(),P0=ra(),w0=Ke(),C0=Wn();I0({target:"Promise",stat:!0,forced:C0},{race:function(e){var t=this,a=x0.f(t),i=a.reject,n=P0(function(){var o=R0(t.resolve);w0(e,function(s){T0(o,t,s).then(a.resolve,i)})});return n.error&&i(n.value),a.promise}})});var Bd=u(function(){"use strict";var _0=S(),A0=zr(),N0=Yr().CONSTRUCTOR;_0({target:"Promise",stat:!0,forced:N0},{reject:function(e){var t=A0.f(this),a=t.reject;return a(e),t.promise}})});var Gd=u(function(FU,kd){"use strict";var j0=P(),D0=C(),F0=zr();kd.exports=function(r,e){if(j0(r),D0(e)&&e.constructor===r)return e;var t=F0.f(r),a=t.resolve;return a(e),t.promise}});var Hd=u(function(){"use strict";var L0=S(),U0=k(),Kd=F(),$0=Jr(),Wd=Yr().CONSTRUCTOR,M0=Gd(),B0=U0("Promise"),k0=Kd&&!Wd;L0({target:"Promise",stat:!0,forced:Kd||Wd},{resolve:function(e){return M0(k0&&this===B0?$0:this,e)}})});var Vd=u(function(){"use strict";Dd();Ld();$d();Md();Bd();Hd()});var Jn=u(function(BU,Jd){"use strict";var G0=P();Jd.exports=function(){var r=G0(this),e="";return r.hasIndices&&(e+="d"),r.global&&(e+="g"),r.ignoreCase&&(e+="i"),r.multiline&&(e+="m"),r.dotAll&&(e+="s"),r.unicode&&(e+="u"),r.unicodeSets&&(e+="v"),r.sticky&&(e+="y"),e}});var Qn=u(function(kU,Yd){"use strict";var Yn=O(),K0=m(),zn=K0.RegExp,Xn=Yn(function(){var r=zn("a","y");return r.lastIndex=2,r.exec("abcd")!==null}),W0=Xn||Yn(function(){return!zn("a","y").sticky}),H0=Xn||Yn(function(){var r=zn("^r","gy");return r.lastIndex=2,r.exec("str")!==null});Yd.exports={BROKEN_CARET:H0,MISSED_STICKY:W0,UNSUPPORTED_Y:Xn}});var Xd=u(function(GU,zd){"use strict";var V0=O(),J0=m(),Y0=J0.RegExp;zd.exports=V0(function(){var r=Y0(".","s");return!(r.dotAll&&r.test("\n")&&r.flags==="s")})});var Zd=u(function(KU,Qd){"use strict";var z0=O(),X0=m(),Q0=X0.RegExp;Qd.exports=z0(function(){var r=Q0("(?<a>b)","g");return r.exec("b").groups.a!=="b"||"b".replace(r,"$<a>c")!=="bc"})});var va=u(function(WU,ah){"use strict";var ee=I(),sa=b(),Z0=A(),rC=Jn(),eC=Qn(),tC=Ir(),aC=vr(),iC=ar().get,nC=Xd(),uC=Zd(),oC=tC("native-string-replace",String.prototype.replace),oa=RegExp.prototype.exec,Zn=oa,sC=sa("".charAt),vC=sa("".indexOf),cC=sa("".replace),rh=sa("".slice),ru=function(){var r=/a/,e=/b*/g;return ee(oa,r,"a"),ee(oa,e,"a"),r.lastIndex!==0||e.lastIndex!==0}(),th=eC.BROKEN_CARET,eu=/()??/.exec("")[1]!==void 0,lC=ru||eu||th||nC||uC,eh=function(r,e){for(var t=r.groups=aC(null),a=0;a<e.length;a++){var i=e[a];t[i[0]]=r[i[1]]}};lC&&(Zn=function(e){var t=this,a=iC(t),i=Z0(e),n=a.raw,o,s,v;if(n)return n.lastIndex=t.lastIndex,o=ee(Zn,n,i),t.lastIndex=n.lastIndex,o&&a.groups&&eh(o,a.groups),o;var c=a.groups,l=th&&t.sticky,f=ee(rC,t),p=t.source,d=0,h=i;if(l){f=cC(f,"y",""),vC(f,"g")===-1&&(f+="g"),h=rh(i,t.lastIndex);var y=t.lastIndex>0&&sC(i,t.lastIndex-1);t.lastIndex>0&&(!t.multiline||t.multiline&&y!=="\n"&&y!=="\r"&&y!=="\u2028"&&y!=="\u2029")&&(p="(?: (?:"+p+"))",h=" "+h,d++),s=new RegExp("^(?:"+p+")",f)}eu&&(s=new RegExp("^"+p+"$(?!\\s)",f)),ru&&(v=t.lastIndex);var g=ee(oa,l?s:t,h);return l?g?(g.input=i,g[0]=rh(g[0],d),g.index=t.lastIndex,t.lastIndex+=g[0].length):t.lastIndex=0:ru&&g&&(t.lastIndex=t.global?g.index+g[0].length:v),eu&&g&&g.length>1&&ee(oC,g[0],s,function(){for(var E=1;E<arguments.length-2;E++)arguments[E]===void 0&&(g[E]=void 0)}),g&&c&&eh(g,c),g});ah.exports=Zn});var ca=u(function(){"use strict";var fC=S(),ih=va();fC({target:"RegExp",proto:!0,forced:/./.exec!==ih},{exec:ih})});var oh=u(function(){"use strict";ca();var pC=S(),nh=I(),dC=x(),uh=P(),hC=A(),qC=function(){var r=!1,e=/[ac]/;return e.exec=function(){return r=!0,/./.exec.apply(this,arguments)},e.test("abc")===!0&&r}(),gC=/./.test;pC({target:"RegExp",proto:!0,forced:!qC},{test:function(r){var e=uh(this),t=hC(r),a=e.exec;if(!dC(a))return nh(gC,e,t);var i=nh(a,e,t);return i===null?!1:(uh(i),!0)}})});var ch=u(function(zU,vh){"use strict";var yC=m(),SC=O(),sh=yC.RegExp,OC=!SC(function(){var r=!0;try{sh(".","d")}catch(v){r=!1}var e={},t="",a=r?"dgimsy":"gimsy",i=function(v,c){Object.defineProperty(e,v,{get:function(){return t+=c,!0}})},n={dotAll:"s",global:"g",ignoreCase:"i",multiline:"m",sticky:"y"};r&&(n.hasIndices="d");for(var o in n)i(o,n[o]);var s=Object.getOwnPropertyDescriptor(sh.prototype,"flags").get.call(e);return s!==a||t!==a});vh.exports={correct:OC}});var rt=u(function(XU,fh){"use strict";var bC=I(),EC=_(),mC=qr(),lh=ch(),IC=Jn(),TC=RegExp.prototype;fh.exports=lh.correct?function(r){return r.flags}:function(r){return!lh.correct&&mC(TC,r)&&!EC(r,"flags")?bC(IC,r):r.flags}});var qh=u(function(){"use strict";var RC=ye().PROPER,xC=L(),PC=P(),ph=A(),wC=O(),CC=rt(),tu="toString",dh=RegExp.prototype,hh=dh[tu],_C=wC(function(){return hh.call({source:"a",flags:"b"})!=="/a/b"}),AC=RC&&hh.name!==tu;(_C||AC)&&xC(dh,tu,function(){var e=PC(this),t=ph(e.source),a=ph(CC(e));return"/"+t+"/"+a},{unsafe:!0})});var gh=u(function(){"use strict";var NC=S(),jC=b(),DC=G(),FC=yr(),LC=A(),UC=O(),$C=jC("".charAt),MC=UC(function(){return"\uD842\uDFB7".at(-2)!=="\uD842"});NC({target:"String",proto:!0,forced:MC},{at:function(e){var t=LC(DC(this)),a=t.length,i=FC(e),n=i>=0?i:a+i;return n<0||n>=a?void 0:$C(t,n)}})});var Sh=u(function(t$,yh){"use strict";var BC=C(),kC=X(),GC=T(),KC=GC("match");yh.exports=function(r){var e;return BC(r)&&((e=r[KC])!==void 0?!!e:kC(r)==="RegExp")}});var au=u(function(a$,Oh){"use strict";var WC=Sh(),HC=TypeError;Oh.exports=function(r){if(WC(r))throw new HC("The method doesn't accept regular expressions");return r}});var iu=u(function(i$,bh){"use strict";var VC=T(),JC=VC("match");bh.exports=function(r){var e=/./;try{"/./"[r](e)}catch(t){try{return e[JC]=!1,"/./"[r](e)}catch(a){}}return!1}});var mh=u(function(){"use strict";var YC=S(),zC=b(),XC=au(),QC=G(),Eh=A(),ZC=iu(),r_=zC("".indexOf);YC({target:"String",proto:!0,forced:!ZC("includes")},{includes:function(e){return!!~r_(Eh(QC(this)),Eh(XC(e)),arguments.length>1?arguments[1]:void 0)}})});var uu=u(function(o$,Rh){"use strict";var nu=b(),e_=yr(),t_=A(),a_=G(),i_=nu("".charAt),Ih=nu("".charCodeAt),n_=nu("".slice),Th=function(r){return function(e,t){var a=t_(a_(e)),i=e_(t),n=a.length,o,s;return i<0||i>=n?r?"":void 0:(o=Ih(a,i),o<55296||o>56319||i+1===n||(s=Ih(a,i+1))<56320||s>57343?r?i_(a,i):o:r?n_(a,i,i+2):(o-55296<<10)+(s-56320)+65536)}};Rh.exports={codeAt:Th(!1),charAt:Th(!0)}});var Ch=u(function(){"use strict";var u_=uu().charAt,o_=A(),Ph=ar(),s_=Di(),xh=$e(),wh="String Iterator",v_=Ph.set,c_=Ph.getterFor(wh);s_(String,"String",function(r){v_(this,{type:wh,string:o_(r),index:0})},function(){var e=c_(this),t=e.string,a=e.index,i;return a>=t.length?xh(void 0,!0):(i=u_(t,a),e.index+=i.length,xh(i,!1))})});var et=u(function(c$,Dh){"use strict";ca();var _h=I(),Ah=L(),l_=va(),Nh=O(),jh=T(),f_=rr(),p_=jh("species"),ou=RegExp.prototype;Dh.exports=function(r,e,t,a){var i=jh(r),n=!Nh(function(){var c={};return c[i]=function(){return 7},""[r](c)!==7}),o=n&&!Nh(function(){var c=!1,l=/a/;if(r==="split"){var f={};f[p_]=function(){return l},l={constructor:f,flags:""},l[i]=/./[i]}return l.exec=function(){return c=!0,null},l[i](""),!c});if(!n||!o||t){var s=/./[i],v=e(i,""[r],function(c,l,f,p,d){var h=l.exec;return h===l_||h===ou.exec?n&&!d?{done:!0,value:_h(s,l,f,p)}:{done:!0,value:_h(c,f,l,p)}:{done:!1}});Ah(String.prototype,r,v[0]),Ah(ou,i,v[1])}a&&f_(ou[i],"sham",!0)}});var la=u(function(l$,Fh){"use strict";var d_=uu().charAt;Fh.exports=function(r,e,t){return e+(t&&d_(r,e).length||1)}});var tt=u(function(f$,Uh){"use strict";var Lh=I(),h_=P(),q_=x(),g_=X(),y_=va(),S_=TypeError;Uh.exports=function(r,e){var t=r.exec;if(q_(t)){var a=Lh(t,r,e);return a!==null&&h_(a),a}if(g_(r)==="RegExp")return Lh(y_,r,e);throw new S_("RegExp#exec called on incompatible receiver")}});var Mh=u(function(){"use strict";var O_=I(),b_=b(),E_=et(),m_=P(),I_=C(),T_=kr(),fa=A(),R_=G(),x_=sr(),P_=la(),w_=rt(),$h=tt(),su=b_("".indexOf);E_("match",function(r,e,t){return[function(i){var n=R_(this),o=I_(i)?x_(i,r):void 0;if(o)return O_(o,i,n);var s=fa(n);return new RegExp(i)[r](s)},function(a){var i=m_(this),n=fa(a),o=t(e,i,n);if(o.done)return o.value;var s=fa(w_(i));if(!~su(s,"g"))return $h(i,n);var v=!!~su(s,"u")||!!~su(s,"v");i.lastIndex=0;for(var c=[],l=0,f;(f=$h(i,n))!==null;){var p=fa(f[0]);c[l]=p,p===""&&(i.lastIndex=P_(n,T_(i.lastIndex),v)),l++}return l===0?null:c}]})});var kh=u(function(h$,Bh){"use strict";var lu=b(),C_=V(),__=Math.floor,vu=lu("".charAt),A_=lu("".replace),cu=lu("".slice),N_=/\$([$&'`]|\d{1,2}|<[^>]*>)/g,j_=/\$([$&'`]|\d{1,2})/g;Bh.exports=function(r,e,t,a,i,n){var o=t+r.length,s=a.length,v=j_;return i!==void 0&&(i=C_(i),v=N_),A_(n,v,function(c,l){var f;switch(vu(l,0)){case"$":return"$";case"&":return r;case"`":return cu(e,0,t);case"'":return cu(e,o);case"<":f=i[cu(l,1,-1)];break;default:var p=+l;if(p===0)return c;if(p>s){var d=__(p/10);return d===0?c:d<=s?a[d-1]===void 0?vu(l,1):a[d-1]+vu(l,1):c}f=a[p-1]}return f===void 0?"":f})}});var Hh=u(function(){"use strict";var D_=Bt(),Gh=I(),pa=b(),F_=et(),L_=O(),U_=P(),$_=x(),M_=C(),B_=yr(),k_=kr(),_r=A(),G_=G(),K_=la(),W_=sr(),H_=kh(),V_=rt(),J_=tt(),Y_=T(),pu=Y_("replace"),z_=Math.max,X_=Math.min,Q_=pa([].concat),fu=pa([].push),te=pa("".indexOf),Kh=pa("".slice),Z_=function(r){return r===void 0?r:String(r)},rA=function(){return"a".replace(/./,"$0")==="$0"}(),Wh=function(){return/./[pu]?/./[pu]("a","$0")==="":!1}(),eA=!L_(function(){var r=/./;return r.exec=function(){var e=[];return e.groups={a:"7"},e},"".replace(r,"$<a>")!=="7"});F_("replace",function(r,e,t){var a=Wh?"$":"$0";return[function(n,o){var s=G_(this),v=M_(n)?W_(n,pu):void 0;return v?Gh(v,n,s,o):Gh(e,_r(s),n,o)},function(i,n){var o=U_(this),s=_r(i),v=$_(n);v||(n=_r(n));var c=_r(V_(o));if(typeof n=="string"&&!~te(n,a)&&!~te(n,"$<")&&!~te(c,"y")){var l=t(e,o,s,n);if(l.done)return l.value}var f=!!~te(c,"g"),p;f&&(p=!!~te(c,"u")||!!~te(c,"v"),o.lastIndex=0);for(var d=[],h;h=J_(o,s),!(h===null||(fu(d,h),!f));){var y=_r(h[0]);y===""&&(o.lastIndex=K_(s,k_(o.lastIndex),p))}for(var g="",E=0,N=0;N<d.length;N++){h=d[N];for(var R=_r(h[0]),M=z_(X_(B_(h.index),s.length),0),B=[],Lr,ja=1;ja<h.length;ja++)fu(B,Z_(h[ja]));var Da=h.groups;if(v){var lo=Q_([R],B,M,s);Da!==void 0&&fu(lo,Da),Lr=_r(D_(n,void 0,lo))}else Lr=H_(R,s,M,B,Da,n);M>=E&&(g+=Kh(s,E,M)+Lr,E=M+R.length)}return g+Kh(s,E)}]},!eA||!rA||Wh)});var Jh=u(function(y$,Vh){"use strict";Vh.exports=Object.is||function(e,t){return e===t?e!==0||1/e===1/t:e!==e&&t!==t}});var Xh=u(function(){"use strict";var tA=I(),aA=et(),iA=P(),nA=C(),uA=G(),Yh=Jh(),zh=A(),oA=sr(),sA=tt();aA("search",function(r,e,t){return[function(i){var n=uA(this),o=nA(i)?oA(i,r):void 0;if(o)return tA(o,i,n);var s=zh(n);return new RegExp(i)[r](s)},function(a){var i=iA(this),n=zh(a),o=t(e,i,n);if(o.done)return o.value;var s=i.lastIndex;Yh(s,0)||(i.lastIndex=0);var v=sA(i,n);return Yh(i.lastIndex,s)||(i.lastIndex=s),v===null?-1:v.index}]})});var rq=u(function(){"use strict";var du=I(),yu=b(),vA=et(),cA=P(),lA=C(),fA=G(),pA=gn(),dA=la(),hA=kr(),hu=A(),qA=sr(),gA=rt(),Qh=tt(),yA=Qn(),SA=O(),ae=yA.UNSUPPORTED_Y,OA=4294967295,bA=Math.min,qu=yu([].push),gu=yu("".slice),da=yu("".indexOf),EA=!SA(function(){var r=/(?:)/,e=r.exec;r.exec=function(){return e.apply(this,arguments)};var t="ab".split(r);return t.length!==2||t[0]!=="a"||t[1]!=="b"}),Zh="abbc".split(/(b)*/)[1]==="c"||"test".split(/(?:)/,-1).length!==4||"ab".split(/(?:ab)*/).length!==2||".".split(/(.?)(.?)/).length!==4||".".split(/()()/).length>1||"".split(/.?/).length;vA("split",function(r,e,t){var a="0".split(void 0,0).length?function(i,n){return i===void 0&&n===0?[]:du(e,this,i,n)}:e;return[function(n,o){var s=fA(this),v=lA(n)?qA(n,r):void 0;return v?du(v,n,s,o):du(a,hu(s),n,o)},function(i,n){var o=cA(this),s=hu(i);if(!Zh){var v=t(a,o,s,n,a!==e);if(v.done)return v.value}var c=pA(o,RegExp),l=hu(gA(o)),f=!!~da(l,"u")||!!~da(l,"v");ae?~da(l,"g")||(l+="g"):~da(l,"y")||(l+="y");var p=new c(ae?"^(?:"+o.source+")":o,l),d=n===void 0?OA:n>>>0;if(d===0)return[];if(s.length===0)return Qh(p,s)===null?[s]:[];for(var h=0,y=0,g=[];y<s.length;){p.lastIndex=ae?0:y;var E=Qh(p,ae?gu(s,y):s),N;if(E===null||(N=bA(hA(p.lastIndex+(ae?y:0)),s.length))===h)y=dA(s,y,f);else{if(qu(g,gu(s,h,y)),g.length===d)return g;for(var R=1;R<=E.length-1;R++)if(qu(g,E[R]),g.length===d)return g;y=h=N}}return qu(g,gu(s,h)),g}]},Zh||!EA,ae)});var aq=u(function(){"use strict";var mA=S(),IA=jt(),TA=Br().f,RA=kr(),eq=A(),xA=au(),PA=G(),wA=iu(),CA=F(),_A=IA("".slice),AA=Math.min,tq=wA("startsWith"),NA=!CA&&!tq&&!!function(){var r=TA(String.prototype,"startsWith");return r&&!r.writable}();mA({target:"String",proto:!0,forced:!NA&&!tq},{startsWith:function(e){var t=eq(PA(this));xA(e);var a=eq(e),i=RA(AA(arguments.length>1?arguments[1]:void 0,t.length));return _A(t,i,i+a.length)===a}})});var Su=u(function(T$,iq){"use strict";iq.exports="	\n\v\f\r \xA0\u1680\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200A\u202F\u205F\u3000\u2028\u2029\uFEFF"});var oq=u(function(R$,uq){"use strict";var jA=b(),DA=G(),FA=A(),bu=Su(),nq=jA("".replace),LA=RegExp("^["+bu+"]+"),UA=RegExp("(^|[^"+bu+"])["+bu+"]+$"),Ou=function(r){return function(e){var t=FA(DA(e));return r&1&&(t=nq(t,LA,"")),r&2&&(t=nq(t,UA,"$1")),t}};uq.exports={start:Ou(1),end:Ou(2),trim:Ou(3)}});var lq=u(function(x$,cq){"use strict";var $A=ye().PROPER,MA=O(),sq=Su(),vq="\u200B\x85\u180E";cq.exports=function(r){return MA(function(){return!!sq[r]()||vq[r]()!==vq||$A&&sq[r].name!==r})}});var fq=u(function(){"use strict";var BA=S(),kA=oq().trim,GA=lq();BA({target:"String",proto:!0,forced:GA("trim")},{trim:function(){return kA(this)}})});var qq=u(function(C$,hq){"use strict";var KA=X(),WA=Q(),pq=Rt().f,HA=Me(),dq=typeof window=="object"&&window&&Object.getOwnPropertyNames?Object.getOwnPropertyNames(window):[],VA=function(r){try{return pq(r)}catch(e){return HA(dq)}};hq.exports.f=function(e){return dq&&KA(e)==="Window"?VA(e):pq(WA(e))}});var Eu=u(function(gq){"use strict";var JA=T();gq.f=JA});var ha=u(function(A$,Sq){"use strict";var yq=qn(),YA=_(),zA=Eu(),XA=K().f;Sq.exports=function(r){var e=yq.Symbol||(yq.Symbol={});YA(e,r)||XA(e,r,{value:zA.f(r)})}});var mu=u(function(N$,Oq){"use strict";var QA=I(),ZA=k(),rN=T(),eN=L();Oq.exports=function(){var r=ZA("Symbol"),e=r&&r.prototype,t=e&&e.valueOf,a=rN("toPrimitive");e&&!e[a]&&eN(e,a,function(i){return QA(t,this)},{arity:1})}});var Lq=u(function(){"use strict";var qa=S(),nt=m(),Au=I(),tN=b(),aN=F(),ie=w(),ne=gr(),iN=O(),j=_(),nN=qr(),xu=P(),ga=Q(),Nu=gt(),uN=A(),Pu=hr(),ue=vr(),mq=Te(),oN=Rt(),Iq=qq(),sN=me(),Tq=Br(),Rq=K(),vN=di(),xq=fe(),Iu=L(),cN=Pr(),ju=Ir(),lN=Se(),Pq=Oe(),bq=qe(),fN=T(),pN=Eu(),dN=ha(),hN=mu(),qN=Rr(),wq=ar(),ya=Kr().forEach,U=lN("hidden"),Sa="Symbol",it="prototype",gN=wq.set,Eq=wq.getterFor(Sa),Y=Object[it],Ar=nt.Symbol,at=Ar&&Ar[it],yN=nt.RangeError,SN=nt.TypeError,Tu=nt.QObject,Cq=Tq.f,Nr=Rq.f,_q=Iq.f,ON=xq.f,Aq=tN([].push),fr=ju("symbols"),ut=ju("op-symbols"),bN=ju("wks"),wu=!Tu||!Tu[it]||!Tu[it].findChild,Nq=function(r,e,t){var a=Cq(Y,e);return a&&delete Y[e],Nr(r,e,t),a&&r!==Y&&Nr(Y,e,a),r},Cu=ie&&iN(function(){return ue(Nr({},"a",{get:function(){return Nr(this,"a",{value:7}).a}})).a!==7})?Nq:Nr,Ru=function(r,e){var t=fr[r]=ue(at);return gN(t,{type:Sa,tag:r,description:e}),ie||(t.description=e),t},Oa=function(e,t,a){e===Y&&Oa(ut,t,a),xu(e);var i=Nu(t);return xu(a),j(fr,i)?(("enumerable"in a?!a.enumerable:!j(e,i)||j(e,U)&&e[U][i])?(j(e,U)||Nr(e,U,Pu(1,ue(null))),e[U][i]=!0):(j(e,U)&&e[U][i]&&(e[U][i]=!1),a=ue(a,{enumerable:Pu(0,!1)})),Cu(e,i,a)):Nr(e,i,a)},Du=function(e,t){xu(e);var a=ga(t),i=mq(a).concat(Fq(a));return ya(i,function(n){(!ie||Au(_u,a,n))&&Oa(e,n,a[n])}),e},EN=function(e,t){return t===void 0?ue(e):Du(ue(e),t)},_u=function(e){var t=Nu(e),a=Au(ON,this,t);return this===Y&&j(fr,t)&&!j(ut,t)?!1:a||!j(this,t)||!j(fr,t)||j(this,U)&&this[U][t]?a:!0},jq=function(e,t){var a=ga(e),i=Nu(t);if(!(a===Y&&j(fr,i)&&!j(ut,i))){var n=Cq(a,i);return n&&j(fr,i)&&!(j(a,U)&&a[U][i])&&(n.enumerable=!0),n}},Dq=function(e){var t=_q(ga(e)),a=[];return ya(t,function(i){!j(fr,i)&&!j(Pq,i)&&Aq(a,i)}),a},Fq=function(r){var e=r===Y,t=_q(e?ut:ga(r)),a=[];return ya(t,function(i){j(fr,i)&&(!e||j(Y,i))&&Aq(a,fr[i])}),a};ne||(Ar=function(){if(nN(at,this))throw new SN("Symbol is not a constructor");var e=!arguments.length||arguments[0]===void 0?void 0:uN(arguments[0]),t=bq(e),a=function(i){var n=this===void 0?nt:this;n===Y&&Au(a,ut,i),j(n,U)&&j(n[U],t)&&(n[U][t]=!1);var o=Pu(1,i);try{Cu(n,t,o)}catch(s){if(!(s instanceof yN))throw s;Nq(n,t,o)}};return ie&&wu&&Cu(Y,t,{configurable:!0,set:a}),Ru(t,e)},at=Ar[it],Iu(at,"toString",function(){return Eq(this).tag}),Iu(Ar,"withoutSetter",function(r){return Ru(bq(r),r)}),xq.f=_u,Rq.f=Oa,vN.f=Du,Tq.f=jq,oN.f=Iq.f=Dq,sN.f=Fq,pN.f=function(r){return Ru(fN(r),r)},ie&&(cN(at,"description",{configurable:!0,get:function(){return Eq(this).description}}),aN||Iu(Y,"propertyIsEnumerable",_u,{unsafe:!0})));qa({global:!0,constructor:!0,wrap:!0,forced:!ne,sham:!ne},{Symbol:Ar});ya(mq(bN),function(r){dN(r)});qa({target:Sa,stat:!0,forced:!ne},{useSetter:function(){wu=!0},useSimple:function(){wu=!1}});qa({target:"Object",stat:!0,forced:!ne,sham:!ie},{create:EN,defineProperty:Oa,defineProperties:Du,getOwnPropertyDescriptor:jq});qa({target:"Object",stat:!0,forced:!ne},{getOwnPropertyNames:Dq});hN();qN(Ar,Sa);Pq[U]=!0});var Fu=u(function(F$,Uq){"use strict";var mN=gr();Uq.exports=mN&&!!Symbol.for&&!!Symbol.keyFor});var Mq=u(function(){"use strict";var IN=S(),TN=k(),RN=_(),xN=A(),$q=Ir(),PN=Fu(),Lu=$q("string-to-symbol-registry"),wN=$q("symbol-to-string-registry");IN({target:"Symbol",stat:!0,forced:!PN},{for:function(r){var e=xN(r);if(RN(Lu,e))return Lu[e];var t=TN("Symbol")(e);return Lu[e]=t,wN[t]=e,t}})});var kq=u(function(){"use strict";var CN=S(),_N=_(),AN=he(),NN=$r(),jN=Ir(),DN=Fu(),Bq=jN("symbol-to-string-registry");CN({target:"Symbol",stat:!0,forced:!DN},{keyFor:function(e){if(!AN(e))throw new TypeError(NN(e)+" is not a symbol");if(_N(Bq,e))return Bq[e]}})});var Kq=u(function(){"use strict";var FN=S(),LN=gr(),UN=O(),Gq=me(),$N=V(),MN=!LN||UN(function(){Gq.f(1)});FN({target:"Object",stat:!0,forced:MN},{getOwnPropertySymbols:function(e){var t=Gq.f;return t?t($N(e)):[]}})});var Wq=u(function(){"use strict";Lq();Mq();kq();pn();Kq()});var rg=u(function(){"use strict";var BN=S(),kN=w(),GN=m(),KN=I(),ba=b(),WN=_(),HN=x(),VN=qr(),Hq=A(),JN=Pr(),YN=xt(),pr=GN.Symbol,jr=pr&&pr.prototype;kN&&HN(pr)&&(!("description"in jr)||pr().description!==void 0)&&(Ea={},Dr=function(){var e=arguments.length<1||arguments[0]===void 0?void 0:Hq(arguments[0]),t=VN(jr,this)?new pr(e):e===void 0?pr():pr(e);return e===""&&(Ea[t]=!0),t},YN(Dr,pr),Vq=Dr.for,Dr.for=function(r){var e=Hq(r),t=KN(Vq,this,e);return e===""&&(Ea[t]=!0),t},Dr.prototype=jr,jr.constructor=Dr,Jq=String(pr("description detection"))==="Symbol(description detection)",Yq=ba(jr.valueOf),zq=ba(jr.toString),Xq=/^Symbol\((.*)\)[^)]+$/,Qq=ba("".replace),Zq=ba("".slice),JN(jr,"description",{configurable:!0,get:function(){var e=Yq(this);if(WN(Ea,e))return"";var t=zq(e),a=Jq?Zq(t,7,-1):Qq(t,Xq,"$1");return a===""?void 0:a}}),BN({global:!0,constructor:!0,forced:!0},{Symbol:Dr}));var Ea,Dr,Vq,Jq,Yq,zq,Xq,Qq,Zq});var eg=u(function(){"use strict";var zN=ha();zN("iterator")});var tg=u(function(){"use strict";var XN=ha(),QN=mu();XN("toPrimitive");QN()});var cg=u(function(){"use strict";var ZN=S(),r1=w(),Wu=m(),e1=k(),ma=b(),t1=I(),sg=x(),a1=C(),i1=Sr(),n1=_(),u1=A(),ag=J(),ku=cr(),vg=O(),o1=tn(),s1=gr(),ig=Wu.JSON,v1=Wu.Number,dr=Wu.SyntaxError,Hu=ig&&ig.parse,c1=e1("Object","keys"),l1=Object.getOwnPropertyDescriptor,D=ma("".charAt),Uu=ma("".slice),$u=ma(/./.exec),ng=ma([].push),Mu=/^\d$/,f1=/^[1-9]$/,p1=/^[\d-]$/,ot=/^[\t\n\r ]$/,Bu=0,ug=1,d1=function(r,e){r=u1(r);var t=new Ku(r,0),a=t.parse(),i=a.value,n=t.skip(ot,a.end);if(n<r.length)throw new dr('Unexpected extra character: "'+D(r,n)+'" after the parsed data at: '+n);return sg(e)?Gu({"":i},"",e,a):i},Gu=function(r,e,t,a){var i=r[e],n=a&&i===a.value,o=n&&typeof a.source=="string"?{source:a.source}:{},s,v,c,l,f;if(a1(i)){var p=i1(i),d=n?a.nodes:p?[]:{};if(p)for(s=d.length,c=ag(i),l=0;l<c;l++)og(i,l,Gu(i,""+l,t,l<s?d[l]:void 0));else for(v=c1(i),c=ag(v),l=0;l<c;l++)f=v[l],og(i,f,Gu(i,f,t,n1(d,f)?d[f]:void 0))}return t1(t,r,e,i,o)},og=function(r,e,t){if(r1){var a=l1(r,e);if(a&&!a.configurable)return}t===void 0?delete r[e]:ku(r,e,t)},h1=function(r,e,t,a){this.value=r,this.end=e,this.source=t,this.nodes=a},Ku=function(r,e){this.source=r,this.index=e};Ku.prototype={fork:function(r){return new Ku(this.source,r)},parse:function(){var r=this.source,e=this.skip(ot,this.index),t=this.fork(e),a=D(r,e);if($u(p1,a))return t.number();switch(a){case"{":return t.object();case"[":return t.array();case'"':return t.string();case"t":return t.keyword(!0);case"f":return t.keyword(!1);case"n":return t.keyword(null)}throw new dr('Unexpected character: "'+a+'" at: '+e)},node:function(r,e,t,a,i){return new h1(e,a,r?null:Uu(this.source,t,a),i)},object:function(){for(var r=this.source,e=this.index+1,t=!1,a={},i={},n=!1;e<r.length;){if(e=this.until(['"',"}"],e),D(r,e)==="}"&&!t){e++,n=!0;break}var o=this.fork(e).string(),s=o.value;e=o.end,e=this.until([":"],e)+1,e=this.skip(ot,e),o=this.fork(e).parse(),ku(i,s,o),ku(a,s,o.value),e=this.until([",","}"],o.end);var v=D(r,e);if(v===",")t=!0,e++;else if(v==="}"){e++,n=!0;break}}if(!n)throw new dr("Unterminated object at: "+e);return this.node(ug,a,this.index,e,i)},array:function(){for(var r=this.source,e=this.index+1,t=!1,a=[],i=[],n=!1;e<r.length;){if(e=this.skip(ot,e),D(r,e)==="]"&&!t){e++,n=!0;break}var o=this.fork(e).parse();if(ng(i,o),ng(a,o.value),e=this.until([",","]"],o.end),D(r,e)===",")t=!0,e++;else if(D(r,e)==="]"){e++,n=!0;break}}if(!n)throw new dr("Unterminated array at: "+e);return this.node(ug,a,this.index,e,i)},string:function(){var r=this.index,e=o1(this.source,this.index+1);return this.node(Bu,e.value,r,e.end)},number:function(){var r=this.source,e=this.index,t=e;if(D(r,t)==="-"&&t++,D(r,t)==="0")t++;else if($u(f1,D(r,t)))t=this.skip(Mu,t+1);else throw new dr("Failed to parse number at: "+t);if(D(r,t)==="."){var a=t+1;if(t=this.skip(Mu,a),a===t)throw new dr("Failed to parse number's fraction at: "+t)}if(D(r,t)==="e"||D(r,t)==="E"){t++,(D(r,t)==="+"||D(r,t)==="-")&&t++;var i=t;if(t=this.skip(Mu,t),i===t)throw new dr("Failed to parse number's exponent value at: "+t)}return this.node(Bu,v1(Uu(r,e,t)),e,t)},keyword:function(r){var e=""+r,t=this.index,a=t+e.length;if(Uu(this.source,t,a)!==e)throw new dr("Failed to parse value at: "+t);return this.node(Bu,r,t,a)},skip:function(r,e){for(var t=this.source;e<t.length&&$u(r,D(t,e));e++);return e},until:function(r,e){e=this.skip(ot,e);for(var t=D(this.source,e),a=0;a<r.length;a++)if(r[a]===t)return e;throw new dr('Unexpected character: "'+t+'" at: '+e)}};var q1=vg(function(){var r="9007199254740993",e;return Hu(r,function(t,a,i){e=i.source}),e!==r}),g1=s1&&!vg(function(){return 1/Hu("-0 	")!==-1/0});ZN({target:"JSON",stat:!0,forced:q1},{parse:function(e,t){return g1&&!sg(t)?Hu(e):d1(e,t)}})});var lg=u(function(){"use strict";cg()});var Vu=u(function(eM,fg){"use strict";fg.exports={CSSRuleList:0,CSSStyleDeclaration:0,CSSValueList:0,ClientRectList:0,DOMRectList:0,DOMStringList:0,DOMTokenList:1,DataTransferItemList:0,FileList:0,HTMLAllCollection:0,HTMLCollection:0,HTMLFormElement:0,HTMLSelectElement:0,MediaList:0,MimeTypeArray:0,NamedNodeMap:0,NodeList:1,PaintRequestList:0,Plugin:0,PluginArray:0,SVGLengthList:0,SVGNumberList:0,SVGPathSegList:0,SVGPointList:0,SVGStringList:0,SVGTransformList:0,SourceBufferList:0,StyleSheetList:0,TextTrackCueList:0,TextTrackList:0,TouchList:0}});var Yu=u(function(tM,dg){"use strict";var y1=ge(),Ju=y1("span").classList,pg=Ju&&Ju.constructor&&Ju.constructor.prototype;dg.exports=pg===Object.prototype?void 0:pg});var qg=u(function(aM,hg){"use strict";var S1=Kr().forEach,O1=xi(),b1=O1("forEach");hg.exports=b1?[].forEach:function(e){return S1(this,e,arguments.length>1?arguments[1]:void 0)}});var Og=u(function(){"use strict";var gg=m(),yg=Vu(),E1=Yu(),zu=qg(),m1=rr(),Sg=function(r){if(r&&r.forEach!==zu)try{m1(r,"forEach",zu)}catch(e){r.forEach=zu}};for(Ia in yg)yg[Ia]&&Sg(gg[Ia]&&gg[Ia].prototype);var Ia;Sg(E1)});var Tg=u(function(){"use strict";var bg=m(),mg=Vu(),I1=Yu(),st=Mt(),Eg=rr(),T1=Rr(),R1=T(),Xu=R1("iterator"),Qu=st.values,Ig=function(r,e){if(r){if(r[Xu]!==Qu)try{Eg(r,Xu,Qu)}catch(a){r[Xu]=Qu}if(T1(r,e,!0),mg[e]){for(var t in st)if(r[t]!==st[t])try{Eg(r,t,st[t])}catch(a){r[t]=st[t]}}}};for(Ta in mg)Ig(bg[Ta]&&bg[Ta].prototype,Ta);var Ta;Ig(I1,"DOMTokenList")});var Pg=u(function(sM,xg){"use strict";var x1=O(),P1=T(),w1=w(),Rg=F(),C1=P1("iterator");xg.exports=!x1(function(){var r=new URL("b?a=1&b=2&c=3","https://a"),e=r.searchParams,t=new URLSearchParams("a=1&a=2&b=3"),a="";return r.pathname="c%20d",e.forEach(function(i,n){e.delete("b"),a+=n+i}),t.delete("a",2),t.delete("b",void 0),Rg&&(!r.toJSON||!t.has("a",1)||t.has("a",2)||!t.has("a",void 0)||t.has("b"))||!e.size&&(Rg||!w1)||!e.sort||r.href!=="https://a/c%20d?a=1&c=3"||e.get("c")!=="3"||String(new URLSearchParams("?a=1"))!=="a=1"||!e[C1]||new URL("https://a@b").username!=="a"||new URLSearchParams(new URLSearchParams("a=b")).get("a")!=="b"||new URL("https://\u0442\u0435\u0441\u0442").host!=="xn--e1aybc"||new URL("https://a#\u0431").hash!=="#%D0%B1"||a!=="a1c3"||new URL("https://x",void 0).host!=="x"})});var _g=u(function(){"use strict";var _1=S(),A1=b(),N1=It(),j1=RangeError,wg=String.fromCharCode,Cg=String.fromCodePoint,D1=A1([].join),F1=!!Cg&&Cg.length!==1;_1({target:"String",stat:!0,arity:1,forced:F1},{fromCodePoint:function(e){for(var t=[],a=arguments.length,i=0,n;a>i;){if(n=+arguments[i],N1(n,1114111)!==n)throw new j1(n+" is not a valid code point");t[i++]=n<65536?wg(n):wg(((n-=65536)>>10)+55296,n%1024+56320)}return D1(t,"")}})});var Dg=u(function(lM,jg){"use strict";_g();var L1=k(),vt=b(),U1=String.fromCharCode,$1=L1("String","fromCodePoint"),Ag=encodeURIComponent,M1=parseInt,Zu=vt("".charAt),B1=vt([].push),k1=vt("".replace),G1=vt("".slice),K1=vt(/./.exec),Ra="\uFFFD",W1=/^[0-9a-f]+$/i,H1=/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDFFF]/g,Ng=function(r,e){var t=G1(r,e,e+2);return K1(W1,t)?M1(t,16):NaN},V1=function(r){for(var e=0,t=128;t>0&&r&t;t>>=1)e++;return e},J1=function(r){var e=null,t=r.length;switch(t){case 1:e=r[0];break;case 2:e=(r[0]&31)<<6|r[1]&63;break;case 3:e=(r[0]&15)<<12|(r[1]&63)<<6|r[2]&63;break;case 4:e=(r[0]&7)<<18|(r[1]&63)<<12|(r[2]&63)<<6|r[3]&63;break}return e===null||e>1114111||e>=55296&&e<=57343||e<(t>3?65536:t>2?2048:t>1?128:0)?null:e},Y1=function(r){return r.length===2?r:Ra},z1=function(r){for(var e=r.length,t="",a=0;a<e;){var i=Zu(r,a);if(i==="%"){if(Zu(r,a+1)==="%"||a+3>e){t+="%",a++;continue}var n=Ng(r,a+1);if(n!==n){t+=i,a++;continue}a+=2;var o=V1(n);if(o===0)i=U1(n);else{if(o===1||o>4){t+=Ra,a++;continue}for(var s=[n],v=1;v<o&&(a++,!(a+3>e||Zu(r,a)!=="%"));){var c=Ng(r,a+1);if(c!==c||c>191||c<128||v===1&&(n===224&&c<160||n===237&&c>159||n===240&&c<144||n===244&&c>143))break;B1(s,c),a+=2,v++}if(s.length!==o){t+=Ra;continue}var l=J1(s);if(l===null){for(var f=0;f<o;f++)t+=Ra;a++;continue}else i=$1(l)}}t+=i,a++}return t},X1=function(r){try{return Ag(r)}catch(e){return Ag(k1(r,H1,Y1))}};jg.exports={decode:z1,encode:X1}});var Ug=u(function(fM,Lg){"use strict";var Fg=Me(),Q1=Math.floor,ro=function(r,e){var t=r.length;if(t<8)for(var a=1,i,n;a<t;){for(n=a,i=r[a];n&&e(r[n-1],i)>0;)r[n]=r[--n];n!==a++&&(r[n]=i)}else for(var o=Q1(t/2),s=ro(Fg(r,0,o),e),v=ro(Fg(r,o),e),c=s.length,l=v.length,f=0,p=0;f<c||p<l;)r[f+p]=f<c&&p<l?e(s[f],v[p])<=0?s[f++]:v[p++]:f<c?s[f++]:v[p++];return r};Lg.exports=ro});var uy=u(function(pM,ny){"use strict";Mt();var no=S(),Z1=m(),uo=Pn(),xa=I(),or=b(),ct=w(),zg=Pg(),Xg=Dg(),Qg=L(),rj=Pr(),ej=Ki(),tj=Rr(),aj=Ni(),oo=ar(),Zg=Gt(),eo=x(),ij=_(),nj=Or(),uj=Pe(),oj=P(),ry=C(),$=A(),sj=vr(),$g=hr(),Mg=Ft(),vj=Ne(),Pa=$e(),oe=Je(),cj=T(),lj=Ug(),fj=cj("iterator"),ve="URLSearchParams",ey=ve+"Iterator",ty=oo.set,z=oo.getterFor(ve),pj=oo.getterFor(ey),dj=Xg.decode,hj=Xg.encode,Bg=uo("fetch"),Ca=uo("Request"),lt=uo("Headers"),to=Ca&&Ca.prototype,kg=lt&&lt.prototype,qj=Z1.TypeError,gj=or("".charAt),Gg=or([].join),Fr=or([].push),ay=or("".replace),yj=or([].shift),Kg=or([].splice),Wg=or("".split),Sj=or("".slice),Oj=/\+/g,Hg=function(r){return dj(ay(r,Oj," "))},bj=/[!'()~]|%20/g,Ej={"!":"%21","'":"%27","(":"%28",")":"%29","~":"%7E","%20":"+"},mj=function(r){return Ej[r]},Vg=function(r){return ay(hj(r),bj,mj)},ao=aj(function(e,t){ty(this,{type:ey,target:z(e).entries,index:0,kind:t})},ve,function(){var e=pj(this),t=e.target,a=e.index++;if(!t||a>=t.length)return e.target=null,Pa(void 0,!0);var i=t[a];switch(e.kind){case"keys":return Pa(i.key,!1);case"values":return Pa(i.value,!1)}return Pa([i.key,i.value],!1)},!0),iy=function(r){this.entries=[],this.url=null,r!==void 0&&(ry(r)?this.parseObject(r):this.parseQuery(typeof r=="string"?gj(r,0)==="?"?Sj(r,1):r:$(r)))};iy.prototype={type:ve,bindURL:function(r){this.url=r,this.update()},parseObject:function(r){var e=this.entries,t=vj(r),a,i,n,o,s,v,c;if(t)for(a=Mg(r,t),i=a.next;!(n=xa(i,a)).done;){if(o=Mg(oj(n.value)),s=o.next,(v=xa(s,o)).done||(c=xa(s,o)).done||!xa(s,o).done)throw new qj("Expected sequence with length 2");Fr(e,{key:$(v.value),value:$(c.value)})}else for(var l in r)ij(r,l)&&Fr(e,{key:l,value:$(r[l])})},parseQuery:function(r){if(r)for(var e=this.entries,t=Wg(r,"&"),a=0,i,n;a<t.length;)i=t[a++],i.length&&(n=Wg(i,"="),Fr(e,{key:Hg(yj(n)),value:Hg(Gg(n,"="))}))},serialize:function(){for(var r=this.entries,e=[],t=0,a;t<r.length;)a=r[t++],Fr(e,Vg(a.key)+"="+Vg(a.value));return Gg(e,"&")},update:function(){this.entries.length=0,this.parseQuery(this.url.query)},updateURL:function(){this.url&&this.url.update()}};var _a=function(){Zg(this,se);var e=arguments.length>0?arguments[0]:void 0,t=ty(this,new iy(e));ct||(this.size=t.entries.length)},se=_a.prototype;ej(se,{append:function(e,t){var a=z(this);oe(arguments.length,2),Fr(a.entries,{key:$(e),value:$(t)}),ct||this.size++,a.updateURL()},delete:function(r){for(var e=z(this),t=oe(arguments.length,1),a=e.entries,i=$(r),n=t<2?void 0:arguments[1],o=n===void 0?n:$(n),s=0;s<a.length;){var v=a[s];v.key===i&&(o===void 0||v.value===o)?Kg(a,s,1):s++}ct||(this.size=a.length),e.updateURL()},get:function(e){var t=z(this).entries;oe(arguments.length,1);for(var a=$(e),i=0;i<t.length;i++)if(t[i].key===a)return t[i].value;return null},getAll:function(e){var t=z(this).entries;oe(arguments.length,1);for(var a=$(e),i=[],n=0;n<t.length;n++)t[n].key===a&&Fr(i,t[n].value);return i},has:function(e){for(var t=z(this).entries,a=oe(arguments.length,1),i=$(e),n=a<2?void 0:arguments[1],o=n===void 0?n:$(n),s=0;s<t.length;){var v=t[s++];if(v.key===i&&(o===void 0||v.value===o))return!0}return!1},set:function(e,t){var a=z(this);oe(arguments.length,2);for(var i=a.entries,n=!1,o=$(e),s=$(t),v=0,c;v<i.length;v++)c=i[v],c.key===o&&(n?Kg(i,v--,1):(n=!0,c.value=s));n||Fr(i,{key:o,value:s}),ct||(this.size=i.length),a.updateURL()},sort:function(){var e=z(this);lj(e.entries,function(t,a){return t.key>a.key?1:-1}),e.updateURL()},forEach:function(e){for(var t=z(this).entries,a=nj(e,arguments.length>1?arguments[1]:void 0),i=0,n;i<t.length;)n=t[i++],a(n.value,n.key,this)},keys:function(){return new ao(this,"keys")},values:function(){return new ao(this,"values")},entries:function(){return new ao(this,"entries")}},{enumerable:!0});Qg(se,fj,se.entries,{name:"entries"});Qg(se,"toString",function(){return z(this).serialize()},{enumerable:!0});ct&&rj(se,"size",{get:function(){return z(this).entries.length},configurable:!0,enumerable:!0});tj(_a,ve);no({global:!0,constructor:!0,forced:!zg},{URLSearchParams:_a});!zg&&eo(lt)&&(Jg=or(kg.has),Yg=or(kg.set),io=function(r){if(ry(r)){var e=r.body,t;if(uj(e)===ve)return t=r.headers?new lt(r.headers):new lt,Jg(t,"content-type")||Yg(t,"content-type","application/x-www-form-urlencoded;charset=UTF-8"),sj(r,{body:$g(0,$(e)),headers:$g(0,t)})}return r},eo(Bg)&&no({global:!0,enumerable:!0,dontCallGetSet:!0,forced:!0},{fetch:function(e){return Bg(e,arguments.length>1?io(arguments[1]):{})}}),eo(Ca)&&(wa=function(e){return Zg(this,to),new Ca(e,arguments.length>1?io(arguments[1]):{})},to.constructor=wa,wa.prototype=to,no({global:!0,constructor:!0,dontCallGetSet:!0,forced:!0},{Request:wa})));var Jg,Yg,io,wa;ny.exports={URLSearchParams:_a,getState:z}});var oy=u(function(){"use strict";uy()});var ly=u(function(){"use strict";var Ij=L(),Aa=b(),sy=A(),Tj=Je(),cy=URLSearchParams,Na=cy.prototype,Rj=Aa(Na.append),vy=Aa(Na.delete),xj=Aa(Na.forEach),Pj=Aa([].push),so=new cy("a=1&a=2&b=3");so.delete("a",1);so.delete("b",void 0);so+""!="a=2"&&Ij(Na,"delete",function(r){var e=arguments.length,t=e<2?void 0:arguments[1];if(e&&t===void 0)return vy(this,r);var a=[];xj(this,function(c,l){Pj(a,{key:l,value:c})}),Tj(e,1);for(var i=sy(r),n=sy(t),o=0,s=a.length,v;o<s;)v=a[o],vy(this,v.key),o++;for(o=0;o<s;)v=a[o++],v.key===i&&v.value===n||Rj(this,v.key,v.value)},{enumerable:!0,unsafe:!0})});var hy=u(function(){"use strict";var wj=L(),py=b(),Cj=A(),_j=Je(),dy=URLSearchParams,vo=dy.prototype,Aj=py(vo.getAll),Nj=py(vo.has),fy=new dy("a=1");(fy.has("a",2)||!fy.has("a",void 0))&&wj(vo,"has",function(e){var t=arguments.length,a=t<2?void 0:arguments[1];if(t&&a===void 0)return Nj(this,e);var i=Aj(this,e);_j(t,1);for(var n=Cj(a),o=0;o<i.length;)if(i[o++]===n)return!0;return!1},{enumerable:!0,unsafe:!0})});var qy=u(function(){"use strict";var jj=w(),Dj=b(),Fj=Pr(),co=URLSearchParams.prototype,Lj=Dj(co.forEach);jj&&!("size"in co)&&Fj(co,"size",{get:function(){var e=0;return Lj(this,function(){e++}),e},configurable:!0,enumerable:!0})});var EM=q(yv()),mM=q(Mv()),IM=q(Hv()),TM=q(Jv()),RM=q(Qv()),xM=q(gc()),PM=q(Sc()),wM=q(Ec()),CM=q(Mt()),_M=q(tl()),AM=q(al()),NM=q(ol()),jM=q(sl()),DM=q(pl()),FM=q(Jl()),LM=q(af()),UM=q(mf()),$M=q(Pf()),MM=q(wf()),BM=q(Nf()),kM=q(pn()),GM=q(np()),KM=q(lp()),WM=q(yp()),HM=q(Sp()),VM=q(Ep()),JM=q(Vd()),YM=q(ca()),zM=q(oh()),XM=q(qh()),QM=q(gh()),ZM=q(mh()),rB=q(Ch()),eB=q(Mh()),tB=q(Hh()),aB=q(Xh()),iB=q(rq()),nB=q(aq()),uB=q(fq()),oB=q(Wq()),sB=q(rg()),vB=q(eg()),cB=q(tg()),lB=q(lg()),fB=q(Og()),pB=q(Tg()),dB=q(oy()),hB=q(ly()),qB=q(hy()),gB=q(qy());})();

/* Small fills for old Android WebViews (Chrome 44), written in plain ES5. They run before the panel script.
   Language features (async, arrow functions, spread) are handled by the build; these cover the browser itself. */
(function () {
  "use strict";
  var EP = Element.prototype;

  function nodes(args) {
    var f = document.createDocumentFragment();
    for (var i = 0; i < args.length; i++) {
      var a = args[i];
      if (a === null || a === undefined) continue;
      f.appendChild(a.nodeType ? a : document.createTextNode(String(a)));
    }
    return f;
  }
  if (!EP.append) EP.append = function () { this.appendChild(nodes(arguments)); };
  if (!EP.prepend) EP.prepend = function () { this.insertBefore(nodes(arguments), this.firstChild); };
  if (!EP.replaceChildren) EP.replaceChildren = function () {
    while (this.firstChild) this.removeChild(this.firstChild);
    this.appendChild(nodes(arguments));
  };
  if (!EP.remove) EP.remove = function () { if (this.parentNode) this.parentNode.removeChild(this); };
  if (!EP.scrollTo) EP.scrollTo = function (a, b) {
    if (a && typeof a === "object") { if (a.top !== undefined) this.scrollTop = a.top; if (a.left !== undefined) this.scrollLeft = a.left; }
    else { this.scrollLeft = a || 0; this.scrollTop = b || 0; }
  };
  if (window.NodeList && !NodeList.prototype.forEach) NodeList.prototype.forEach = Array.prototype.forEach;

  /* ?calm=1 keeps the panel still, for a chip that cannot run the moving scenes smoothly. */
  var mm = window.matchMedia, still = /[?&]calm=1/.test(location.search);
  window.matchMedia = function (q) {
    if (still && /prefers-reduced-motion/.test(q)) return { matches: true, media: q, addEventListener: function () {}, removeEventListener: function () {}, addListener: function () {}, removeListener: function () {} };
    var r = mm.call(window, q);
    if (!r.addEventListener) { r.addEventListener = function (t, fn) { r.addListener(fn); }; r.removeEventListener = function (t, fn) { r.removeListener(fn); }; }
    return r;
  };

  /* Requests. The old WebView hands fetch() calls to the Delta app as blob: addresses, which the app's own
     filter refuses, so requests go through XMLHttpRequest. Only what the panel uses is covered: method, headers,
     a text body, a signal to give up, and ok / status / headers.get / json / text on the answer. */
  if (!window.AbortController) {
    window.AbortController = function () {
      var hooks = [], s = this.signal = { aborted: false, _on: function (fn) { hooks.push(fn); } };
      this.abort = function () { if (s.aborted) return; s.aborted = true; for (var i = 0; i < hooks.length; i++) hooks[i](); };
    };
  }
  window.fetch = function (url, init) {
    init = init || {};
    return new Promise(function (ok, fail) {
      var x = new XMLHttpRequest(), done = false;
      x.open(init.method || "GET", url, true);
      var hs = init.headers || {};
      for (var k in hs) if (Object.prototype.hasOwnProperty.call(hs, k)) x.setRequestHeader(k, hs[k]);
      x.onload = function () {
        done = true;
        var body = x.responseText;
        ok({
          ok: x.status >= 200 && x.status < 300, status: x.status,
          headers: { get: function (n) { return x.getResponseHeader(n); } },
          text: function () { return Promise.resolve(body); },
          json: function () { return new Promise(function (res) { res(JSON.parse(body)); }); }
        });
      };
      x.onerror = x.ontimeout = function () { done = true; fail(new TypeError("Network request failed")); };
      var sig = init.signal;
      if (sig && sig._on) sig._on(function () { if (done) return; done = true; try { x.abort(); } catch (e) { /* already over */ } var e2 = new Error("Aborted"); e2.name = "AbortError"; fail(e2); });
      x.send(init.body === undefined ? null : init.body);
    });
  };

  /* Pointer events, made from touch and mouse events. */
  if (!window.PointerEvent) {
    var lastTouch = 0;
    var send = function (type, src, x, y) {
      var e = document.createEvent("Event");
      e.initEvent(type, true, true);
      e.clientX = x; e.clientY = y; e.pointerType = "touch";
      src.target.dispatchEvent(e);
    };
    document.addEventListener("touchstart", function (ev) { lastTouch = Date.now(); var t = ev.changedTouches[0]; send("pointerdown", ev, t.clientX, t.clientY); }, true);
    var lift = function (ev) { lastTouch = Date.now(); var t = (ev.changedTouches && ev.changedTouches[0]) || { clientX: 0, clientY: 0 }; send("pointerup", ev, t.clientX, t.clientY); };
    document.addEventListener("touchend", lift, true);
    // this WebView sometimes ends a plain tap with touchcancel in place of touchend; the finger is up either way
    document.addEventListener("touchcancel", lift, true);
    document.addEventListener("mousedown", function (ev) { if (Date.now() - lastTouch > 800) send("pointerdown", ev, ev.clientX, ev.clientY); }, true);
    document.addEventListener("mouseup", function (ev) { if (Date.now() - lastTouch > 800) send("pointerup", ev, ev.clientX, ev.clientY); }, true);
  }

  /* The picture behind the panel is set through a style variable, which this engine does not have.
     The same picture is put on two plain layers instead. */
  var setProp = CSSStyleDeclaration.prototype.setProperty;
  CSSStyleDeclaration.prototype.setProperty = function (name, value) {
    if (name === "--scene-img") {
      var ids = ["lg-scene", "lg-scene-amb"];
      for (var i = 0; i < ids.length; i++) { var el = document.getElementById(ids[i]); if (el) el.style.backgroundImage = value; }
      return;
    }
    if (name === "--d") { this.animationDelay = value; return; }   // each part's turn in the walk-in
    if (String(name).indexOf("--") === 0) return;
    return setProp.apply(this, arguments);
  };
  var remProp = CSSStyleDeclaration.prototype.removeProperty;
  CSSStyleDeclaration.prototype.removeProperty = function (name) {
    if (name === "--d") { this.animationDelay = ""; return ""; }
    if (String(name).indexOf("--") === 0) return "";
    return remProp.apply(this, arguments);
  };
})();

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _createForOfIteratorHelper(r, t) { var e = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (!e) { if (Array.isArray(r) || (e = _unsupportedIterableToArray(r)) || t && r && "number" == typeof r.length) { e && (r = e); var _n = 0, F = function F() {}; return { s: F, n: function n() { return _n >= r.length ? { done: !0 } : { done: !1, value: r[_n++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var o, a = !0, i = !1; return { s: function s() { e = e.call(r); }, n: function n() { var r = e.next(); return a = r.done, r; }, e: function e(r) { i = !0, o = r; }, f: function f() { try { if (!a && null != e.return) { var r = e.return(); if (Object(r) !== r) throw TypeError("iterator result is not an object"); } } finally { if (i) throw o; } } }; }
function _regeneratorValues(e) { if (null != e) { var t = e["function" == typeof Symbol && Symbol.iterator || "@@iterator"], r = 0; if (t) return t.call(e); if ("function" == typeof e.next) return e; if (!isNaN(e.length)) return { next: function next() { return e && r >= e.length && (e = void 0), { value: e && e[r++], done: !e }; } }; } throw new TypeError(_typeof(e) + " is not iterable"); }
function _regenerator() { var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? (c > 1 && (G.n = c < 3 ? -1 : u), d(c, u)) : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i.return) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, e) { if ("object" != _typeof(t) && "function" != typeof t || !t) return t; for (var i, o, r = _toPrimitive.call, n = "undefined" != typeof Symbol && null != (i = t[Symbol.toPrimitive]), f = n ? 1 : 2; f--;) if ((n || "function" == typeof (i = "string" === e == !f ? t.valueOf : t.toString)) && ("object" != _typeof(o = n ? r.call(i, t, e || "default") : r.call(i, t)) && "function" != typeof o || !o)) return o; throw new TypeError(n ? "@@toPrimitive must return a primitive value." : "Cannot convert object to primitive value"); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function _slicedToArray(r, e) { return _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, t) { var e = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (Array.isArray(r) && (null == e || e === ("undefined" != typeof Symbol && [][Symbol.iterator]) || e === []["@@iterator"])) return r; if (null != e) { var l, n, i, a, u = [], o = !0, f = !1; try { if (i = (e = e.call(r)).next, 0 === t) { if (Object(e) !== e) return; o = !1; } else for (; !(o = (l = i.call(e)).done) && (u.push(l.value), u.length !== t); o = !0); } catch (r) { f = !0, n = r; } finally { try { if (!o && null != e.return && (a = e.return(), Object(a) !== a)) return; } finally { if (f) throw n; } } return u; } }






































(function () {
  "use strict";

  var STR = {
    en: {
      app: "Diwan",
      staff: "Staff app",
      panel: "Door panel",
      console: "Admin console",
      home: "Home",
      rooms: "Rooms",
      desks: "Desks",
      people: "People",
      bookings: "Bookings",
      visitors: "Visitors",
      good_morning: "Good morning",
      good_afternoon: "Good afternoon",
      good_evening: "Good evening",
      book: "Book",
      book_room: "Book room",
      book_desk: "Book desk",
      cancel: "Cancel",
      done: "Done",
      close: "Close",
      err_timeout: "The server is taking too long. Please try again.",
      err_offline: "You are offline. Check the network and try again.",
      err_network: "Could not reach Diwan. Please try again.",
      err_busy: "Too many requests. Please wait {s} seconds and try again.",
      err_too_big: "That is too large to send.",
      err_signin: "Please sign in again.",
      err_server: "Something went wrong on our side. Please try again.",
      err_input: "Please check what you entered.",
      signin: "Sign in",
      dark_mode: "Dark mode",
      light_mode: "Light mode",
      signin_sub: "Use the email and password your administrator gave you.",
      email: "Email",
      password: "Password",
      setup: "Setup",
      pin_title: "Enter the meeting PIN",
      pin_label: "PIN for the door panel",
      pin_sub: "4 to 8 digits. Needed at the door to check in, extend or end.",
      free_nearby: "Free nearby",
      book_for_30: "Book for 30 minutes",
      restricted_room: "Card or app booking only",
      ok: "OK",
      directions: "Directions",
      two_step: "Two-step sign-in",
      two_step_on: "Two-step sign-in is on",
      two_step_scan: "Scan this with an authenticator app, then enter the 6-digit code it shows.",
      code6: "6-digit code",
      turn_on: "Turn on",
      turn_off: "Turn off",
      book_here_now: "Book this room for 30 minutes",
      all_rooms: "Rooms on this floor",
      private_meeting: "Private meeting",
      private_sub: "The door panel and floor plan show only the time.",
      signin_wrong: "The email or password is not right.",
      signin_missing: "Enter your email and password.",
      signout: "Sign out",
      checkin: "Check in",
      extend: "Extend",
      end_early: "End early",
      walkin: "Walk-in",
      end: "End",
      in_progress: "Meeting in progress",
      available_now: "Available now",
      tap_for_options: "Tap anywhere for options",
      tap_to_book: "Tap to book this room",
      starts_in: "starts in",
      free: "Free",
      soon: "Next meeting soon",
      checkin_s: "Waiting for check-in",
      busy: "In use",
      prep: "Preparation",
      closed: "Closed",
      free_until: "Free until",
      time_left: "left",
      free_for: "free",
      signin_to: "Sign in to Diwan",
      free_all_day: "Free for the rest of the day",
      until: "until",
      next: "Next",
      now: "Now",
      today: "Today",
      tomorrow: "Tomorrow",
      seats: "seats",
      people_n: "people",
      minutes: "min",
      hour: "h",
      date: "Date",
      start: "Start",
      duration: "Duration",
      capacity: "People",
      equipment: "Equipment",
      title: "Title",
      optional: "Optional",
      repeat: "Repeat",
      none: "Never",
      daily: "Every day",
      weekly: "Every week",
      times: "times",
      services: "Services",
      catering: "Catering",
      av: "AV setup",
      needs_approval: "Needs approval",
      available_rooms: "Available rooms",
      no_rooms: "No room fits. Try a shorter time or fewer equipment filters.",
      quick: "Quick book",
      quick_sub: "Smallest free room, starting now",
      now_30: "30 min now",
      now_60: "1 h now",
      upcoming: "Up next",
      nothing_booked: "Nothing booked. Your day is open.",
      your_desk: "Your desk today",
      no_desk: "No desk booked today",
      find_desk: "Find a desk",
      where_is: "Find a colleague",
      in_meeting: "In a meeting",
      at_desk: "At desk",
      not_in: "Not in today",
      search_people: "Name or team",
      my_bookings: "My bookings",
      past: "Earlier",
      pending: "Pending approval",
      confirmed: "Confirmed",
      checked_in: "Checked in",
      ended: "Ended",
      released: "Released, no check-in",
      cancelled: "Cancelled",
      rejected: "Declined",
      booked_ok: "Booked",
      sent_approval: "Sent for approval",
      checked_in_ok: "Checked in",
      cancelled_ok: "Cancelled",
      extended_ok: "Extended",
      ended_ok: "Ended. The room is free again.",
      report_issue: "Report a problem",
      issue_sent: "Thanks. Facilities has it.",
      favourite: "Favourite",
      invite_visitor: "Invite a visitor",
      visitor_name: "Visitor name",
      company: "Company",
      arrive: "Arrives",
      invite: "Invite",
      visitor_code: "Visitor code",
      language: "Language",
      numerals: "Numerals",
      you_are: "Signed in as",
      switch_user: "Demo persona",
      window: "Window",
      dual_monitor: "Dual monitor",
      standing: "Standing desk",
      cleaning: "Cleaning",
      temperature: "Temperature",
      furniture: "Furniture",
      other: "Other",
      screen: "Screen",
      video: "Video",
      whiteboard: "Whiteboard",
      phone: "Phone",
      accessible: "Accessible",
      projector: "Projector",
      floor: "Floor",
      building: "Building",
      offline: "Offline",
      last_updated: "Last updated",
      connection_lost: "Connection lost. Showing the last known state.",
      overview: "Overview",
      floorplan: "Floor-plan editor",
      approvals: "Approvals",
      rules: "Booking rules",
      panels: "Panels",
      issues: "Issues",
      reports: "Reports",
      audit: "Audit log",
      qr: "QR stickers",
      approve: "Approve",
      reject: "Decline",
      save: "Save",
      saved: "Saved",
      export: "Export CSV",
      utilisation: "Utilisation",
      no_show_rate: "No-show rate",
      online: "Online",
      battery: "Battery",
      resolve: "Resolve",
      resolved: "Resolved",
      open: "Open",
      chain_ok: "Hash chain verified",
      chain_bad: "Hash chain broken at entry",
      entries: "entries",
      scan_to_checkin: "Scan to check in",
      print: "Print",
      back: "Back",
      preview: "Preview",
      wo_hint: "Booked rooms are released if nobody checks in within",
      no_show: "no-shows",
      list: "List",
      plan: "Plan"
    },
    ar: {
      app: "ديوان",
      staff: "تطبيق الموظفين",
      panel: "شاشة الباب",
      console: "لوحة الإدارة",
      home: "الرئيسية",
      rooms: "القاعات",
      desks: "المكاتب",
      people: "الزملاء",
      bookings: "الحجوزات",
      visitors: "الزوار",
      good_morning: "صباح الخير",
      good_afternoon: "مساء الخير",
      good_evening: "مساء الخير",
      book: "احجز",
      book_room: "احجز القاعة",
      book_desk: "احجز المكتب",
      cancel: "إلغاء",
      done: "تم",
      close: "إغلاق",
      err_timeout: "يستغرق الخادم وقتًا طويلًا. حاول مرة أخرى.",
      err_offline: "أنت غير متصل. تحقق من الشبكة وحاول مرة أخرى.",
      err_network: "تعذّر الوصول إلى ديوان. حاول مرة أخرى.",
      err_busy: "طلبات كثيرة. انتظر {s} ثانية ثم حاول مرة أخرى.",
      err_too_big: "الحجم أكبر من المسموح.",
      err_signin: "يرجى تسجيل الدخول مرة أخرى.",
      err_server: "حدث خطأ من جهتنا. حاول مرة أخرى.",
      err_input: "يرجى مراجعة ما أدخلته.",
      signin: "تسجيل الدخول",
      dark_mode: "الوضع الداكن",
      light_mode: "الوضع الفاتح",
      signin_sub: "استخدم البريد الإلكتروني وكلمة المرور التي أعطاك إياها المسؤول.",
      email: "البريد الإلكتروني",
      password: "كلمة المرور",
      setup: "الإعداد",
      pin_title: "أدخل رمز الاجتماع",
      pin_label: "رمز للوحة الباب",
      pin_sub: "من ٤ إلى ٨ أرقام. مطلوب عند الباب لتسجيل الحضور أو التمديد أو الإنهاء.",
      free_nearby: "قاعات متاحة قريبة",
      book_for_30: "احجز لمدة ٣٠ دقيقة",
      restricted_room: "الحجز بالبطاقة أو التطبيق فقط",
      ok: "موافق",
      directions: "الاتجاهات",
      two_step: "تسجيل الدخول بخطوتين",
      two_step_on: "تسجيل الدخول بخطوتين مفعّل",
      two_step_scan: "امسح هذا الرمز بتطبيق المصادقة ثم أدخل الرمز المكوّن من ٦ أرقام.",
      code6: "رمز من ٦ أرقام",
      turn_on: "تفعيل",
      turn_off: "إيقاف",
      book_here_now: "احجز هذه القاعة لمدة ٣٠ دقيقة",
      all_rooms: "قاعات هذا الطابق",
      private_meeting: "اجتماع خاص",
      private_sub: "تعرض لوحة الباب ومخطط الطابق الوقت فقط.",
      signin_wrong: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
      signin_missing: "أدخل البريد الإلكتروني وكلمة المرور.",
      signout: "تسجيل الخروج",
      checkin: "تسجيل الحضور",
      extend: "تمديد",
      end_early: "إنهاء مبكر",
      walkin: "حجز فوري",
      end: "إنهاء",
      in_progress: "اجتماع قيد الانعقاد",
      available_now: "متاحة الآن",
      tap_for_options: "المس الشاشة لعرض الخيارات",
      tap_to_book: "المس الشاشة لحجز القاعة",
      starts_in: "يبدأ بعد",
      free: "متاحة",
      soon: "اجتماع قريب",
      checkin_s: "بانتظار تسجيل الحضور",
      busy: "مشغولة",
      prep: "قيد التجهيز",
      closed: "مغلقة",
      free_until: "متاحة حتى",
      time_left: "متبقية",
      free_for: "متاحة",
      signin_to: "تسجيل الدخول إلى ديوان",
      free_all_day: "متاحة لبقية اليوم",
      until: "حتى",
      next: "التالي",
      now: "الآن",
      today: "اليوم",
      tomorrow: "غدًا",
      seats: "مقاعد",
      people_n: "أشخاص",
      minutes: "د",
      hour: "س",
      date: "التاريخ",
      start: "البداية",
      duration: "المدة",
      capacity: "الأشخاص",
      equipment: "التجهيزات",
      title: "العنوان",
      optional: "اختياري",
      repeat: "تكرار",
      none: "أبدًا",
      daily: "يوميًا",
      weekly: "أسبوعيًا",
      times: "مرات",
      services: "الخدمات",
      catering: "ضيافة",
      av: "تجهيز صوت وصورة",
      needs_approval: "يتطلب موافقة",
      available_rooms: "القاعات المتاحة",
      no_rooms: "لا توجد قاعة مناسبة. جرّب وقتًا أقصر أو تجهيزات أقل.",
      quick: "حجز سريع",
      quick_sub: "أصغر قاعة متاحة، تبدأ الآن",
      now_30: "٣٠ د الآن",
      now_60: "ساعة الآن",
      upcoming: "التالي",
      nothing_booked: "لا حجوزات. يومك مفتوح.",
      your_desk: "مكتبك اليوم",
      no_desk: "لم تحجز مكتبًا اليوم",
      find_desk: "ابحث عن مكتب",
      where_is: "ابحث عن زميل",
      in_meeting: "في اجتماع",
      at_desk: "على مكتبه",
      not_in: "غير موجود اليوم",
      search_people: "الاسم أو الفريق",
      my_bookings: "حجوزاتي",
      past: "سابقًا",
      pending: "بانتظار الموافقة",
      confirmed: "مؤكد",
      checked_in: "تم الحضور",
      ended: "انتهى",
      released: "أُلغي لعدم الحضور",
      cancelled: "ملغى",
      rejected: "مرفوض",
      booked_ok: "تم الحجز",
      sent_approval: "أُرسل للموافقة",
      checked_in_ok: "تم تسجيل الحضور",
      cancelled_ok: "تم الإلغاء",
      extended_ok: "تم التمديد",
      ended_ok: "انتهى. القاعة متاحة مجددًا.",
      report_issue: "الإبلاغ عن مشكلة",
      issue_sent: "شكرًا. وصل البلاغ للمرافق.",
      favourite: "مفضلة",
      invite_visitor: "دعوة زائر",
      visitor_name: "اسم الزائر",
      company: "الشركة",
      arrive: "الوصول",
      invite: "دعوة",
      visitor_code: "رمز الزائر",
      language: "اللغة",
      numerals: "الأرقام",
      you_are: "مسجل باسم",
      switch_user: "شخصية العرض",
      window: "نافذة",
      dual_monitor: "شاشتان",
      standing: "مكتب وقوف",
      cleaning: "النظافة",
      temperature: "الحرارة",
      furniture: "الأثاث",
      other: "أخرى",
      screen: "شاشة",
      video: "فيديو",
      whiteboard: "سبورة",
      phone: "هاتف",
      accessible: "مهيأة",
      projector: "جهاز عرض",
      floor: "الطابق",
      building: "المبنى",
      offline: "غير متصل",
      last_updated: "آخر تحديث",
      connection_lost: "انقطع الاتصال. تُعرض آخر حالة معروفة.",
      overview: "نظرة عامة",
      floorplan: "محرر المخطط",
      approvals: "الموافقات",
      rules: "قواعد الحجز",
      panels: "الشاشات",
      issues: "البلاغات",
      reports: "التقارير",
      audit: "سجل التدقيق",
      qr: "ملصقات QR",
      approve: "موافقة",
      reject: "رفض",
      save: "حفظ",
      saved: "تم الحفظ",
      export: "تصدير CSV",
      utilisation: "نسبة الاستخدام",
      no_show_rate: "نسبة عدم الحضور",
      online: "متصل",
      battery: "البطارية",
      resolve: "حل",
      resolved: "محلول",
      open: "مفتوح",
      chain_ok: "تم التحقق من سلسلة التجزئة",
      chain_bad: "انقطعت السلسلة عند السجل",
      entries: "سجلات",
      scan_to_checkin: "امسح لتسجيل الحضور",
      print: "طباعة",
      back: "رجوع",
      preview: "معاينة",
      wo_hint: "تُلغى الحجوزات إذا لم يُسجَّل الحضور خلال",
      no_show: "عدم حضور",
      list: "قائمة",
      plan: "مخطط"
    }
  };
  var store = {
    get(k, d) {
      try {
        var v = localStorage.getItem("diwan:" + k);
        return v === null ? d : JSON.parse(v);
      } catch (e) {
        return d;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem("diwan:" + k, JSON.stringify(v));
      } catch (e) {}
    }
  };
  var I = {
    lang: "en",
    numerals: "latn",
    tz: "Asia/Muscat",
    user: null,
    meta: null,
    t(k) {
      return STR[I.lang] && STR[I.lang][k] || STR.en[k] || k;
    },
    wording(over) {
      for (var _i = 0, _arr = ["en", "ar"]; _i < _arr.length; _i++) {
        var l = _arr[_i];
        for (var _i2 = 0, _Object$entries = Object.entries(over && over[l] || {}); _i2 < _Object$entries.length; _i2++) {
          var _Object$entries$_i = _slicedToArray(_Object$entries[_i2], 2),
            k = _Object$entries$_i[0],
            v = _Object$entries$_i[1];
          if (typeof v === "string" && v) STR[l][k] = v;
        }
      }
    },
    setLang(lang, opts) {
      I.lang = lang === "ar" ? "ar" : "en";
      document.documentElement.lang = I.lang;
      document.documentElement.dir = I.lang === "ar" ? "rtl" : "ltr";
      if (!opts || !opts.local) {
        store.set("lang", I.lang);
        I.api("/api/me", {
          method: "POST",
          body: {
            lang: I.lang
          }
        }).catch(function () {});
      }
      document.querySelectorAll("[data-t]").forEach(function (el) {
        el.textContent = I.t(el.dataset.t);
      });
    },
    locale() {
      return (I.lang === "ar" ? "ar" : "en-GB") + "-u-nu-" + I.numerals;
    },
    n(v, o) {
      return new Intl.NumberFormat(I.locale(), o).format(v);
    },
    time(ts) {
      return ts ? new Intl.DateTimeFormat(I.locale(), {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: I.tz
      }).format(ts * 1000) : "";
    },
    day(ts) {
      var d = new Intl.DateTimeFormat("en-CA", {
        timeZone: I.tz
      }).format(ts * 1000);
      var now = Date.now() / 1000;
      var today = new Intl.DateTimeFormat("en-CA", {
        timeZone: I.tz
      }).format(now * 1000);
      var tom = new Intl.DateTimeFormat("en-CA", {
        timeZone: I.tz
      }).format((now + 86400) * 1000);
      if (d === today) return I.t("today");
      if (d === tom) return I.t("tomorrow");
      return new Intl.DateTimeFormat(I.locale(), {
        weekday: "short",
        day: "numeric",
        month: "short",
        timeZone: I.tz
      }).format(ts * 1000);
    },
    range(a, b) {
      return I.time(a) + " – " + I.time(b);
    },
    dur(sec) {
      var m = Math.round(sec / 60);
      return m < 60 ? I.n(m) + " " + I.t("minutes") : I.n(Math.floor(m / 60)) + " " + I.t("hour") + (m % 60 ? " " + I.n(m % 60) + " " + I.t("minutes") : "");
    },
    name(o, key) {
      key = key || "name";
      return I.lang === "ar" && o[key + "_ar"] ? o[key + "_ar"] : o[key];
    },
    stateLabel(s) {
      return I.t({
        free: "free",
        soon: "soon",
        checkin: "checkin_s",
        busy: "busy",
        prep: "prep",
        closed: "closed"
      }[s] || s);
    },
    toTs(dateStr, hhmm) {
      var _dateStr$split$map = dateStr.split("-").map(Number),
        _dateStr$split$map2 = _slicedToArray(_dateStr$split$map, 3),
        y = _dateStr$split$map2[0],
        m = _dateStr$split$map2[1],
        d = _dateStr$split$map2[2];
      var _hhmm$split$map = hhmm.split(":").map(Number),
        _hhmm$split$map2 = _slicedToArray(_hhmm$split$map, 2),
        hh = _hhmm$split$map2[0],
        mm = _hhmm$split$map2[1];
      var guess = Date.UTC(y, m - 1, d, hh, mm) / 1000;
      var off = I.tzOffset(guess);
      return guess - off;
    },
    tzOffset(ts) {
      var p = new Intl.DateTimeFormat("en-US", {
        timeZone: I.tz,
        hourCycle: "h23",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      }).formatToParts(ts * 1000);
      var g = function g(t) {
        return Number(p.find(function (x) {
          return x.type === t;
        }).value);
      };
      return Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute"), g("second")) / 1000 - ts;
    },
    localDate(ts) {
      return new Intl.DateTimeFormat("en-CA", {
        timeZone: I.tz
      }).format(ts * 1000);
    },
    localHM(ts) {
      return new Intl.DateTimeFormat("en-GB", {
        timeZone: I.tz,
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"
      }).format(ts * 1000);
    },
    api(url, opts) {
      return _asyncToGenerator(_regenerator().m(function _callee() {
        var method, init, m, tok, tries, lastErr, _loop, _ret, i;
        return _regenerator().w(function (_context2) {
          while (1) switch (_context2.n) {
            case 0:
              opts = opts || {};
              method = opts.method || "GET";
              init = {
                method,
                headers: {},
                credentials: "same-origin"
              };
              if (opts.body !== undefined) {
                init.headers["Content-Type"] = "application/json";
                init.body = JSON.stringify(opts.body);
              }
              if (url.startsWith("/api/panel/")) {
                try {
                  m = location.hash.match(/token=([^&]+)/);
                  if (m) {
                    localStorage.setItem("diwan_panel_token", decodeURIComponent(m[1]));
                    history.replaceState(null, "", location.pathname + location.search);
                  }
                  tok = localStorage.getItem("diwan_panel_token");
                  if (tok) init.headers["X-Panel-Token"] = tok;
                } catch (e) {}
              }
              if (method !== "GET") init.headers["Idempotency-Key"] = opts.key || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random());
              tries = method === "GET" ? 2 : 1;
              _loop = _regenerator().m(function _loop() {
                var ctrl, timer, r, ct, data, e, _e, _t, _t2;
                return _regenerator().w(function (_context) {
                  while (1) switch (_context.p = _context.n) {
                    case 0:
                      ctrl = new AbortController();
                      timer = setTimeout(function () {
                        return ctrl.abort();
                      }, opts.timeout || 15000);
                      _context.p = 1;
                      _context.n = 2;
                      return fetch(url, _objectSpread(_objectSpread({}, init), {}, {
                        signal: ctrl.signal
                      }));
                    case 2:
                      r = _context.v;
                      clearTimeout(timer);
                      ct = r.headers.get("content-type") || "";
                      if (!ct.includes("json")) {
                        _context.n = 4;
                        break;
                      }
                      _context.n = 3;
                      return r.json().catch(function () {
                        return null;
                      });
                    case 3:
                      _t = _context.v;
                      _context.n = 6;
                      break;
                    case 4:
                      _context.n = 5;
                      return r.text();
                    case 5:
                      _t = _context.v;
                    case 6:
                      data = _t;
                      if (!r.ok) {
                        _context.n = 7;
                        break;
                      }
                      return _context.a(2, {
                        v: data
                      });
                    case 7:
                      e = new Error(I.errorText(r.status, data, r.headers.get("Retry-After")));
                      e.status = r.status;
                      e.data = data;
                      if (r.status === 401 && !url.startsWith("/api/panel/") && url !== "/api/signin" && url !== "/api/me" && location.pathname !== "/signin" && !/^\/(panel|board)\//.test(location.pathname)) {
                        location.assign("/signin?next=" + encodeURIComponent(location.pathname));
                      }
                      if (!(r.status >= 500 && i + 1 < tries)) {
                        _context.n = 9;
                        break;
                      }
                      lastErr = e;
                      _context.n = 8;
                      return new Promise(function (ok) {
                        return setTimeout(ok, 600);
                      });
                    case 8:
                      return _context.a(2, 0);
                    case 9:
                      throw e;
                    case 10:
                      _context.p = 10;
                      _t2 = _context.v;
                      clearTimeout(timer);
                      if (!_t2.status) {
                        _context.n = 11;
                        break;
                      }
                      throw _t2;
                    case 11:
                      _e = new Error(_t2.name === "AbortError" ? I.t("err_timeout") : navigator.onLine === false ? I.t("err_offline") : I.t("err_network"));
                      _e.status = 0;
                      lastErr = _e;
                      if (!(i + 1 < tries)) {
                        _context.n = 13;
                        break;
                      }
                      _context.n = 12;
                      return new Promise(function (ok) {
                        return setTimeout(ok, 600);
                      });
                    case 12:
                      return _context.a(2, 0);
                    case 13:
                      throw _e;
                    case 14:
                      return _context.a(2);
                  }
                }, _loop, null, [[1, 10]]);
              });
              i = 0;
            case 1:
              if (!(i < tries)) {
                _context2.n = 5;
                break;
              }
              return _context2.d(_regeneratorValues(_loop()), 2);
            case 2:
              _ret = _context2.v;
              if (!(_ret === 0)) {
                _context2.n = 3;
                break;
              }
              return _context2.a(3, 4);
            case 3:
              if (!_ret) {
                _context2.n = 4;
                break;
              }
              return _context2.a(2, _ret.v);
            case 4:
              i++;
              _context2.n = 1;
              break;
            case 5:
              throw lastErr;
            case 6:
              return _context2.a(2);
          }
        }, _callee);
      }))();
    },
    errorText(status, data, retryAfter) {
      if (status === 429) return I.t("err_busy").replace("{s}", retryAfter || "30");
      if (status === 413) return I.t("err_too_big");
      if (status === 401) return I.t("err_signin");
      if (status >= 500) return I.t("err_server");
      var d = data && data.detail;
      return typeof d === "string" ? d : I.t("err_input");
    },
    h(tag, attrs) {
      var el = document.createElement(tag);
      for (var _i3 = 0, _Object$entries2 = Object.entries(attrs || {}); _i3 < _Object$entries2.length; _i3++) {
        var _Object$entries2$_i = _slicedToArray(_Object$entries2[_i3], 2),
          k = _Object$entries2$_i[0],
          v = _Object$entries2$_i[1];
        if (v === null || v === undefined || v === false) continue;
        if (k === "class") el.className = v;else if (k === "html") el.innerHTML = v;else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);else el.setAttribute(k, v === true ? "" : v);
      }
      for (var _len = arguments.length, kids = new Array(_len > 2 ? _len - 2 : 0), _key = 2; _key < _len; _key++) {
        kids[_key - 2] = arguments[_key];
      }
      var _iterator = _createForOfIteratorHelper(kids.flat()),
        _step;
      try {
        for (_iterator.s(); !(_step = _iterator.n()).done;) {
          var kid = _step.value;
          if (kid !== null && kid !== undefined && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(kid));
        }
      } catch (err) {
        _iterator.e(err);
      } finally {
        _iterator.f();
      }
      return el;
    },
    esc(s) {
      return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
        return {
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;"
        }[c];
      });
    },
    icon(name, cls) {
      var p = ICONS[name] || ICONS.dot;
      return `<svg class="${cls || ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
    },
    toast(msg, err) {
      var t = document.querySelector(".toast");
      if (!t) {
        t = I.h("div", {
          class: "toast",
          role: "status",
          "aria-live": "polite"
        });
        document.body.append(t);
      }
      t.className = "toast" + (err ? " err" : "");
      t.innerHTML = `<span class="dot"></span><span>${I.esc(msg)}</span>`;
      requestAnimationFrame(function () {
        return t.classList.add("show");
      });
      clearTimeout(t._h);
      t._h = setTimeout(function () {
        return t.classList.remove("show");
      }, 2600);
    },
    sheet(title, body, opts) {
      opts = opts || {};
      var scrim = I.h("div", {
        class: "scrim",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": title
      });
      var sheet = I.h("div", {
        class: "sheet"
      });
      var closeBtn = I.h("button", {
        class: "btn btn-plain",
        type: "button"
      }, I.t("cancel"));
      var right = opts.action ? I.h("button", {
        class: "btn btn-plain t-head",
        type: "button",
        style: "font-weight:600"
      }, opts.action) : I.h("span", {
        style: "width:70px"
      });
      sheet.append(I.h("div", {
        class: "sheet-grab"
      }), I.h("div", {
        class: "sheet-head"
      }, closeBtn, I.h("h2", {}, title), right), I.h("div", {
        class: "sheet-body"
      }, body));
      scrim.append(sheet);
      document.body.append(scrim);
      var close = function close() {
        scrim.classList.remove("open");
        setTimeout(function () {
          return scrim.remove();
        }, 350);
        document.removeEventListener("keydown", onKey);
      };
      var onKey = function onKey(e) {
        if (e.key === "Escape") close();
      };
      document.addEventListener("keydown", onKey);
      closeBtn.onclick = close;
      scrim.addEventListener("click", function (e) {
        if (e.target === scrim) close();
      });
      if (opts.action && opts.onAction) right.onclick = function () {
        return opts.onAction(close);
      };
      requestAnimationFrame(function () {
        return scrim.classList.add("open");
      });
      var f = sheet.querySelector("input,button.btn-fill");
      if (f && opts.focus !== false) setTimeout(function () {
        return f.focus();
      }, 300);
      return {
        close,
        el: sheet
      };
    },
    seg(options, value, onChange, cls) {
      var el = I.h("div", {
        class: "seg " + (cls || ""),
        role: "group"
      });
      options.forEach(function (_ref) {
        var _ref2 = _slicedToArray(_ref, 2),
          v = _ref2[0],
          label = _ref2[1];
        var b = I.h("button", {
          type: "button",
          "aria-pressed": String(v === value)
        }, label);
        b.onclick = function () {
          el.querySelectorAll("button").forEach(function (x) {
            return x.setAttribute("aria-pressed", "false");
          });
          b.setAttribute("aria-pressed", "true");
          onChange(v);
        };
        el.append(b);
      });
      return el;
    },
    live(refresh) {
      var seen = null,
        last = Date.now(),
        running = false;
      var tick = function () {
        var _ref3 = _asyncToGenerator(_regenerator().m(function _callee2() {
          var _yield$I$api, v, el, busy, _t3;
          return _regenerator().w(function (_context3) {
            while (1) switch (_context3.p = _context3.n) {
              case 0:
                if (!(running || document.hidden)) {
                  _context3.n = 1;
                  break;
                }
                return _context3.a(2);
              case 1:
                running = true;
                _context3.p = 2;
                _context3.n = 3;
                return I.api("/api/changes");
              case 3:
                _yield$I$api = _context3.v;
                v = _yield$I$api.v;
                if (seen === null) seen = v;
                el = document.activeElement;
                busy = document.querySelector(".scrim") || el && el.matches("input,select,textarea");
                if (!(!busy && (v !== seen || Date.now() - last > 60000))) {
                  _context3.n = 5;
                  break;
                }
                _context3.n = 4;
                return refresh();
              case 4:
                seen = v;
                last = Date.now();
              case 5:
                _context3.n = 7;
                break;
              case 6:
                _context3.p = 6;
                _t3 = _context3.v;
              case 7:
                running = false;
              case 8:
                return _context3.a(2);
            }
          }, _callee2, null, [[2, 6]]);
        }));
        return function tick() {
          return _ref3.apply(this, arguments);
        };
      }();
      tick();
      setInterval(tick, 3000);
      document.addEventListener("visibilitychange", tick);
    },
    boot() {
      return _asyncToGenerator(_regenerator().m(function _callee3() {
        var _yield$Promise$all, _yield$Promise$all2, me, meta, _t4;
        return _regenerator().w(function (_context4) {
          while (1) switch (_context4.p = _context4.n) {
            case 0:
              I.lang = store.get("lang", "en");
              _context4.p = 1;
              _context4.n = 2;
              return Promise.all([I.api("/api/me"), I.api("/api/meta")]);
            case 2:
              _yield$Promise$all = _context4.v;
              _yield$Promise$all2 = _slicedToArray(_yield$Promise$all, 2);
              me = _yield$Promise$all2[0];
              meta = _yield$Promise$all2[1];
              I.user = me;
              I.meta = meta;
              I.wording(meta.strings);
              I.lang = me.lang || I.lang;
              I.numerals = me.numerals || "latn";
              I.tz = meta.buildings[0] && meta.buildings[0].tz || I.tz;
              _context4.n = 4;
              break;
            case 3:
              _context4.p = 3;
              _t4 = _context4.v;
            case 4:
              I.setLang(I.lang, {
                local: true
              });
              I.wireChrome();
            case 5:
              return _context4.a(2);
          }
        }, _callee3, null, [[1, 3]]);
      }))();
    },
    twoStep() {
      return _asyncToGenerator(_regenerator().m(function _callee5() {
        var code, msg, on, body, setup, go, sh, _t6;
        return _regenerator().w(function (_context6) {
          while (1) switch (_context6.p = _context6.n) {
            case 0:
              code = I.h("input", {
                class: "input",
                inputmode: "numeric",
                autocomplete: "one-time-code",
                maxlength: 6,
                placeholder: I.t("code6"),
                dir: "ltr"
              });
              msg = I.h("p", {
                class: "t-foot",
                role: "alert",
                style: "color:var(--red);min-height:18px;margin:8px 0"
              });
              on = I.user.totp_on;
              body = I.h("div", {});
              if (on) {
                _context6.n = 5;
                break;
              }
              _context6.p = 1;
              _context6.n = 2;
              return I.api("/api/me/2fa/setup", {
                method: "POST"
              });
            case 2:
              setup = _context6.v;
              _context6.n = 4;
              break;
            case 3:
              _context6.p = 3;
              _t6 = _context6.v;
              I.toast(_t6.message, true);
              return _context6.a(2);
            case 4:
              body.append(I.h("p", {
                class: "t-foot"
              }, I.t("two_step_scan")), I.h("div", {
                style: "text-align:center;margin:12px 0"
              }, I.h("img", {
                src: "/api/qr.svg?data=" + encodeURIComponent(setup.uri),
                width: 180,
                height: 180,
                alt: "",
                style: "background:#fff;border-radius:12px;padding:8px"
              })), I.h("p", {
                class: "t-foot num",
                style: "text-align:center;word-break:break-all",
                dir: "ltr"
              }, setup.secret));
            case 5:
              go = I.h("button", {
                class: "btn btn-fill btn-block",
                type: "button",
                style: "margin-top:8px"
              }, on ? I.t("turn_off") : I.t("turn_on"));
              body.append(code, msg, go);
              sh = I.sheet(I.t("two_step"), body, {
                focus: false
              });
              go.onclick = _asyncToGenerator(_regenerator().m(function _callee4() {
                var _t5;
                return _regenerator().w(function (_context5) {
                  while (1) switch (_context5.p = _context5.n) {
                    case 0:
                      _context5.p = 0;
                      _context5.n = 1;
                      return I.api("/api/me/2fa/" + (on ? "disable" : "enable"), {
                        method: "POST",
                        body: {
                          code: code.value.trim()
                        }
                      });
                    case 1:
                      sh.close();
                      location.reload();
                      _context5.n = 3;
                      break;
                    case 2:
                      _context5.p = 2;
                      _t5 = _context5.v;
                      msg.textContent = _t5.message;
                    case 3:
                      return _context5.a(2);
                  }
                }, _callee4, null, [[0, 2]]);
              }));
            case 6:
              return _context6.a(2);
          }
        }, _callee5, null, [[1, 3]]);
      }))();
    },
    wireChrome() {
      var tb = document.getElementById("theme-btn");
      if (tb) {
        var dark = function dark() {
          return document.documentElement.dataset.theme === "dark" || !document.documentElement.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches;
        };
        var show = function show() {
          var d = dark();
          tb.setAttribute("aria-pressed", String(d));
          tb.setAttribute("aria-label", I.t(d ? "light_mode" : "dark_mode"));
          tb.title = tb.getAttribute("aria-label");
        };
        tb.onclick = function () {
          var next = dark() ? "light" : "dark";
          document.documentElement.dataset.theme = next;
          store.set("theme", next);
          show();
        };
        matchMedia("(prefers-color-scheme: dark)").addEventListener("change", show);
        show();
      }
      var lb = document.getElementById("lang-btn");
      if (lb) {
        lb.textContent = I.lang === "ar" ? "English" : "العربية";
        lb.onclick = function () {
          I.setLang(I.lang === "ar" ? "en" : "ar");
          location.reload();
        };
      }
      var pb = document.getElementById("persona-btn");
      if (pb && I.meta) {
        pb.innerHTML = `<span class="avatar">${I.esc(initials(I.user.name))}</span>`;
        pb.title = I.t("you_are") + " " + I.user.name;
        pb.onclick = function () {
          var g = I.h("div", {
            class: "group"
          });
          (I.user.demo ? I.meta.users || [] : []).forEach(function (u) {
            var c = I.h("button", {
              class: "cell",
              type: "button"
            }, I.h("span", {
              class: "avatar",
              html: I.esc(initials(u.name))
            }), I.h("div", {
              class: "cell-main"
            }, I.h("div", {}, I.name(u)), I.h("div", {
              class: "cell-sub"
            }, `${u.dept} · ${u.role}`)), u.id === I.user.id ? I.h("span", {
              html: I.icon("check", "chev"),
              style: "color:var(--tint)"
            }) : null);
            c.onclick = _asyncToGenerator(_regenerator().m(function _callee6() {
              return _regenerator().w(function (_context7) {
                while (1) switch (_context7.n) {
                  case 0:
                    _context7.n = 1;
                    return I.api("/api/me", {
                      method: "POST",
                      body: {
                        uid: u.id
                      }
                    });
                  case 1:
                    location.reload();
                  case 2:
                    return _context7.a(2);
                }
              }, _callee6);
            }));
            g.append(c);
          });
          var numSeg = I.seg([["latn", "123"], ["arab", "١٢٣"]], I.numerals, function () {
            var _ref6 = _asyncToGenerator(_regenerator().m(function _callee7(v) {
              return _regenerator().w(function (_context8) {
                while (1) switch (_context8.n) {
                  case 0:
                    _context8.n = 1;
                    return I.api("/api/me", {
                      method: "POST",
                      body: {
                        numerals: v
                      }
                    });
                  case 1:
                    location.reload();
                  case 2:
                    return _context8.a(2);
                }
              }, _callee7);
            }));
            return function (_x) {
              return _ref6.apply(this, arguments);
            };
          }());
          var two = I.h("button", {
            class: "btn btn-tint btn-block",
            type: "button",
            style: "margin-top:22px"
          }, I.user.totp_on ? I.t("two_step_on") : I.t("two_step"));
          two.onclick = function () {
            return I.twoStep();
          };
          var out = I.h("button", {
            class: "btn btn-gray btn-block",
            type: "button",
            style: "margin-top:10px"
          }, I.t("signout"));
          out.onclick = _asyncToGenerator(_regenerator().m(function _callee8() {
            return _regenerator().w(function (_context9) {
              while (1) switch (_context9.n) {
                case 0:
                  _context9.n = 1;
                  return I.api("/api/signout", {
                    method: "POST"
                  }).catch(function () {});
                case 1:
                  location.assign("/signin");
                case 2:
                  return _context9.a(2);
              }
            }, _callee8);
          }));
          var body = I.h("div", {}, I.user.demo ? [I.h("div", {
            class: "group-title"
          }, I.t("switch_user")), g] : null, I.h("div", {
            class: "group-title"
          }, I.t("numerals")), I.h("div", {
            class: "group"
          }, I.h("div", {
            class: "cell"
          }, I.h("div", {
            class: "cell-main"
          }, I.t("numerals")), numSeg)), I.user.demo ? I.h("p", {
            class: "group-foot"
          }, "Demo only. In production each person signs in with their own account on your server, and roles are enforced on the server.") : [two, out]);
          I.sheet(I.t("you_are"), body, {
            focus: false
          });
        };
      }
    },
    store
  };
  function initials(n) {
    return (n || "?").split(/\s+/).map(function (x) {
      return x[0];
    }).slice(0, 2).join("").toUpperCase();
  }
  I.initials = initials;
  var ICONS = {
    home: '<path d="M3.5 10.5 12 3.5l8.5 7"/><path d="M5.5 9v10.5h13V9"/><path d="M10 19.5v-5h4v5"/>',
    room: '<rect x="3.5" y="5" width="17" height="14" rx="3"/><path d="M8 19v-4.5a4 4 0 0 1 8 0V19"/><circle cx="12" cy="9.3" r="1.6"/>',
    desk: '<path d="M3 9.5h18"/><path d="M5 9.5V19M19 9.5V19"/><rect x="8" y="3.5" width="8" height="6" rx="1.2"/><path d="M5 14h5"/>',
    people: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5c.6-3.3 2.8-5 5.5-5s4.9 1.7 5.5 5"/><circle cx="17" cy="9.5" r="2.4"/><path d="M15.8 14.6c2.4 0 4.2 1.4 4.7 4.4"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="M7.5 13h2M11 13h2M14.5 13h2M7.5 16.5h2M11 16.5h2"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    chev: '<path d="m9 5 7 7-7 7"/>',
    qr: '<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.2"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.2"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.2"/><path d="M14 14h2.5v2.5H14zM18 18h2.5v2.5H18zM14 18.5v2M18.5 14h2"/>',
    star: '<path d="m12 3.8 2.5 5.1 5.6.8-4 3.9 1 5.6L12 16.6l-5.1 2.6 1-5.6-4-3.9 5.6-.8z"/>',
    bolt: '<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
    shield: '<path d="M12 3.5 5 6v5.5c0 4.4 3 7.6 7 9 4-1.4 7-4.6 7-9V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
    list: '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.5" cy="6.5" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="17.5" r="1"/>',
    tablet: '<rect x="4.5" y="2.5" width="15" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
    wrench: '<path d="M14.5 6.5a4 4 0 0 0 4.8 5.2L12 19a2.1 2.1 0 0 1-3-3l7.3-7.3"/><path d="M14.5 6.5 17 4l3 3-2.5 2.5"/>',
    sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
    map: '<path d="M3.5 6.5 9 4l6 2.5L20.5 4v13.5L15 20l-6-2.5L3.5 20z"/><path d="M9 4v13.5M15 6.5V20"/>',
    badge: '<rect x="5" y="3.5" width="14" height="17" rx="3"/><circle cx="12" cy="10" r="2.6"/><path d="M8.5 16.5c.7-1.6 2-2.4 3.5-2.4s2.8.8 3.5 2.4"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5z"/>',
    holo: '<ellipse cx="12" cy="4.5" rx="5" ry="1.6"/><path d="M7 4.5v14M17 4.5v14"/><ellipse cx="12" cy="18.5" rx="5" ry="1.6"/><circle cx="12" cy="9.5" r="1.6"/><path d="M9.8 15c.3-1.6 1.1-2.6 2.2-2.6s1.9 1 2.2 2.6"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>',
    doc: '<path d="M6.5 3.5h7l4 4v13h-11z"/><path d="M13.5 3.5v4h4M9 12h6M9 15.5h6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    dot: '<circle cx="12" cy="12" r="3"/>',
    door: '<path d="M6 20.5V4.5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v16M4 20.5h16"/><circle cx="14.5" cy="12.5" r=".9" fill="currentColor"/>'
  };
  I.ICONS = ICONS;
  window.I = I;
})();
(function () {
  "use strict";

  var calm = function calm() {
    return matchMedia("(prefers-reduced-motion: reduce)").matches;
  };
  function dock(nav) {
    var ind = document.createElement("span");
    ind.className = "dock-ind";
    ind.setAttribute("aria-hidden", "true");
    nav.prepend(ind);
    nav.classList.add("has-ind");
    var place = function place() {
      var cur = nav.querySelector('a[aria-current="page"]');
      if (!cur || !cur.offsetWidth) {
        ind.classList.remove("ready");
        ind.style.visibility = "hidden";
        return;
      }
      ind.style.visibility = "";
      ind.style.width = cur.offsetWidth + "px";
      ind.style.height = cur.offsetHeight + "px";
      ind.style.transform = `translate(${cur.offsetLeft}px, ${cur.offsetTop}px)`;
      if (!calm()) requestAnimationFrame(function () {
        return ind.classList.add("ready");
      });else ind.classList.add("ready");
    };
    new MutationObserver(place).observe(nav, {
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-current"]
    });
    new ResizeObserver(place).observe(nav);
    place();
  }
  function countUp(root) {
    if (calm() || root.dataset.quiet) return;
    root.querySelectorAll(".kpi-v").forEach(function (el) {
      if (el.dataset.counted || el.children.length) return;
      el.dataset.counted = "1";
      var text = el.textContent,
        parts = text.split(/(\d+(?:\.\d+)?)/);
      if (parts.length < 2) return;
      var t0 = performance.now(),
        dur = 750;
      var _step2 = function step(now) {
        var k = Math.min(1, (now - t0) / dur),
          e = 1 - Math.pow(1 - k, 3);
        el.textContent = parts.map(function (p, i) {
          if (i % 2 === 0) return p;
          var v = Number(p),
            dec = (p.split(".")[1] || "").length;
          return (v * e).toFixed(dec);
        }).join("");
        if (k < 1) requestAnimationFrame(_step2);else el.textContent = text;
      };
      requestAnimationFrame(_step2);
    });
  }
  function start() {
    document.querySelectorAll(".sidebar, .tabbar").forEach(dock);
    var view = document.getElementById("view");
    if (view) new MutationObserver(function () {
      return countUp(view);
    }).observe(view, {
      childList: true,
      subtree: true
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);else start();
})();
function _regenerator() { var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? (c > 1 && (G.n = c < 3 ? -1 : u), d(c, u)) : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i.return) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function _slicedToArray(r, e) { return _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArrayLimit(r, t) { var e = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (Array.isArray(r) && (null == e || e === ("undefined" != typeof Symbol && [][Symbol.iterator]) || e === []["@@iterator"])) return r; if (null != e) { var l, n, i, a, u = [], o = !0, f = !1; try { if (i = (e = e.call(r)).next, 0 === t) { if (Object(e) !== e) return; o = !1; } else for (; !(o = (l = i.call(e)).done) && (u.push(l.value), u.length !== t); o = !0); } catch (r) { f = !0, n = r; } finally { try { if (!o && null != e.return && (a = e.return(), Object(a) !== a)) return; } finally { if (f) throw n; } } return u; } }
function _callSpread(a, e, l) { return a.apply(e, l); }
function _toConsumableArray(r) { var a = _iterableToArray(r); return a === r ? _arrayLikeToArray(r) : a || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _iterableToArray(r) { var e = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (Array.isArray(r) && (null == e || e === ("undefined" != typeof Symbol && [][Symbol.iterator]) || e === []["@@iterator"])) return r; if (null != e) { for (var t, o = [], a = e.call(r); !(t = a.next()).done;) o.push(t.value); return o; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }



































function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
_asyncToGenerator(_regenerator().m(function _callee6() {
  "use strict";

  var roomId, _I, h, t, api, $, last, lastOk, langSet, brandV, noticeAt, calm, touch, focusId, qs, IDLE, DEMO, ORDER, preview, previewTimer, shown, step, SCENE, TOUR, EVERY, at, show, lastTouch, asleep, entered, sleep, wake, SCENES, scene, sceneUrl, doors, celebrate, swallow, two, mid, lift, clock, poll, _poll, qp, brandLoad, _brandLoad, render, wipe, dur, countdown, ambient, flip, wheel, ticking, btn, act, _act, bookNearby, pressAt, openSheet, closeSheet, pinPad, chooser, walkin, extendSheet;
  return _regenerator().w(function (_context6) {
    while (1) switch (_context6.n) {
      case 0:
        extendSheet = function _extendSheet() {
          chooser(t("extend"), [15, 30, 60].map(function (m) {
            return [m, `+${I.n(m)}`, t("minutes")];
          }), function (m) {
            return act("extend", m);
          });
        };
        walkin = function _walkin() {
          var until = last && last.free_until,
            now = Date.now() / 1000;
          var opts = [15, 30, 60].filter(function (m) {
            return !until || now + m * 60 <= until + 60;
          });
          if (!opts.length) return act("walkin", 15);
          chooser(t("walkin"), opts.map(function (m) {
            return [m, I.n(m), t("minutes"), `${t("until")} ${I.time(now + m * 60)}`];
          }), function (m) {
            return act("walkin", m);
          }, last && last.room ? I.name(last.room) : "");
        };
        chooser = function _chooser(title, options, fn, sub) {
          var wrap = h("div", {
            class: "pn-sheet",
            role: "dialog",
            "aria-label": title
          });
          var tile = function tile(_ref3) {
            var _ref4 = _slicedToArray(_ref3, 4),
              v = _ref4[0],
              big = _ref4[1],
              small = _ref4[2],
              note = _ref4[3];
            return _callSpread(h, void 0, ["button", {
              type: "button",
              class: small ? "pri opt" : "pri",
              onclick: function onclick() {
                return closeSheet(wrap, function () {
                  return fn(v);
                });
              }
            }].concat(_toConsumableArray(small ? [h("b", {}, big), h("span", {}, small), note ? h("small", {}, note) : ""] : [big])));
          };
          var box = h("div", {}, h("h2", {}, title), sub ? h("p", {
            class: "sub"
          }, sub) : "", _callSpread(h, void 0, ["div", {
            class: "grid" + (options.length < 3 ? " few" : "")
          }].concat(_toConsumableArray(options.map(tile)))), h("button", {
            type: "button",
            class: "cancel",
            onclick: function onclick() {
              return closeSheet(wrap);
            }
          }, t("cancel")));
          openSheet(wrap, box);
        };
        pinPad = function _pinPad(done) {
          var pin = "";
          var dots = h("div", {
            class: "pn-pin",
            "aria-live": "polite"
          });
          var wrap = h("div", {
            class: "pn-sheet",
            role: "dialog",
            "aria-label": t("pin_title")
          });
          var key = function key(label, fn, cls) {
            return h("button", {
              type: "button",
              class: cls || "",
              onclick: fn
            }, label);
          };
          var draw = function draw() {
            return _callSpread(dots.replaceChildren, dots, _toConsumableArray(_toConsumableArray(pin).map(function () {
              return h("i");
            })));
          };
          var box = h("div", {}, h("h2", {}, t("pin_title")), dots, _callSpread(h, void 0, ["div", {
            class: "grid"
          }].concat(_toConsumableArray([1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) {
            return key(I.n(n), function () {
              if (pin.length < 8) {
                pin += n;
                draw();
              }
            });
          })), [key("⌫", function () {
            pin = pin.slice(0, -1);
            draw();
          }), key(I.n(0), function () {
            if (pin.length < 8) {
              pin += "0";
              draw();
            }
          }), key(t("ok"), function () {
            if (pin.length >= 4) closeSheet(wrap, function () {
              return done(pin);
            });
          }, "pri")])), h("button", {
            type: "button",
            class: "cancel",
            onclick: function onclick() {
              return closeSheet(wrap);
            }
          }, t("cancel")));
          openSheet(wrap, box);
        };
        closeSheet = function _closeSheet(wrap, then) {
          if (wrap.classList.contains("out")) return;
          wrap.classList.add("out");
          setTimeout(function () {
            wrap.remove();
            if (then) then();
          }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 200);
        };
        openSheet = function _openSheet(wrap, box) {
          wrap.append(box);
          wrap.onclick = function (e) {
            if (e.target === wrap) closeSheet(wrap);
          };
          document.body.append(wrap);
          if (pressAt) box.style.transformOrigin = `${pressAt.x - box.offsetLeft}px ${pressAt.y - box.offsetTop}px`;
        };
        bookNearby = function _bookNearby(r) {
          chooser(I.name(r), [[30, t("book_for_30")]], _asyncToGenerator(_regenerator().m(function _callee() {
            var _t;
            return _regenerator().w(function (_context) {
              while (1) switch (_context.p = _context.n) {
                case 0:
                  _context.p = 0;
                  _context.n = 1;
                  return api(`/api/panel/${r.id}/walkin?minutes=30`, {
                    method: "POST"
                  });
                case 1:
                  I.toast(`${t("booked_ok")} · ${I.name(r)}`);
                  poll();
                  _context.n = 3;
                  break;
                case 2:
                  _context.p = 2;
                  _t = _context.v;
                  I.toast(_t.message, true);
                case 3:
                  return _context.a(2);
              }
            }, _callee, null, [[0, 2]]);
          })));
        };
        _act = function _act3() {
          _act = _asyncToGenerator(_regenerator().m(function _callee5(a, minutes, pin) {
            var q, d, c, _t5;
            return _regenerator().w(function (_context5) {
              while (1) switch (_context5.p = _context5.n) {
                case 0:
                  if (!(a !== "walkin" && !pin && last && last.current && last.current.pin_required)) {
                    _context5.n = 1;
                    break;
                  }
                  return _context5.a(2, pinPad(function (p) {
                    return act(a, minutes, p);
                  }));
                case 1:
                  q = new URLSearchParams();
                  if (minutes) q.set("minutes", minutes);
                  if (pin) q.set("pin", pin);
                  _context5.p = 2;
                  _context5.n = 3;
                  return api(`/api/panel/${roomId}/${a}${q.size ? "?" + q : ""}`, {
                    method: "POST"
                  });
                case 3:
                  d = _context5.v;
                  last = d;
                  render(d, false);
                  c = d.current;
                  if (a === "walkin" && c) celebrate(t("booked_ok"), `${I.name(d.room)} · ${t("until")} ${I.time(c.end)}`);else if (a === "checkin" && c) celebrate(t("in_progress"), `${I.name(d.room)} · ${t("until")} ${I.time(c.end)}`);else if (a === "extend" && c) celebrate(`${t("until")} ${I.time(c.end)}`, I.name(d.room));
                  _context5.n = 5;
                  break;
                case 4:
                  _context5.p = 4;
                  _t5 = _context5.v;
                  I.toast(_t5.message, true);
                case 5:
                  return _context5.a(2);
              }
            }, _callee5, null, [[2, 4]]);
          }));
          return _act.apply(this, arguments);
        };
        act = function _act2(_x2, _x3, _x4) {
          return _act.apply(this, arguments);
        };
        btn = function _btn(label, fn, cls) {
          return h("button", {
            type: "button",
            class: cls || "",
            onclick: fn
          }, label);
        };
        wheel = function _wheel() {
          var list = $("pn-list"),
            rows = _toConsumableArray(list.children);
          var on = !calm && list.scrollHeight > list.clientHeight + 4;
          var half = list.clientHeight / 2,
            mid = list.scrollTop + half;
          rows.forEach(function (el) {
            if (!on) {
              el.style.transform = "";
              return;
            }
            var k = Math.max(-1, Math.min(1, (el.offsetTop + el.offsetHeight / 2 - mid) / half));
            el.style.transform = `rotateX(${(-k * 34).toFixed(1)}deg) scale(${(1 - Math.abs(k) * 0.07).toFixed(3)})`;
          });
        };
        flip = function _flip(el) {
          if (calm) return;
          el.classList.remove("flip");
          void el.offsetWidth;
          el.classList.add("flip");
        };
        ambient = function _ambient(d, stale) {
          d = shown(d);
          var cur = d.current,
            nx = d.next,
            label = function label(b) {
              return b.private ? t("private_meeting") : b.title || "Meeting";
            };
          $("pn-amb-clock").textContent = I.time(Date.now() / 1000);
          $("pn-amb-room").textContent = [I.name(d.room), I.name(d.room, "floor")].filter(Boolean).join(" · ");
          var kicker,
            title,
            sub = "",
            hint,
            left = 0,
            frac = null,
            ringSub = "";
          if (cur && (d.state === "busy" || d.state === "checkin")) {
            kicker = d.state === "busy" ? t("in_progress") : t("checkin_s");
            title = label(cur);
            sub = [cur.private ? null : I.name(cur, "host"), I.range(cur.start, cur.end)].filter(Boolean).join(" · ");
            left = cur.end - d.now;
            frac = Math.min(1, Math.max(0, (d.now - cur.start) / (cur.end - cur.start)));
            ringSub = t("time_left");
            hint = t("tap_for_options");
          } else if (d.state === "free" || d.state === "soon") {
            kicker = d.state === "soon" ? t("soon") : t("available_now");
            title = I.name(d.room);
            if (nx) {
              left = nx.start - d.now;
              frac = 1 - Math.min(1, left / 14400);
              ringSub = t("free_for");
              sub = `${t("next")}: ${label(nx)} · ${I.time(nx.start)}`;
            } else sub = t("free_all_day");
            hint = d.restricted ? t("tap_for_options") : t("tap_to_book");
          } else {
            kicker = I.stateLabel(d.state);
            title = I.name(d.room);
            hint = t("tap_for_options");
          }
          if (stale) {
            sub = `${t("connection_lost")}`;
            frac = null;
          }
          $("pn-amb-kicker").textContent = kicker;
          $("pn-amb-title").textContent = title;
          $("pn-amb-sub").textContent = sub;
          $("pn-amb-hint").textContent = hint;
          var box = $("pn-amb-ringbox");
          box.hidden = frac === null || left <= 0;
          if (!box.hidden) {
            $("pn-amb-left").textContent = dur(left);
            $("pn-amb-left-sub").textContent = ringSub;
            $("pn-amb-arc").style.strokeDasharray = `${(frac * 100).toFixed(2)} 100`;
          }
        };
        countdown = function _countdown(d, stale) {
          var box = $("pn-count"),
            cur = d.current,
            nx = d.next;
          var frac = null,
            left = 0,
            sub = "";
          if (cur && (d.state === "busy" || d.state === "checkin")) {
            left = cur.end - d.now;
            frac = Math.min(1, Math.max(0, (d.now - cur.start) / (cur.end - cur.start)));
            sub = `${t("time_left")} · ${t("until")} ${I.time(cur.end)}`;
          } else if (nx && (d.state === "free" || d.state === "soon")) {
            left = nx.start - d.now;
            frac = 1 - Math.min(1, left / 14400);
            sub = `${t("free_for")} · ${t("until")} ${I.time(nx.start)}`;
          }
          var meet = $("pn-meet"),
            on = !stale && !!cur && (d.state === "busy" || d.state === "checkin") && left > 0;
          meet.hidden = !on;
          $("pn").classList.toggle("meeting", on);
          if (on) {
            var m = Math.max(1, Math.round(left / 60)),
              host = cur.private ? "" : I.name(cur, "host") || "";
            $("pn-meet-left").textContent = m < 100 ? I.n(m) : dur(left);
            $("pn-meet-left").classList.toggle("long", m >= 100);
            $("pn-meet-unit").textContent = m < 100 ? `${t("minutes")} ${t("time_left")}` : t("time_left");
            $("pn-meet-arc").style.strokeDasharray = `${(frac * 100).toFixed(2)} 100`;
            $("pn-meet-kick").textContent = d.state === "busy" ? t("in_progress") : I.stateLabel(d.state);
            $("pn-meet-title").textContent = cur.private ? t("private_meeting") : cur.title || "Meeting";
            $("pn-meet-who").hidden = !host;
            $("pn-meet-host").textContent = host;
            var words = host.trim().split(/\s+/).filter(Boolean);
            $("pn-meet-av").textContent = /[\u0600-\u06FF]/.test(host) ? (words[0] || "").slice(0, 1) : words.slice(0, 2).map(function (w) {
              return w[0];
            }).join("").toUpperCase();
            $("pn-meet-from").textContent = I.time(cur.start);
            $("pn-meet-to").textContent = I.time(cur.end);
            $("pn-meet-fill").style.width = `${(frac * 100).toFixed(2)}%`;
            var nxt = $("pn-meet-next");
            nxt.hidden = !nx;
            if (nx) nxt.textContent = `${t("next")}: ${nx.private ? t("private_meeting") : nx.title || "Meeting"} · ${I.time(nx.start)}`;
            box.hidden = true;
            return;
          }
          box.hidden = stale || frac === null || left <= 0;
          if (box.hidden) return;
          $("pn-left").textContent = dur(left);
          $("pn-left-sub").textContent = sub;
          $("pn-arc").style.strokeDasharray = `${(frac * 100).toFixed(2)} 100`;
        };
        dur = function _dur(sec) {
          var m = Math.max(1, Math.round(sec / 60)),
            hr = Math.floor(m / 60),
            mm = m % 60;
          return hr ? `${I.n(hr)} ${t("hour")}${mm ? ` ${I.n(mm)} ${t("minutes")}` : ""}` : `${I.n(mm)} ${t("minutes")}`;
        };
        wipe = function _wipe(st, colour) {
          if (calm) return;
          var r = st.getBoundingClientRect();
          var near = touch && Date.now() - touch.at < 4000;
          var x = near ? touch.x - r.left : r.width / 2,
            y = near ? touch.y - r.top : r.height;
          var max = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
          var w = h("div", {
            class: "pn-wipe",
            style: `background:${colour};--x:${x}px;--y:${y}px;--max:${Math.ceil(max)}px`
          });
          st.prepend(w);
          var done = function done() {
            return w.remove();
          };
          w.addEventListener("animationend", done);
          setTimeout(done, 900);
        };
        render = function _render(d, stale) {
          if (d.tz) I.tz = d.tz;
          try {
            if (window.DiwanDevice) window.DiwanDevice.setState(stale ? "offline" : d.state);
          } catch (e) {}
          d = shown(d);
          if (d.brand) {
            document.body.dataset.theme = d.brand.theme;
            $("pn-org").textContent = I.lang === "ar" && d.brand.org_name_ar ? d.brand.org_name_ar : d.brand.org_name;
            if (brandV !== d.brand.v) brandLoad(d.brand.v);
          }
          var nb = $("pn-notice"),
            ns = d.notices || [];
          nb.hidden = !ns.length;
          if (ns.length) {
            var n = ns[Math.floor(Date.now() / 8000) % ns.length];
            nb.replaceChildren(h("div", {
              class: "t"
            }, I.lang === "ar" && n.title_ar ? n.title_ar : n.title), h("div", {
              class: "m"
            }, I.lang === "ar" && n.body_ar ? n.body_ar : n.body));
          }
          var near = $("pn-nearby"),
            nr = stale ? [] : d.nearby || [];
          near.hidden = !nr.length;
          if (nr.length) _callSpread(near.replaceChildren, near, [h("span", {}, t("free_nearby") + ":")].concat(_toConsumableArray(nr.map(function (r) {
            return h("button", {
              type: "button",
              onclick: function onclick() {
                return bookNearby(r);
              }
            }, `${I.name(r)} · ${I.n(r.capacity)}`);
          }))));
          var pn = $("pn");
          var was = pn.dataset.state,
            wasColour = getComputedStyle(pn).backgroundColor;
          pn.className = "pn st-" + d.state + (SCENE ? " scene" : "") + (stale ? " stale" : "") + (asleep ? " asleep" : "");
          pn.dataset.state = d.state;
          if (was && was !== d.state && !stale) {
            wipe(pn, wasColour);
            flip($("pn-room"));
          }
          $("pn-room").textContent = I.name(d.room);
          $("pn-floor").textContent = I.name(d.room, "floor");
          $("pn-state").textContent = I.stateLabel(d.state) + (preview ? " · " + t("preview") : "");
          $("pn-cap").textContent = `${I.n(d.room.capacity)} ${t("seats")}`;
          $("pn-eq").textContent = d.room.equipment.map(t).join(" · ");
          var det = $("pn-detail");
          var cur = d.current,
            nx = d.next;
          var label = function label(b) {
            return b.private ? t("private_meeting") : b.title || "Meeting";
          };
          if (cur) det.textContent = [label(cur), cur.private ? null : I.name(cur, "host")].filter(Boolean).join(" · ");else if (d.state === "closed") det.textContent = "";else if (nx) det.textContent = `${t("next")}: ${label(nx)} · ${I.time(nx.start)}`;else det.textContent = t("free_all_day");
          countdown(d, stale);
          ambient(d, stale);
          var acts = $("pn-actions");
          acts.innerHTML = "";
          if (!stale && !preview) {
            if ((d.state === "free" || d.state === "soon") && !d.restricted) acts.append(btn(t("walkin"), walkin));
            if ((d.state === "free" || d.state === "soon") && d.restricted) acts.append(h("span", {
              style: "opacity:.85;font-size:18px"
            }, t("restricted_room")));
            if (d.state === "checkin") acts.append(btn(t("checkin"), function () {
              return act("checkin");
            }));
            if (d.state === "busy") {
              acts.append(btn(t("extend"), extendSheet));
              acts.append(btn(t("end_early"), function () {
                return act("end");
              }, "ghost"));
            }
          }
          var off = $("pn-offline");
          off.hidden = !stale;
          if (stale) off.textContent = `${t("connection_lost")} ${t("last_updated")} ${I.time(lastOk / 1000)}.`;
          var list = $("pn-list");
          list.innerHTML = "";
          var items = d.today.filter(function (b) {
            return b.status !== "pending";
          });
          list.parentElement.classList.toggle("open-day", !items.length);
          if (!items.length) {
            var left = d.day[1] - d.now,
              open = d.state === "free" && left > 0 && d.now >= d.day[0];
            list.append(h("div", {
              class: "pn-empty"
            }, open ? h("div", {
              class: "k"
            }, t("free_for")) : null, open ? h("b", {
              class: "num"
            }, dur(left)) : null, h("div", {
              class: "s"
            }, open ? `${t("until")} ${I.time(d.day[1])}` : t("free_all_day")), _callSpread(h, void 0, ["div", {
              class: "chips"
            }, h("span", {}, `${I.n(d.room.capacity)} ${t("seats")}`)].concat(_toConsumableArray(d.room.equipment.map(function (e) {
              return h("span", {}, t(e));
            }))))));
          }
          items.forEach(function (b) {
            var s = b.status === "checked_in" ? "busy" : b.end <= d.now || b.status === "ended" ? "closed" : b.start <= d.now ? "checkin" : "free";
            var now = b.start <= d.now && b.end > d.now;
            list.append(h("div", {
              class: `pn-item st-${s}${b.end <= d.now ? " past" : ""}${now ? " now" : ""}`
            }, h("div", {
              class: "tm num"
            }, I.time(b.start), h("span", {}, I.time(b.end))), h("div", {
              class: "ev"
            }, h("div", {
              class: "t"
            }, label(b)), b.private ? null : h("div", {
              class: "m"
            }, I.name(b, "host")))));
          });
          var live = items.find(function (b) {
            return b.end > d.now;
          });
          if (live && live.id !== focusId) {
            focusId = live.id;
            var el = list.children[items.indexOf(live)];
            list.scrollTo({
              top: el.offsetTop - (list.clientHeight - el.offsetHeight) / 2,
              behavior: calm ? "auto" : "smooth"
            });
          }
          wheel();
          var _d$day = _slicedToArray(d.day, 2),
            a = _d$day[0],
            z = _d$day[1],
            span = z - a;
          var tl = $("pn-tl");
          tl.innerHTML = "";
          items.forEach(function (b) {
            var l = Math.max(0, (b.start - a) / span) * 100,
              w = Math.max(0.6, (Math.min(b.end, z) - Math.max(b.start, a)) / span * 100);
            var s = b.status === "checked_in" ? "var(--s-busy)" : b.end <= d.now ? "var(--gray)" : "var(--tint)";
            tl.append(h("div", {
              class: "blk",
              style: `left:${l}%;inset-inline-start:${l}%;width:${w}%;--st:${s}`
            }));
          });
          if (d.now > a && d.now < z) tl.append(h("div", {
            class: "now",
            style: `left:${(d.now - a) / span * 100}%;inset-inline-start:${(d.now - a) / span * 100}%`
          }));
          var sc = $("pn-scale");
          sc.innerHTML = "";
          for (var hr = d.rules.hours_start; hr <= d.rules.hours_end; hr += 3) sc.append(h("span", {}, I.n(hr)));
          var qr = $("pn-qr");
          var target = `${location.origin}/c/room/${roomId}`;
          if (qr.dataset.src !== target) {
            qr.src = `/api/qr.svg?data=${encodeURIComponent(target)}`;
            qr.dataset.src = target;
          }
        };
        _brandLoad = function _brandLoad3() {
          _brandLoad = _asyncToGenerator(_regenerator().m(function _callee4(v) {
            var b, img, _t4;
            return _regenerator().w(function (_context4) {
              while (1) switch (_context4.p = _context4.n) {
                case 0:
                  brandV = v;
                  _context4.p = 1;
                  _context4.n = 2;
                  return api(`/api/panel/${roomId}/logo`);
                case 2:
                  b = _context4.v;
                  I.wording(b.strings);
                  img = $("pn-logo");
                  img.hidden = !b.logo;
                  if (b.logo) img.src = b.logo;
                  I.setLang(I.lang, {
                    local: true
                  });
                  _context4.n = 4;
                  break;
                case 3:
                  _context4.p = 3;
                  _t4 = _context4.v;
                  brandV = null;
                case 4:
                  return _context4.a(2);
              }
            }, _callee4, null, [[1, 3]]);
          }));
          return _brandLoad.apply(this, arguments);
        };
        brandLoad = function _brandLoad2(_x) {
          return _brandLoad.apply(this, arguments);
        };
        _poll = function _poll3() {
          _poll = _asyncToGenerator(_regenerator().m(function _callee3() {
            var d, _t3;
            return _regenerator().w(function (_context3) {
              while (1) switch (_context3.p = _context3.n) {
                case 0:
                  _context3.p = 0;
                  _context3.n = 1;
                  return api(`/api/panel/${roomId}`);
                case 1:
                  d = _context3.v;
                  last = d;
                  lastOk = Date.now();
                  if (!entered) {
                    entered = true;
                    if (!asleep) setTimeout(function () {
                      if (!asleep && last) {
                        ambient(last, false);
                        doors();
                      }
                    }, 60);
                  }
                  if (!langSet && !new URLSearchParams(location.search).get("lang")) {
                    I.setLang(d.room.panel_lang, {
                      local: true
                    });
                    langSet = true;
                  }
                  render(d, false);
                  _context3.n = 3;
                  break;
                case 2:
                  _context3.p = 2;
                  _t3 = _context3.v;
                  if (last) render(last, true);
                case 3:
                  return _context3.a(2);
              }
            }, _callee3, null, [[0, 2]]);
          }));
          return _poll.apply(this, arguments);
        };
        poll = function _poll2() {
          return _poll.apply(this, arguments);
        };
        clock = function _clock() {
          $("pn-clock").textContent = I.time(Date.now() / 1000);
        };
        celebrate = function _celebrate(title, sub) {
          document.querySelectorAll(".pn-done").forEach(function (n) {
            return n.remove();
          });
          var ns = "http://www.w3.org/2000/svg",
            svg = document.createElementNS(ns, "svg");
          svg.setAttribute("viewBox", "0 0 100 100");
          svg.innerHTML = '<circle cx="50" cy="50" r="44" pathLength="100"/><path d="M30 52 L44 66 L71 36" pathLength="100"/>';
          var box = h("div", {
            class: "pn-done",
            "aria-hidden": "true"
          }, svg, h("b", {}, title), sub ? h("span", {}, sub) : null);
          $("pn").append(box);
          setTimeout(function () {
            return box.remove();
          }, 2000);
        };
        doors = function _doors() {
          if (calm || document.querySelector(".pn-gate")) return false;
          var pn = $("pn"),
            land = h("div", {
              class: "land"
            });
          land.style.backgroundImage = `url(${sceneUrl(scene)})`;
          scene = (scene + 1) % SCENES;
          new Image().src = sceneUrl(scene);
          try {
            localStorage.setItem("pn-scene", String(scene));
          } catch (e) {}
          var W = pn.clientWidth,
            H = pn.clientHeight,
            u = innerHeight / 100,
            cx = W / 2,
            cy = H * 0.53;
          var w = 20 * u,
            hh = 34 * u,
            r = 2 * u,
            x = cx - w / 2,
            y = cy - hh / 2;
          land.style.clipPath = `path(evenodd, "M0 0H${W}V${H}H0Z M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${hh - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - hh}a${r} ${r} 0 0 1 ${r} ${-r}Z")`;
          var stage = h("div", {
            class: "pn-gate",
            "aria-hidden": "true"
          }, h("div", {
            class: "view"
          }, land, h("i", {
            class: "pool"
          }), h("div", {
            class: "door"
          })));
          var room = h("i", {
            class: "pn-void",
            style: `left:${x}px;top:${y}px;width:${w}px;height:${hh}px`
          });
          for (var i = 0; i < 7; i++) room.append(h("b", {
            style: `--i:${i}`
          }));
          var parts = [".pn-top", "#pn-state", "#pn-room", "#pn-detail", "#pn-count", "#pn-meet", "#pn-nearby", "#pn-actions", ".pn-side"].map(function (q) {
            return pn.querySelector(q);
          }).filter(function (el) {
            return el && !el.hidden && el.offsetParent;
          });
          parts.forEach(function (el, i) {
            var ox = 0,
              oy = 0;
            for (var n = el; n && n !== pn; n = n.offsetParent) {
              ox += n.offsetLeft;
              oy += n.offsetTop;
            }
            el.style.transformOrigin = `${cx - ox}px ${cy - oy}px`;
            el.style.setProperty("--d", `${1.2 + i * 0.06}s`);
            el.classList.add("come");
          });
          pn.prepend(room);
          pn.append(stage);
          pn.dataset.enter = "1";
          setTimeout(function () {
            stage.remove();
            room.remove();
            delete pn.dataset.enter;
            parts.forEach(function (el) {
              el.style.transformOrigin = "";
              el.style.removeProperty("--d");
              el.classList.remove("come");
            });
          }, 3100);
          return true;
        };
        wake = function _wake() {
          lastTouch = Date.now();
          if (!asleep) return;
          doors();
          asleep = false;
          $("pn").classList.remove("asleep");
          $("pn-amb").setAttribute("aria-hidden", "true");
        };
        sleep = function _sleep() {
          if (asleep || document.querySelector(".pn-sheet")) return;
          asleep = true;
          $("pn").classList.add("asleep");
          $("pn-amb").setAttribute("aria-hidden", "false");
          if (last) ambient(last, false);
        };
        step = function _step(dir) {
          var real = last ? last.state : "free",
            at = ORDER.indexOf(preview || real);
          var next = at < 0 ? ORDER[dir > 0 ? 0 : ORDER.length - 1] : ORDER[(at + dir + ORDER.length) % ORDER.length];
          preview = next === real ? null : next;
          clearTimeout(previewTimer);
          if (preview) previewTimer = setTimeout(function () {
            preview = null;
            if (last) render(last, false);
          }, 30000);
          if (last) render(last, false);
        };
        roomId = Number(document.getElementById("pn").dataset.room);
        _context6.n = 1;
        return I.boot();
      case 1:
        _I = I, h = _I.h, t = _I.t, api = _I.api;
        $ = function $(id) {
          return document.getElementById(id);
        };
        last = null, lastOk = 0, langSet = false, brandV = null, noticeAt = 0;
        calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
        touch = null, focusId = null;
        $("pn").addEventListener("pointerdown", function (e) {
          touch = {
            x: e.clientX,
            y: e.clientY,
            at: Date.now()
          };
        });
        window.diwanRefresh = function () {
          wake();
          poll();
        };
        qs = new URLSearchParams(location.search);
        IDLE = qs.has("idle") ? Number(qs.get("idle")) : 40;
        DEMO = qs.get("demo") === "1", ORDER = ["busy", "free", "soon"];
        preview = null, previewTimer = 0;
        shown = function shown(d) {
          return preview ? Object.assign({}, d, {
            state: preview
          }) : d;
        };
        SCENE = qs.get("scene") === "0" ? "" : qs.get("scene") === "room" ? "room" : qs.get("scene") === "ridge" ? "ridge" : "tour";
        if (SCENE === "tour") {
          TOUR = [1, 2, 3, 4, 5, 6, 8, 7].map(function (n) {
            return `/static/img/place-${n}.webp`;
          }), EVERY = Math.max(3, Number(qs.get("every")) || 10);
          at = Math.floor(Date.now() / (EVERY * 1000)) % TOUR.length;
          show = function show() {
            $("pn").style.setProperty("--scene-img", `url("${TOUR[at]}")`);
            new Image().src = TOUR[(at + 1) % TOUR.length];
          };
          $("pn").classList.add("scene");
          show();
          setInterval(function () {
            at = (at + 1) % TOUR.length;
            var im = new Image();
            im.onload = im.onerror = show;
            im.src = TOUR[at];
          }, EVERY * 1000);
        } else if (SCENE) {
          $("pn").classList.add("scene");
          $("pn").style.setProperty("--scene-img", `url("/static/img/scene-${SCENE}.webp")`);
        }
        lastTouch = Date.now(), asleep = false, entered = false;
        SCENES = 8;
        scene = 0;
        try {
          scene = Number(localStorage.getItem("pn-scene")) || 0;
        } catch (e) {}
        scene = scene % SCENES || Math.floor(Math.random() * SCENES);
        sceneUrl = function sceneUrl(n) {
          return `/static/img/place-${n % SCENES + 1}.webp`;
        };
        new Image().src = sceneUrl(scene);
        swallow = false, two = null;
        document.addEventListener("pointerdown", function (e) {
          if (!asleep) {
            lastTouch = Date.now();
            return;
          }
          e.preventDefault();
          swallow = true;
        }, true);
        document.addEventListener("pointerup", function () {
          if (two) {
            swallow = false;
            return;
          }
          if (swallow) wake();
        }, true);
        if (DEMO) {
          mid = function mid(e) {
            return (e.touches[0].clientX + e.touches[1].clientX) / 2;
          };
          document.addEventListener("touchstart", function (e) {
            if (e.touches.length === 2) two = {
              from: mid(e),
              to: null
            };
          }, true);
          document.addEventListener("touchmove", function (e) {
            if (two && e.touches.length === 2) {
              two.to = mid(e);
              if (e.cancelable) e.preventDefault();
            }
          }, {
            capture: true,
            passive: false
          });
          lift = function lift(e) {
            if (!two || e.touches.length) return;
            var dx = two.to === null ? 0 : two.to - two.from;
            two = null;
            lastTouch = Date.now();
            if (Math.abs(dx) > 70 && !document.querySelector(".pn-sheet")) step(dx < 0 ? 1 : -1);
          };
          document.addEventListener("touchend", lift, true);
          document.addEventListener("touchcancel", lift, true);
        }
        document.addEventListener("click", function (e) {
          if (swallow) {
            e.preventDefault();
            e.stopPropagation();
            swallow = false;
          }
        }, true);
        document.addEventListener("keydown", function () {
          return wake();
        }, true);
        setInterval(function () {
          if (IDLE > 0 && !asleep && Date.now() - lastTouch > IDLE * 1000) sleep();
        }, 1000);
        setInterval(function () {
          var r = function r() {
            return Math.round(Math.random() * 24 - 12);
          };
          $("pn-amb-in").style.translate = `${r()}px ${r()}px`;
        }, 60000);
        if (IDLE > 0 || qs.get("ambient") === "1") {
          $("pn").classList.add("boot");
          sleep();
          setTimeout(function () {
            return $("pn").classList.remove("boot");
          }, 400);
        }
        setInterval(clock, 1000);
        clock();
        qp = new URLSearchParams(location.search).get("lang");
        if (qp) I.setLang(qp, {
          local: true
        });
        ticking = false;
        $("pn-list").addEventListener("scroll", function () {
          if (!ticking) {
            ticking = true;
            requestAnimationFrame(function () {
              ticking = false;
              wheel();
            });
          }
        }, {
          passive: true
        });
        pressAt = null;
        document.addEventListener("pointerdown", function (e) {
          pressAt = {
            x: e.clientX,
            y: e.clientY
          };
        }, true);
        $("pn-back").onclick = function () {
          return sleep();
        };
        $("pn-issue").onclick = function () {
          return chooser(t("report_issue"), [["screen", t("screen")], ["video", t("video")], ["cleaning", t("cleaning")], ["temperature", t("temperature")], ["furniture", t("furniture")], ["other", t("other")]], function () {
            var _ref5 = _asyncToGenerator(_regenerator().m(function _callee2(kind) {
              var _t2;
              return _regenerator().w(function (_context2) {
                while (1) switch (_context2.p = _context2.n) {
                  case 0:
                    _context2.p = 0;
                    _context2.n = 1;
                    return api(`/api/panel/${roomId}/issue`, {
                      method: "POST",
                      body: {
                        kind
                      }
                    });
                  case 1:
                    I.toast(t("issue_sent"));
                    _context2.n = 3;
                    break;
                  case 2:
                    _context2.p = 2;
                    _t2 = _context2.v;
                    I.toast(_t2.message, true);
                  case 3:
                    return _context2.a(2);
                }
              }, _callee2, null, [[0, 2]]);
            }));
            return function (_x5) {
              return _ref5.apply(this, arguments);
            };
          }());
        };
        poll();
        setInterval(poll, 2000);
      case 2:
        return _context6.a(2);
    }
  }, _callee6);
}))();