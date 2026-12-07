import"./chunks/chunk-Y6SLVHK3.js";var H=globalThis,L=H.ShadowRoot&&(H.ShadyCSS===void 0||H.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,D=Symbol(),he=new WeakMap,T=class{constructor(e,t,s){if(this._$cssResult$=!0,s!==D)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(L&&e===void 0){let s=t!==void 0&&t.length===1;s&&(e=he.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),s&&he.set(t,e))}return e}toString(){return this.cssText}},ue=a=>new T(typeof a=="string"?a:a+"",void 0,D),b=(a,...e)=>{let t=a.length===1?a[0]:e.reduce((s,i,r)=>s+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+a[r+1],a[0]);return new T(t,a,D)},ge=(a,e)=>{if(L)a.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let s=document.createElement("style"),i=H.litNonce;i!==void 0&&s.setAttribute("nonce",i),s.textContent=t.cssText,a.appendChild(s)}},N=L?a=>a:a=>a instanceof CSSStyleSheet?(e=>{let t="";for(let s of e.cssRules)t+=s.cssText;return ue(t)})(a):a;var{is:Me,defineProperty:Re,getOwnPropertyDescriptor:Oe,getOwnPropertyNames:Ie,getOwnPropertySymbols:He,getPrototypeOf:Le}=Object,j=globalThis,me=j.trustedTypes,je=me?me.emptyScript:"",Fe=j.reactiveElementPolyfillSupport,z=(a,e)=>a,V={toAttribute(a,e){switch(e){case Boolean:a=a?je:null;break;case Object:case Array:a=a==null?a:JSON.stringify(a)}return a},fromAttribute(a,e){let t=a;switch(e){case Boolean:t=a!==null;break;case Number:t=a===null?null:Number(a);break;case Object:case Array:try{t=JSON.parse(a)}catch{t=null}}return t}},ve=(a,e)=>!Me(a,e),xe={attribute:!0,type:String,converter:V,reflect:!1,useDefault:!1,hasChanged:ve};Symbol.metadata??=Symbol("metadata"),j.litPropertyMetadata??=new WeakMap;var f=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=xe){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let s=Symbol(),i=this.getPropertyDescriptor(e,s,t);i!==void 0&&Re(this.prototype,e,i)}}static getPropertyDescriptor(e,t,s){let{get:i,set:r}=Oe(this.prototype,e)??{get(){return this[t]},set(n){this[t]=n}};return{get:i,set(n){let l=i?.call(this);r?.call(this,n),this.requestUpdate(e,l,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??xe}static _$Ei(){if(this.hasOwnProperty(z("elementProperties")))return;let e=Le(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(z("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(z("properties"))){let t=this.properties,s=[...Ie(t),...He(t)];for(let i of s)this.createProperty(i,t[i])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[s,i]of t)this.elementProperties.set(s,i)}this._$Eh=new Map;for(let[t,s]of this.elementProperties){let i=this._$Eu(t,s);i!==void 0&&this._$Eh.set(i,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let s=new Set(e.flat(1/0).reverse());for(let i of s)t.unshift(N(i))}else e!==void 0&&t.push(N(e));return t}static _$Eu(e,t){let s=t.attribute;return s===!1?void 0:typeof s=="string"?s:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let s of t.keys())this.hasOwnProperty(s)&&(e.set(s,this[s]),delete this[s]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return ge(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,s){this._$AK(e,s)}_$ET(e,t){let s=this.constructor.elementProperties.get(e),i=this.constructor._$Eu(e,s);if(i!==void 0&&s.reflect===!0){let r=(s.converter?.toAttribute!==void 0?s.converter:V).toAttribute(t,s.type);this._$Em=e,r==null?this.removeAttribute(i):this.setAttribute(i,r),this._$Em=null}}_$AK(e,t){let s=this.constructor,i=s._$Eh.get(e);if(i!==void 0&&this._$Em!==i){let r=s.getPropertyOptions(i),n=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:V;this._$Em=i;let l=n.fromAttribute(t,r.type);this[i]=l??this._$Ej?.get(i)??l,this._$Em=null}}requestUpdate(e,t,s,i=!1,r){if(e!==void 0){let n=this.constructor;if(i===!1&&(r=this[e]),s??=n.getPropertyOptions(e),!((s.hasChanged??ve)(r,t)||s.useDefault&&s.reflect&&r===this._$Ej?.get(e)&&!this.hasAttribute(n._$Eu(e,s))))return;this.C(e,t,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:s,reflect:i,wrapped:r},n){s&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,n??t??this[e]),r!==!0||n!==void 0)||(this._$AL.has(e)||(this.hasUpdated||s||(t=void 0),this._$AL.set(e,t)),i===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,r]of this._$Ep)this[i]=r;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[i,r]of s){let{wrapped:n}=r,l=this[i];n!==!0||this._$AL.has(i)||l===void 0||this.C(i,void 0,r,l)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(t)):this._$EM()}catch(s){throw e=!1,this._$EM(),s}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};f.elementStyles=[],f.shadowRootOptions={mode:"open"},f[z("elementProperties")]=new Map,f[z("finalized")]=new Map,Fe?.({ReactiveElement:f}),(j.reactiveElementVersions??=[]).push("2.1.2");var Y=globalThis,be=a=>a,F=Y.trustedTypes,fe=F?F.createPolicy("lit-html",{createHTML:a=>a}):void 0,Se="$lit$",y=`lit$${Math.random().toFixed(9).slice(2)}$`,Ae="?"+y,Ue=`<${Ae}>`,k=document,M=()=>k.createComment(""),R=a=>a===null||typeof a!="object"&&typeof a!="function",Q=Array.isArray,De=a=>Q(a)||typeof a?.[Symbol.iterator]=="function",B=`[ 	
\f\r]`,P=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,ye=/-->/g,$e=/>/g,w=RegExp(`>|${B}(?:([^\\s"'>=/]+)(${B}*=${B}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),we=/'/g,_e=/"/g,Ee=/^(?:script|style|textarea|title)$/i,X=a=>(e,...t)=>({_$litType$:a,strings:e,values:t}),o=X(1),Je=X(2),Ye=X(3),S=Symbol.for("lit-noChange"),g=Symbol.for("lit-nothing"),ke=new WeakMap,_=k.createTreeWalker(k,129);function Ce(a,e){if(!Q(a)||!a.hasOwnProperty("raw"))throw Error("invalid template strings array");return fe!==void 0?fe.createHTML(e):e}var Ne=(a,e)=>{let t=a.length-1,s=[],i,r=e===2?"<svg>":e===3?"<math>":"",n=P;for(let l=0;l<t;l++){let d=a[l],h,u,c=-1,x=0;for(;x<d.length&&(n.lastIndex=x,u=n.exec(d),u!==null);)x=n.lastIndex,n===P?u[1]==="!--"?n=ye:u[1]!==void 0?n=$e:u[2]!==void 0?(Ee.test(u[2])&&(i=RegExp("</"+u[2],"g")),n=w):u[3]!==void 0&&(n=w):n===w?u[0]===">"?(n=i??P,c=-1):u[1]===void 0?c=-2:(c=n.lastIndex-u[2].length,h=u[1],n=u[3]===void 0?w:u[3]==='"'?_e:we):n===_e||n===we?n=w:n===ye||n===$e?n=P:(n=w,i=void 0);let v=n===w&&a[l+1].startsWith("/>")?" ":"";r+=n===P?d+Ue:c>=0?(s.push(h),d.slice(0,c)+Se+d.slice(c)+y+v):d+y+(c===-2?l:v)}return[Ce(a,r+(a[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),s]},O=class a{constructor({strings:e,_$litType$:t},s){let i;this.parts=[];let r=0,n=0,l=e.length-1,d=this.parts,[h,u]=Ne(e,t);if(this.el=a.createElement(h,s),_.currentNode=this.el.content,t===2||t===3){let c=this.el.content.firstChild;c.replaceWith(...c.childNodes)}for(;(i=_.nextNode())!==null&&d.length<l;){if(i.nodeType===1){if(i.hasAttributes())for(let c of i.getAttributeNames())if(c.endsWith(Se)){let x=u[n++],v=i.getAttribute(c).split(y),p=/([.?@])?(.*)/.exec(x);d.push({type:1,index:r,name:p[2],strings:v,ctor:p[1]==="."?G:p[1]==="?"?q:p[1]==="@"?W:E}),i.removeAttribute(c)}else c.startsWith(y)&&(d.push({type:6,index:r}),i.removeAttribute(c));if(Ee.test(i.tagName)){let c=i.textContent.split(y),x=c.length-1;if(x>0){i.textContent=F?F.emptyScript:"";for(let v=0;v<x;v++)i.append(c[v],M()),_.nextNode(),d.push({type:2,index:++r});i.append(c[x],M())}}}else if(i.nodeType===8)if(i.data===Ae)d.push({type:2,index:r});else{let c=-1;for(;(c=i.data.indexOf(y,c+1))!==-1;)d.push({type:7,index:r}),c+=y.length-1}r++}}static createElement(e,t){let s=k.createElement("template");return s.innerHTML=e,s}};function A(a,e,t=a,s){if(e===S)return e;let i=s!==void 0?t._$Co?.[s]:t._$Cl,r=R(e)?void 0:e._$litDirective$;return i?.constructor!==r&&(i?._$AO?.(!1),r===void 0?i=void 0:(i=new r(a),i._$AT(a,t,s)),s!==void 0?(t._$Co??=[])[s]=i:t._$Cl=i),i!==void 0&&(e=A(a,i._$AS(a,e.values),i,s)),e}var K=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:s}=this._$AD,i=(e?.creationScope??k).importNode(t,!0);_.currentNode=i;let r=_.nextNode(),n=0,l=0,d=s[0];for(;d!==void 0;){if(n===d.index){let h;d.type===2?h=new I(r,r.nextSibling,this,e):d.type===1?h=new d.ctor(r,d.name,d.strings,this,e):d.type===6&&(h=new J(r,this,e)),this._$AV.push(h),d=s[++l]}n!==d?.index&&(r=_.nextNode(),n++)}return _.currentNode=k,i}p(e){let t=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(e,s,t),t+=s.strings.length-2):s._$AI(e[t])),t++}},I=class a{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,s,i){this.type=2,this._$AH=g,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=A(this,e,t),R(e)?e===g||e==null||e===""?(this._$AH!==g&&this._$AR(),this._$AH=g):e!==this._$AH&&e!==S&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):De(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==g&&R(this._$AH)?this._$AA.nextSibling.data=e:this.T(k.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:s}=e,i=typeof s=="number"?this._$AC(e):(s.el===void 0&&(s.el=O.createElement(Ce(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(t);else{let r=new K(i,this),n=r.u(this.options);r.p(t),this.T(n),this._$AH=r}}_$AC(e){let t=ke.get(e.strings);return t===void 0&&ke.set(e.strings,t=new O(e)),t}k(e){Q(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,s,i=0;for(let r of e)i===t.length?t.push(s=new a(this.O(M()),this.O(M()),this,this.options)):s=t[i],s._$AI(r),i++;i<t.length&&(this._$AR(s&&s._$AB.nextSibling,i),t.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let s=be(e).nextSibling;be(e).remove(),e=s}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},E=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,s,i,r){this.type=1,this._$AH=g,this._$AN=void 0,this.element=e,this.name=t,this._$AM=i,this.options=r,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=g}_$AI(e,t=this,s,i){let r=this.strings,n=!1;if(r===void 0)e=A(this,e,t,0),n=!R(e)||e!==this._$AH&&e!==S,n&&(this._$AH=e);else{let l=e,d,h;for(e=r[0],d=0;d<r.length-1;d++)h=A(this,l[s+d],t,d),h===S&&(h=this._$AH[d]),n||=!R(h)||h!==this._$AH[d],h===g?e=g:e!==g&&(e+=(h??"")+r[d+1]),this._$AH[d]=h}n&&!i&&this.j(e)}j(e){e===g?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},G=class extends E{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===g?void 0:e}},q=class extends E{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==g)}},W=class extends E{constructor(e,t,s,i,r){super(e,t,s,i,r),this.type=5}_$AI(e,t=this){if((e=A(this,e,t,0)??g)===S)return;let s=this._$AH,i=e===g&&s!==g||e.capture!==s.capture||e.once!==s.once||e.passive!==s.passive,r=e!==g&&(s===g||i);i&&this.element.removeEventListener(this.name,this,s),r&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},J=class{constructor(e,t,s){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(e){A(this,e)}};var Ve=Y.litHtmlPolyfillSupport;Ve?.(O,I),(Y.litHtmlVersions??=[]).push("3.3.2");var Te=(a,e,t)=>{let s=t?.renderBefore??e,i=s._$litPart$;if(i===void 0){let r=t?.renderBefore??null;s._$litPart$=i=new I(e.insertBefore(M(),r),r,void 0,t??{})}return i._$AI(a),i};var Z=globalThis,m=class extends f{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Te(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return S}};m._$litElement$=!0,m.finalized=!0,Z.litElementHydrateSupport?.({LitElement:m});var Be=Z.litElementPolyfillSupport;Be?.({LitElement:m});(Z.litElementVersions??=[]).push("4.2.2");var ee=class extends m{static properties={value:{type:Number},label:{type:String},size:{type:String},animated:{type:Boolean},_displayValue:{type:Number,state:!0}};static styles=b`
    :host {
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
    }

    .score-ring {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    svg {
      transform: rotate(-90deg);
    }

    .ring-bg {
      fill: none;
      stroke: var(--sx-bg-tertiary, #202024);
      stroke-width: 4;
    }

    .ring-fill {
      fill: none;
      stroke-width: 4;
      stroke-linecap: round;
      transition: stroke-dashoffset 1s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .ring-fill.high {
      stroke: var(--sx-score-high, #22c55e);
    }
    .ring-fill.mid {
      stroke: var(--sx-score-mid, #eab308);
    }
    .ring-fill.low {
      stroke: var(--sx-score-low, #ef4444);
    }

    .score-value {
      position: absolute;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }

    .score-number {
      font-weight: 700;
      line-height: 1;
      color: var(--sx-text-primary, #ededf0);
    }

    .score-max {
      font-size: 10px;
      color: var(--sx-text-tertiary, #8a8a96);
      font-weight: 500;
    }

    .score-label {
      font-size: 11px;
      font-weight: 500;
      color: var(--sx-text-secondary, #b4b4bc);
      text-align: center;
    }
  `;constructor(){super(),this.value=0,this.label="",this.size="md",this.animated=!0,this._displayValue=0}updated(e){e.has("value")&&(this.animated?this._animateValue():this._displayValue=this.value)}_animateValue(){let e=this._displayValue||0,t=this.value||0,s=700,i=performance.now(),r=n=>{let l=Math.min((n-i)/s,1);this._displayValue=Math.round(e+(t-e)*(1-Math.pow(1-l,3))),l<1&&requestAnimationFrame(r)};requestAnimationFrame(r)}_getColorClass(){return this.value>=71?"high":this.value>=41?"mid":"low"}_getDims(){switch(this.size){case"sm":return{s:56,r:22,f:14};case"lg":return{s:110,r:46,f:28};default:return{s:80,r:34,f:20}}}render(){let e=this._getDims(),t=2*Math.PI*e.r,s=t-t*(this.value||0)/100;return o`
      <div class="score-ring" style="width:${e.s}px;height:${e.s}px;">
        <svg width="${e.s}" height="${e.s}" viewBox="0 0 ${e.s} ${e.s}">
          <circle class="ring-bg" cx="${e.s/2}" cy="${e.s/2}" r="${e.r}" />
          <circle
            class="ring-fill ${this._getColorClass()}"
            cx="${e.s/2}"
            cy="${e.s/2}"
            r="${e.r}"
            stroke-dasharray="${t}"
            stroke-dashoffset="${s}"
          />
        </svg>
        <div class="score-value">
          <span class="score-number" style="font-size:${e.f}px"
            >${this._displayValue}</span
          >
          <span class="score-max">/100</span>
        </div>
      </div>
      ${this.label?o`<span class="score-label">${this.label}</span>`:""}
    `}};customElements.define("enigmaux-score",ee);var te=class extends m{static properties={isAnalyzing:{type:Boolean},progress:{type:Object},pageInfo:{type:Object},viewportSettings:{type:Object},logEntries:{type:Array}};static styles=b`
    .modules-list {
      display: flex;
      flex-direction: column;
      gap: 1px;
      background: var(--sx-border, rgba(255, 255, 255, 0.06));
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 8px;
      overflow: hidden;
    }
    .module-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 12px;
      background: var(--sx-bg-card, #1c1c1f);
    }
    .module-text {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }
    .module-name {
      font-size: 12px;
      font-weight: 600;
      color: var(--sx-text-primary, #e8e8ea);
    }
    .module-desc {
      font-size: 10px;
      color: var(--sx-text-tertiary, #8a8a96);
    }
    .module-standard {
      flex-shrink: 0;
      font-size: 9px;
      font-weight: 600;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      padding: 3px 7px;
      border-radius: 10px;
      color: var(--sx-accent, #3b82f6);
      background: var(--sx-accent-dim, rgba(59, 130, 246, 0.1));
      border: 1px solid var(--sx-accent, #3b82f6);
    }
    .modules-note {
      margin: 8px 0 16px;
      font-size: 10px;
      line-height: 1.5;
      color: var(--sx-text-tertiary, #8a8a96);
    }

    :host {
      display: block;
      padding: 16px;
    }

    /* ─── Page Info ──────────────────────────── */
    .page-info {
      background: var(--sx-bg-card, #1c1c1f);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 10px;
      padding: 12px 14px;
      margin-bottom: 20px;
    }

    .page-title {
      font-size: 13px;
      font-weight: 600;
      color: var(--sx-text-primary, #ededf0);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      margin-bottom: 3px;
    }

    .page-url {
      font-size: 11px;
      color: var(--sx-text-tertiary, #8a8a96);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* ─── Section Headers ────────────────────── */
    .section-header {
      font-size: 11px;
      font-weight: 600;
      color: var(--sx-text-tertiary, #8a8a96);
      text-transform: uppercase;
      letter-spacing: 0.8px;
      margin-bottom: 10px;
    }

    .settings-card {
      background: var(--sx-bg-card, #1c1c1f);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 10px;
      padding: 14px;
    }

    .field-input,
    .field-select {
      width: 100%;
      box-sizing: border-box;
      padding: 8px 10px;
      background: var(--sx-bg-input, #141416);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 6px;
      color: var(--sx-text-primary, #ededf0);
      font: inherit;
    }

    .kebab-btn {
      background: none;
      border: none;
      color: var(--sx-text-tertiary, #8a8a96);
      cursor: pointer;
      font-size: 16px;
      padding: 2px 6px;
      border-radius: 4px;
      transition: all 0.15s;
      line-height: 1;
      letter-spacing: 1px;
    }

    .kebab-btn:hover {
      background: var(--sx-bg-card-hover, rgba(255, 255, 255, 0.05));
      color: var(--sx-text-primary, #ededf0);
    }

    .dropdown-item {
      display: flex;
      align-items: center;
      gap: 6px;
      width: 100%;
      padding: 7px 10px;
      background: none;
      border: none;
      border-radius: 5px;
      color: var(--sx-text-secondary, #b4b4bc);
      font-size: 12px;
      font-family: inherit;
      cursor: pointer;
      transition: all 0.1s;
      text-align: left;
    }

    .dropdown-item:hover {
      background: var(--sx-bg-card-hover, rgba(255, 255, 255, 0.05));
      color: var(--sx-text-primary, #ededf0);
    }

    .dropdown-item.danger:hover {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
    }

    .pf-field {
      margin-bottom: 8px;
    }
    .pf-field:last-child {
      margin-bottom: 0;
    }

    .pf-label {
      display: block;
      font-size: 11px;
      font-weight: 500;
      color: var(--sx-text-secondary, #b4b4bc);
      margin-bottom: 3px;
    }

    .pf-hint {
      display: block;
      font-size: 10px;
      font-weight: 400;
      color: var(--sx-text-tertiary, #8a8a96);
      margin-bottom: 4px;
    }

    .pf-input {
      width: 100%;
      padding: 6px 8px;
      background: var(--sx-bg-main, #121214);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 6px;
      color: var(--sx-text-primary, #ededf0);
      font-size: 12px;
      font-family: inherit;
      box-sizing: border-box;
    }

    .pf-input:focus {
      outline: none;
      border-color: var(--sx-accent, #3b82f6);
    }

    .pf-row {
      display: flex;
      gap: 8px;
    }

    .pf-row > * {
      flex: 1;
    }

    .pf-checks {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 3px;
    }

    .pf-check-label {
      display: flex;
      align-items: center;
      gap: 3px;
      font-size: 11px;
      color: var(--sx-text-secondary, #b4b4bc);
      cursor: pointer;
    }

    .pf-actions {
      display: flex;
      gap: 6px;
      margin-top: 10px;
    }

    .pf-save {
      flex: 1;
      padding: 7px;
      background: var(--sx-accent, #3b82f6);
      color: white;
      border: none;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      font-family: inherit;
    }

    .pf-cancel {
      padding: 7px 12px;
      background: none;
      color: var(--sx-text-tertiary, #8a8a96);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 6px;
      font-size: 12px;
      cursor: pointer;
      font-family: inherit;
    }

    /* ─── Analyze Button ─────────────────────── */
    .analyze-btn {
      width: 100%;
      padding: 12px;
      border: none;
      border-radius: 8px;
      background: var(--sx-accent, #3b82f6);
      color: white;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: all 150ms ease;
      font-family: inherit;
    }

    .analyze-btn:hover:not(:disabled) {
      background: var(--sx-accent-hover, #60a5fa);
    }

    .analyze-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .analyze-btn.analyzing {
      background: var(--sx-bg-tertiary, #202024);
      color: var(--sx-text-secondary, #b4b4bc);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
    }

    /* ─── Flow Analysis Button ──────────────── */
    .flow-btn {
      width: 100%;
      margin-top: 10px;
      padding: 10px 14px;
      background: var(--sx-bg-tertiary, #202024);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 8px;
      color: var(--sx-text-secondary, #b4b4bc);
      font-family: inherit;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      transition: all 150ms ease;
    }

    .flow-btn:hover {
      border-color: var(--sx-accent, #3b82f6);
      background: rgba(59, 130, 246, 0.06);
      color: var(--sx-text-primary, #ededf0);
    }

    .flow-desc {
      font-size: 10px;
      font-weight: 400;
      color: var(--sx-text-tertiary, #8a8a96);
    }

    /* ─── Progress Display ───────────────────── */
    .progress-container {
      margin-top: 16px;
    }

    .progress-bar-wrapper {
      width: 100%;
      height: 3px;
      background: var(--sx-bg-tertiary, #202024);
      border-radius: 2px;
      overflow: hidden;
      margin-bottom: 10px;
    }

    .progress-bar-fill {
      height: 100%;
      background: var(--sx-accent, #3b82f6);
      border-radius: 2px;
      transition: width 400ms ease;
    }

    .cancel-btn {
      width: 100%;
      margin-top: 10px;
      padding: 7px;
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 6px;
      background: transparent;
      color: var(--sx-text-tertiary, #8a8a96);
      font-size: 11px;
      cursor: pointer;
      transition: all 150ms ease;
      font-family: inherit;
    }

    .cancel-btn:hover {
      color: var(--sx-error, #ef4444);
      border-color: rgba(239, 68, 68, 0.3);
    }

    /* ─── Offline Notice ─────────────────────── */

    /* ─── Version Banner ───────────────────── */

    .page-warning {
      font-size: 12px;
      color: var(--sx-text-tertiary, #8a8a96);
      text-align: center;
      padding: 8px;
      font-style: italic;
    }

    /* ─── Terminal Log ─────────────────────── */
    .terminal {
      margin-top: 12px;
      background: #0a0a0c;
      border: 1px solid rgba(255, 255, 255, 0.06);
      border-radius: 8px;
      overflow: hidden;
    }

    .terminal-header {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 10px;
      background: rgba(255, 255, 255, 0.03);
      border-bottom: 1px solid rgba(255, 255, 255, 0.04);
    }

    .terminal-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }

    .terminal-dot.red {
      background: #ff5f57;
    }
    .terminal-dot.yellow {
      background: #febc2e;
    }
    .terminal-dot.green {
      background: #28c840;
    }

    .terminal-title {
      flex: 1;
      text-align: center;
      font-size: 10px;
      color: var(--sx-text-tertiary, #8a8a96);
      font-family: "SF Mono", Monaco, monospace;
    }

    .terminal-body {
      padding: 8px 10px;
      max-height: 140px;
      overflow-y: auto;
      font-family: "SF Mono", Monaco, "Fira Code", monospace;
      font-size: 10px;
      line-height: 1.7;
    }

    .terminal-body::-webkit-scrollbar {
      width: 3px;
    }
    .terminal-body::-webkit-scrollbar-track {
      background: transparent;
    }
    .terminal-body::-webkit-scrollbar-thumb {
      background: #1a1a1e;
      border-radius: 3px;
    }

    .log-line {
      display: flex;
      gap: 6px;
      white-space: nowrap;
    }

    .log-time {
      color: #555;
      flex-shrink: 0;
    }

    .log-prefix {
      color: var(--sx-accent, #3b82f6);
      flex-shrink: 0;
    }

    .log-msg {
      color: #8b8b8b;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .log-msg.success {
      color: var(--sx-success, #22c55e);
    }
    .log-msg.active {
      color: var(--sx-text-primary, #ededf0);
    }
  `;constructor(){super(),this.isAnalyzing=!1,this.progress=null,this.pageInfo=null,this.viewportSettings={viewportMode:"desktop",viewportWidth:1280,viewportHeight:800},this.logEntries=[],this._fetchPageInfo(),this._loadSettings(),chrome.tabs?.onActivated?.addListener(()=>this._fetchPageInfo()),chrome.tabs?.onUpdated?.addListener((e,t)=>{t.status==="complete"&&this._fetchPageInfo()})}get _modules(){return[{name:"Accessibility",desc:"Contrast, labels, focus, landmarks, headings",standard:"WCAG 2.2 AA"},{name:"Token Conformance",desc:"Colour, type, spacing and radius against the library",standard:"Design System"},{name:"Rule Book",desc:"20 layout, state and interaction rules",standard:"Custom Rule Book"}]}async _loadSettings(){try{let e=await chrome.storage.local.get({viewportSettings:{viewportMode:"desktop",viewportWidth:1280,viewportHeight:800}});this.viewportSettings=e.viewportSettings,this.requestUpdate()}catch{}}updated(e){if(e.has("progress")&&this.progress&&this._addLogEntry(this.progress),e.has("isAnalyzing")){if(this.isAnalyzing)this.logEntries=[{time:this._logTime(),msg:"Starting analysis...",done:!1}];else if(this.logEntries.length>0){let s={...this.logEntries[this.logEntries.length-1],done:!0};this.logEntries=[...this.logEntries.slice(0,-1),s,{time:this._logTime(),msg:"Done.",done:!0}]}}let t=this.shadowRoot?.getElementById("terminal-log");t&&(t.scrollTop=t.scrollHeight)}_addLogEntry(e){let t=e.message||"";if(!t)return;let s=this.logEntries[this.logEntries.length-1];s&&s.msg===t||(this.logEntries=[...this.logEntries,{time:this._logTime(),msg:t,done:!1}])}_logTime(){let e=new Date;return`${String(e.getHours()).padStart(2,"0")}:${String(e.getMinutes()).padStart(2,"0")}:${String(e.getSeconds()).padStart(2,"0")}`}get _isAnalyzablePage(){let e=this.pageInfo?.url||"";return!e.startsWith("http://")&&!e.startsWith("https://")?!1:!["chromewebstore.google.com","chrome.google.com/webstore","microsoftedge.microsoft.com/addons","addons.mozilla.org"].some(s=>e.includes(s))}async _fetchPageInfo(){if(!this.isAnalyzing)try{let[e]=await chrome.tabs.query({active:!0,currentWindow:!0});e&&(this.pageInfo={title:e.title||"Untitled",url:e.url||""})}catch{this.pageInfo={title:"Unable to detect page",url:""}}}_setViewportMode(e){this.viewportSettings={...this.viewportSettings,viewportMode:e},chrome.storage.local.set({viewportSettings:this.viewportSettings})}_setViewportDimension(e,t){this.viewportSettings={...this.viewportSettings,[e]:t},chrome.storage.local.set({viewportSettings:this.viewportSettings})}async _startAnalysis(){if(!this.isAnalyzing){this.dispatchEvent(new CustomEvent("analysis-start"));try{await chrome.runtime.sendMessage({type:"START_ANALYSIS",payload:{viewportSettings:this.viewportSettings}})}catch(e){console.error("[enigmaux] Failed to start analysis:",e),this.dispatchEvent(new CustomEvent("analysis-end"))}}}async _cancelAnalysis(){try{await chrome.runtime.sendMessage({type:"CANCEL_ANALYSIS"})}catch{}this.dispatchEvent(new CustomEvent("analysis-end"))}render(){let e=this._isAnalyzablePage;return o`
      ${this.pageInfo?o`
            <div class="page-info">
              <div class="page-title">${this.pageInfo.title}</div>
              <div class="page-url">${this.pageInfo.url}</div>
              ${!this._isAnalyzablePage&&this.pageInfo.url?o`
                    <div class="page-warning">
                      Navigate to a website to analyze.
                    </div>
                  `:""}
            </div>
          `:""}
      <div class="section-header">Modules</div>
      <div class="modules-list">
        ${this._modules.map(t=>o`
            <div class="module-row">
              <div class="module-text">
                <span class="module-name">${t.name}</span>
                <span class="module-desc">${t.desc}</span>
              </div>
              <span class="module-standard">${t.standard}</span>
            </div>
          `)}
      </div>
      <div class="modules-note">
        All three modules are measured directly in the page — no AI model, no
        sampling. Every finding carries the value measured and the value
        required.
      </div>

      <div class="section-header">Analysis Viewport</div>
      <div class="settings-card" style="margin-bottom: 16px;">
        <select
          class="field-select"
          .value="${this.viewportSettings.viewportMode}"
          @change="${t=>this._setViewportMode(t.target.value)}"
        >
          <option value="desktop">Desktop — 1440 × 900</option>
          <option value="mobile">Mobile — 390 × 844</option>
          <option value="custom">Custom resolution</option>
        </select>
        ${this.viewportSettings.viewportMode==="custom"?o`
              <div style="display:flex; gap:8px; margin-top:8px;">
                <input
                  class="field-input"
                  type="number"
                  min="320"
                  max="3840"
                  .value="${this.viewportSettings.viewportWidth}"
                  @change="${t=>this._setViewportDimension("viewportWidth",t.target.value)}"
                  aria-label="Viewport width"
                  placeholder="Width"
                />
                <input
                  class="field-input"
                  type="number"
                  min="480"
                  max="2160"
                  .value="${this.viewportSettings.viewportHeight}"
                  @change="${t=>this._setViewportDimension("viewportHeight",t.target.value)}"
                  aria-label="Viewport height"
                  placeholder="Height"
                />
              </div>
            `:""}
        <div
          style="font-size: 10px; color: var(--sx-text-tertiary, #8a8a96); margin-top: 6px;"
        >
          DOM, responsive breakpoints, and screenshots use this emulated
          viewport.
        </div>
      </div>

      ${this.isAnalyzing?o`
            <button class="analyze-btn analyzing" disabled>Analyzing...</button>
          `:o`
            <button
              class="analyze-btn"
              ?disabled="${!e}"
              @click="${this._startAnalysis}"
            >
              Analyze Page
            </button>
          `}
      ${this.isAnalyzing&&this.progress?o`
            <div class="progress-container">
              <div class="progress-bar-wrapper">
                <div
                  class="progress-bar-fill"
                  style="width: ${this.progress.percent||0}%"
                ></div>
              </div>

              <div class="terminal">
                <div class="terminal-header">
                  <span class="terminal-title">enigmaux — analysis</span>
                </div>
                <div class="terminal-body" id="terminal-log">
                  ${this.logEntries.map((t,s)=>o`
                      <div class="log-line">
                        <span class="log-time">${t.time}</span>
                        <span class="log-prefix">▶</span>
                        <span
                          class="log-msg ${s===this.logEntries.length-1?"active":""} ${t.done?"success":""}"
                          >${t.msg}</span
                        >
                      </div>
                    `)}
                </div>
              </div>

              <button class="cancel-btn" @click="${this._cancelAnalysis}">
                Cancel
              </button>
            </div>
          `:""}

      <div class="section-header" style="margin-top: 20px;">Beta Features</div>
      <button class="flow-btn" @click="${this._openFlowBuilder}">
        <span style="display:flex;align-items:center;gap:6px;">
          <span>Flow Analysis</span>
        </span>
        <span class="flow-desc">Multi-page canvas builder</span>
      </button>
    `}_openFlowBuilder(){let e=this.pageInfo?.url||"",t=this.pageInfo?.title||"",s=chrome.runtime.getURL("flow/index.html");e&&(e.startsWith("http://")||e.startsWith("https://"))&&(s+=`?url=${encodeURIComponent(e)}&title=${encodeURIComponent(t)}`),chrome.tabs.create({url:s})}};customElements.define("enigmaux-scanner",te);var se=class extends m{static properties={report:{type:Object},history:{type:Array},showHistory:{type:Boolean},activeProfile:{type:String},expandedHeuristic:{type:String},copied:{type:Boolean},activeFilter:{type:String},copiedFix:{type:String},heatmapActive:{type:Boolean}};static styles=b`
    :host {
      display: block;
      padding: 16px;
    }

    /* ─── Empty State ────────────────────────── */
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 48px 24px;
      text-align: center;
    }

    .empty-title {
      font-size: 14px;
      font-weight: 600;
      color: var(--sx-text-secondary, #b4b4bc);
      margin-bottom: 4px;
    }

    .empty-desc {
      font-size: 12px;
      color: var(--sx-text-tertiary, #8a8a96);
    }

    /* ─── Overall Score ──────────────────────── */
    .overall-section {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 16px 0;
      margin-bottom: 16px;
    }

    .report-meta {
      font-size: 11px;
      color: var(--sx-text-tertiary, #8a8a96);
      margin-top: 10px;
      text-align: center;
      line-height: 1.6;
    }

    /* ─── Profile Tabs ───────────────────────── */
    .profile-tabs {
      display: flex;
      gap: 4px;
      margin-bottom: 16px;
      overflow-x: auto;
    }

    .profile-tab {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 7px 12px;
      border-radius: 6px;
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      background: var(--sx-bg-card, #1c1c1f);
      color: var(--sx-text-secondary, #b4b4bc);
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      transition: all 150ms ease;
      white-space: nowrap;
      font-family: inherit;
    }

    .profile-tab:hover {
      border-color: var(--sx-border-hover, rgba(255, 255, 255, 0.1));
    }

    .profile-tab.active {
      border-color: var(--sx-accent, #3b82f6);
      color: var(--sx-text-primary, #ededf0);
      background: var(--sx-accent-dim, rgba(59, 130, 246, 0.08));
    }

    .profile-tab-score {
      font-weight: 700;
      font-size: 11px;
    }

    /* ─── Section Header ─────────────────────── */
    .section-header {
      font-size: 11px;
      font-weight: 600;
      color: var(--sx-text-tertiary, #8a8a96);
      text-transform: uppercase;
      letter-spacing: 0.8px;
      margin-bottom: 10px;
      margin-top: 8px;
    }

    /* ─── Heuristic Cards ────────────────────── */
    .heuristic-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-bottom: 20px;
    }

    .heuristic-card {
      background: var(--sx-bg-card, #1c1c1f);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 8px;
      overflow: hidden;
      transition: border-color 150ms ease;
    }

    .heuristic-card:hover {
      border-color: var(--sx-border-hover, rgba(255, 255, 255, 0.1));
    }

    .heuristic-header {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      cursor: pointer;
      user-select: none;
    }

    .heuristic-score-badge {
      min-width: 36px;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 700;
      text-align: center;
    }

    .heuristic-score-badge.high {
      background: var(--sx-success-dim, rgba(34, 197, 94, 0.1));
      color: var(--sx-success, #22c55e);
    }

    .heuristic-score-badge.mid {
      background: var(--sx-warning-dim, rgba(234, 179, 8, 0.1));
      color: var(--sx-warning, #eab308);
    }

    .heuristic-score-badge.low {
      background: var(--sx-error-dim, rgba(239, 68, 68, 0.1));
      color: var(--sx-error, #ef4444);
    }

    .heuristic-name {
      flex: 1;
      font-size: 12px;
      font-weight: 500;
      color: var(--sx-text-primary, #ededf0);
    }

    .heuristic-chevron {
      font-size: 10px;
      color: var(--sx-text-tertiary, #8a8a96);
      transition: transform 150ms ease;
    }

    .heuristic-chevron.open {
      transform: rotate(90deg);
    }

    .heuristic-detail {
      padding: 0 12px 12px;
      border-top: 1px solid var(--sx-border, rgba(255, 255, 255, 0.04));
    }

    .heuristic-summary {
      font-size: 12px;
      color: var(--sx-text-secondary, #b4b4bc);
      line-height: 1.5;
      padding-top: 10px;
      margin-bottom: 10px;
    }

    /* ─── Issues ──────────────────────────────── */
    .issue-item {
      display: flex;
      gap: 8px;
      padding: 8px 4px;
      border-bottom: 1px solid var(--sx-border, rgba(255, 255, 255, 0.04));
      border-radius: 4px;
      cursor: pointer;
      transition: background 150ms ease;
    }

    .issue-item:hover {
      background: rgba(59, 130, 246, 0.06);
    }

    .issue-item:last-child {
      border-bottom: none;
    }

    /* ─── Heatmap Toggle ────────────────────────── */
    .heatmap-toggle {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin: 0 0 14px;
    }

    .heatmap-label {
      font-size: 11px;
      color: var(--sx-text-tertiary, #8a8a96);
      font-weight: 500;
    }

    .heatmap-switch {
      position: relative;
      width: 36px;
      height: 20px;
      background: var(--sx-border, rgba(255, 255, 255, 0.08));
      border-radius: 10px;
      cursor: pointer;
      transition: background 200ms ease;
      border: none;
      padding: 0;
    }

    .heatmap-switch::after {
      content: "";
      position: absolute;
      top: 2px;
      left: 2px;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: var(--sx-text-tertiary, #8a8a96);
      transition:
        transform 200ms ease,
        background 200ms ease;
    }

    .heatmap-switch.active {
      background: rgba(239, 68, 68, 0.25);
    }

    .heatmap-switch.active::after {
      transform: translateX(16px);
      background: #ef4444;
    }

    .severity-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      flex-shrink: 0;
      margin-top: 6px;
    }

    .severity-dot.critical {
      background: var(--sx-error, #ef4444);
    }
    .severity-dot.moderate {
      background: var(--sx-warning, #eab308);
    }
    .severity-dot.minor {
      background: var(--sx-success, #22c55e);
    }

    .issue-content {
      flex: 1;
    }

    .issue-desc {
      font-size: 12px;
      color: var(--sx-text-primary, #ededf0);
      line-height: 1.4;
    }

    .issue-recommendation {
      font-size: 11px;
      color: var(--sx-accent, #3b82f6);
      margin-top: 3px;
      line-height: 1.4;
    }

    .audience-label {
      display: inline-block;
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.4px;
      text-transform: uppercase;
      color: var(--sx-text-tertiary, #8a8a96);
      margin: 8px 0 3px;
    }

    .design-guidance {
      font-size: 12px;
      line-height: 1.45;
      color: var(--sx-text-primary, #ededf0);
    }

    .location-chip {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      margin-top: 6px;
      padding: 3px 7px;
      border-radius: 4px;
      background: var(--sx-accent-dim, rgba(59, 130, 246, 0.1));
      color: var(--sx-accent, #3b82f6);
      font-size: 10px;
      cursor: pointer;
    }

    .issue-element {
      font-size: 10px;
      color: var(--sx-text-tertiary, #8a8a96);
      margin-top: 2px;
      font-family: "SF Mono", Monaco, monospace;
    }

    /* ─── Code Fix Block ──────────────────────── */
    .code-fix-block {
      margin-top: 6px;
      border-radius: 6px;
      overflow: hidden;
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
    }

    .code-fix-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 4px 8px;
      background: rgba(59, 130, 246, 0.08);
      font-size: 10px;
      color: var(--sx-accent, #3b82f6);
    }

    .code-fix-copy {
      padding: 2px 6px;
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.08));
      border-radius: 3px;
      background: transparent;
      color: var(--sx-text-tertiary, #8a8a96);
      font-size: 9px;
      cursor: pointer;
      font-family: inherit;
      transition: all 150ms ease;
    }

    .code-fix-copy:hover {
      color: var(--sx-accent, #3b82f6);
      border-color: var(--sx-accent, #3b82f6);
    }

    .code-fix-copy.copied {
      color: var(--sx-success, #22c55e);
      border-color: rgba(34, 197, 94, 0.3);
    }

    .code-fix-pre {
      padding: 8px;
      background: rgba(0, 0, 0, 0.3);
      font-family: "SF Mono", Monaco, "Cascadia Code", monospace;
      font-size: 11px;
      line-height: 1.5;
      color: var(--sx-text-secondary, #b4b4bc);
      white-space: pre-wrap;
      word-break: break-all;
      margin: 0;
    }

    .code-fix-label {
      font-size: 9px;
      color: var(--sx-text-tertiary, #8a8a96);
      padding: 2px 8px 0;
      background: rgba(0, 0, 0, 0.3);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .code-fix-label:first-of-type {
      padding-top: 4px;
    }

    /* ─── Priority Badge ──────────────────────── */
    .priority-badge {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      padding: 1px 5px;
      border-radius: 3px;
      font-size: 9px;
      font-weight: 600;
      margin-left: 4px;
      letter-spacing: 0.3px;
    }

    .priority-badge.quick-win {
      background: rgba(234, 179, 8, 0.12);
      color: #eab308;
    }

    .priority-badge.high {
      background: var(--sx-error-dim, rgba(239, 68, 68, 0.1));
      color: var(--sx-error, #ef4444);
    }

    .effort-tag {
      display: inline-flex;
      align-items: center;
      padding: 1px 4px;
      border-radius: 3px;
      font-size: 9px;
      margin-left: 3px;
    }

    .effort-tag.easy {
      background: var(--sx-success-dim, rgba(34, 197, 94, 0.1));
      color: var(--sx-success, #22c55e);
    }

    .effort-tag.hard {
      background: var(--sx-error-dim, rgba(239, 68, 68, 0.1));
      color: var(--sx-text-tertiary, #8a8a96);
    }

    /* ─── Filter Bar ─────────────────────────── */
    .filter-bar {
      display: flex;
      gap: 4px;
      margin-bottom: 12px;
      overflow-x: auto;
    }

    .filter-btn {
      padding: 4px 10px;
      border-radius: 12px;
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      background: transparent;
      color: var(--sx-text-tertiary, #8a8a96);
      font-size: 10px;
      font-weight: 500;
      cursor: pointer;
      transition: all 150ms ease;
      font-family: inherit;
      white-space: nowrap;
    }

    .filter-btn:hover {
      border-color: var(--sx-border-hover, rgba(255, 255, 255, 0.1));
      color: var(--sx-text-secondary, #b4b4bc);
    }

    .filter-btn.active {
      background: var(--sx-accent-dim, rgba(59, 130, 246, 0.08));
      border-color: var(--sx-accent, #3b82f6);
      color: var(--sx-accent, #3b82f6);
    }

    .filter-count {
      font-weight: 700;
    }

    /* ─── Positives ──────────────────────────── */
    .positive-item {
      display: flex;
      align-items: flex-start;
      gap: 6px;
      padding: 3px 0;
      font-size: 12px;
      color: var(--sx-success, #22c55e);
    }

    .positive-dot {
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background: var(--sx-success, #22c55e);
      flex-shrink: 0;
      margin-top: 6px;
    }

    /* ─── Accessibility Audit ────────────────── */
    .a11y-section {
      margin-bottom: 20px;
    }

    .a11y-card {
      background: var(--sx-bg-card, #1c1c1f);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 8px;
      overflow: hidden;
    }

    .a11y-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 12px;
    }

    .a11y-title {
      font-size: 12px;
      font-weight: 500;
      color: var(--sx-text-secondary, #b4b4bc);
    }

    .a11y-score-badge {
      font-size: 11px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 4px;
    }

    .a11y-check {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 7px 12px;
      border-top: 1px solid var(--sx-border, rgba(255, 255, 255, 0.04));
      font-size: 12px;
    }

    .check-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .check-dot.pass {
      background: var(--sx-success, #22c55e);
    }
    .check-dot.warning {
      background: var(--sx-warning, #eab308);
    }
    .check-dot.fail {
      background: var(--sx-error, #ef4444);
    }

    .a11y-name {
      flex: 1;
      color: var(--sx-text-secondary, #b4b4bc);
    }

    .a11y-message {
      font-size: 10px;
      color: var(--sx-text-tertiary, #8a8a96);
      max-width: 45%;
      text-align: right;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* ─── Export Button ───────────────────────── */
    .export-bar {
      position: sticky;
      bottom: 0;
      padding: 12px 0;
      background: linear-gradient(
        transparent,
        var(--sx-bg-primary, #111113) 25%
      );
    }

    .export-btn {
      width: 100%;
      padding: 9px;
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 6px;
      background: var(--sx-bg-card, #1c1c1f);
      color: var(--sx-text-secondary, #b4b4bc);
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      transition: all 150ms ease;
      font-family: inherit;
    }

    .export-btn:hover {
      border-color: var(--sx-border-hover, rgba(255, 255, 255, 0.1));
      color: var(--sx-text-primary, #ededf0);
    }

    .export-btn.copied {
      color: var(--sx-success, #22c55e);
      border-color: rgba(34, 197, 94, 0.2);
    }

    .export-actions {
      display: flex;
      gap: 6px;
    }

    .export-btn.html {
      border-color: rgba(16, 185, 129, 0.3);
      color: #10b981;
    }

    .export-btn.html:hover {
      background: rgba(16, 185, 129, 0.08);
    }

    .export-btn.json {
      border-color: rgba(245, 158, 11, 0.3);
      color: #f59e0b;
    }

    .export-btn.json:hover {
      background: rgba(245, 158, 11, 0.08);
    }

    .export-btn.pdf {
      border-color: rgba(59, 130, 246, 0.2);
      color: var(--sx-accent, #3b82f6);
    }

    .export-btn.pdf:hover {
      background: rgba(59, 130, 246, 0.06);
    }

    /* ─── History List ────────────────────────── */
    .history-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .history-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      background: var(--sx-bg-card, #1c1c1f);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 8px;
      cursor: pointer;
      transition: all 150ms ease;
    }

    .history-item:hover {
      border-color: var(--sx-border-hover, rgba(255, 255, 255, 0.1));
    }

    .history-score {
      min-width: 36px;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 700;
      text-align: center;
    }

    .history-score.high {
      background: var(--sx-success-dim);
      color: var(--sx-success);
    }
    .history-score.mid {
      background: var(--sx-warning-dim);
      color: var(--sx-warning);
    }
    .history-score.low {
      background: var(--sx-error-dim);
      color: var(--sx-error);
    }

    .history-details {
      flex: 1;
      min-width: 0;
    }

    .history-title {
      font-size: 12px;
      font-weight: 500;
      color: var(--sx-text-primary, #ededf0);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .history-meta {
      font-size: 10px;
      color: var(--sx-text-tertiary, #8a8a96);
      margin-top: 1px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .history-delete {
      width: 24px;
      height: 24px;
      border-radius: 4px;
      border: none;
      background: transparent;
      color: var(--sx-text-tertiary, #8a8a96);
      font-size: 12px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 150ms ease;
      flex-shrink: 0;
    }

    .history-delete:hover {
      color: var(--sx-error, #ef4444);
      background: var(--sx-error-dim, rgba(239, 68, 68, 0.1));
    }

    .history-empty {
      text-align: center;
      padding: 32px 16px;
      color: var(--sx-text-tertiary, #8a8a96);
      font-size: 12px;
    }

    /* ─── V2 Three Module Scores & Findings ─── */
    .v2-modules {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-bottom: 20px;
    }
    .v2-module-card {
      background: var(--sx-bg-card, #1c1c1f);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.08));
      border-radius: 10px;
      padding: 14px 16px;
    }
    .v2-module-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 6px;
    }
    .v2-module-title {
      font-size: 11px;
      font-family: monospace;
      color: var(--sx-text-tertiary, #8a8a96);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .v2-module-score {
      font-size: 28px;
      font-weight: 700;
      line-height: 1.1;
      margin: 4px 0 6px;
    }
    .v2-module-desc {
      font-size: 12px;
      color: var(--sx-text-secondary, #b4b4bc);
      line-height: 1.4;
    }
    .v2-module-src {
      font-size: 10px;
      font-family: monospace;
      color: var(--sx-text-tertiary, #8a8a96);
      margin-top: 6px;
    }

    .v2-findings {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-bottom: 24px;
    }
    .v2-finding-card {
      background: var(--sx-bg-card, #1c1c1f);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.08));
      border-radius: 10px;
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .v2-finding-top {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .v2-sev {
      font-size: 10px;
      font-family: monospace;
      font-weight: 600;
      padding: 2px 6px;
      border-radius: 4px;
      text-transform: uppercase;
    }
    .v2-sev.critical { background: rgba(239, 68, 68, 0.2); color: #ef4444; }
    .v2-sev.serious { background: rgba(249, 115, 22, 0.2); color: #f97316; }
    .v2-sev.moderate { background: rgba(234, 179, 8, 0.2); color: #eab308; }
    .v2-sev.not_assessed { background: rgba(59, 130, 246, 0.2); color: #60a5fa; }
    .v2-tag {
      font-size: 10px;
      font-family: monospace;
      background: rgba(255, 255, 255, 0.06);
      color: var(--sx-text-secondary, #b4b4bc);
      padding: 2px 6px;
      border-radius: 4px;
    }
    .v2-prov {
      font-size: 10px;
      font-family: monospace;
      color: var(--sx-text-tertiary, #8a8a96);
      margin-left: auto;
    }
    .v2-finding-title {
      font-size: 14px;
      font-weight: 600;
      color: var(--sx-text-primary, #ededf0);
    }
    .v2-finding-plain {
      font-size: 12.5px;
      color: var(--sx-text-secondary, #b4b4bc);
      line-height: 1.45;
    }
    .v2-gauge {
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 6px;
      background: rgba(0, 0, 0, 0.2);
      font-size: 11.5px;
      overflow: hidden;
      margin-top: 4px;
    }
    .v2-gauge-row {
      display: grid;
      grid-template-columns: 80px 1fr auto;
      gap: 8px;
      padding: 6px 10px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.04);
      align-items: center;
    }
    .v2-gauge-row:last-child { border-bottom: none; }
    .v2-gauge-lab { font-family: monospace; font-size: 9.5px; color: var(--sx-text-tertiary, #8a8a96); }
    .v2-gauge-val { font-family: monospace; font-weight: 500; font-size: 11px; }
    .v2-gauge-val.fail { color: #ef4444; }
    .v2-gauge-val.fix { color: #22c55e; }
    .v2-todo {
      background: rgba(59, 130, 246, 0.08);
      border-left: 3px solid #3b82f6;
      padding: 8px 10px;
      border-radius: 4px;
      font-size: 12px;
      color: var(--sx-text-primary, #ededf0);
      margin-top: 4px;
    }
    .v2-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 6px;
      flex-wrap: wrap;
    }
    .v2-btn-jump, .v2-btn-copy {
      font-size: 11px;
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.12));
      background: transparent;
      color: #60a5fa;
      cursor: pointer;
      font-family: inherit;
      transition: background 120ms ease;
    }
    .v2-btn-jump:hover, .v2-btn-copy:hover {
      background: rgba(96, 165, 250, 0.1);
    }
  `;constructor(){super(),this.report=null,this.history=[],this.showHistory=!1,this.activeProfile="",this.expandedHeuristic="",this.copied=!1,this.activeFilter="all",this.copiedFix="",this.heatmapActive=!1}updated(e){if(e.has("report")&&this.report){let t=Object.keys(this.report.profileResults||{});t.length>0&&!this.activeProfile&&(this.activeProfile=t[0])}}_toggleHeuristic(e){this.expandedHeuristic=this.expandedHeuristic===e?"":e}_highlightIssue(e){let t=e.selector||e.element;t&&chrome.runtime.sendMessage({type:"HIGHLIGHT_ELEMENT",payload:{selector:t,description:e.title||e.description,severity:e.severity}}).catch(()=>{})}_copyFindingMarkdown(e,t){let s=[`### [${(e.severity||"MODERATE").toUpperCase()}] ${e.title||"Finding"}`,"",`- **Criterion:** ${e.criterion||"Design / Accessibility"}`];e.selector&&s.push(`- **Selector:** \`${e.selector}\``),s.push(`- **Measured:** ${e.gauge?.measuredVal||e.measured||"Issue detected"}`),s.push(`- **Required:** ${e.gauge?.requiredVal||e.required||"Expected standard"}`),s.push(`- **After Fix:** ${e.gauge?.afterFixVal||e.afterFix||"Pass"}`),e.whatDesignerDoes&&s.push(`- **What the designer does:** ${e.whatDesignerDoes}`);let i=s.join(`
`);navigator.clipboard&&navigator.clipboard.writeText(i).then(()=>{this.copiedFix=`f${t}`,this.requestUpdate(),setTimeout(()=>{this.copiedFix="",this.requestUpdate()},1500)})}_clearHighlight(){chrome.runtime.sendMessage({type:"CLEAR_HIGHLIGHT",payload:{}}).catch(()=>{})}_showIssue(e){this._highlightIssue(e)}_toggleHeatmap(){if(this.heatmapActive=!this.heatmapActive,this.heatmapActive){let e=[];Object.values(this.report?.profileResults||{}).forEach(t=>{(t.evaluations||[]).forEach(s=>{(s.issues||[]).forEach(i=>{i.element&&e.push({element:i.element,severity:i.severity,description:i.description})})})}),chrome.runtime.sendMessage({type:"SHOW_HEATMAP",payload:{issues:e}}).catch(()=>{})}else chrome.runtime.sendMessage({type:"CLEAR_HEATMAP",payload:{}}).catch(()=>{})}disconnectedCallback(){super.disconnectedCallback(),chrome.runtime.sendMessage({type:"CLEAR_OVERLAYS",payload:{}}).catch(()=>{})}_getScoreClass(e){return e>=71?"high":e>=41?"mid":"low"}_downloadHTML(){if(!this.report)return;let e=this.report.html||this.report.interactive;if(!e)return;let s=`enigma-report-${this._shortenUrl(this.report.url).replace(/[/.:]/g,"-").replace(/-+/g,"-")}.html`,i=new Blob([e],{type:"text/html;charset=utf-8"}),r=URL.createObjectURL(i),n=document.createElement("a");n.href=r,n.download=s,n.click(),URL.revokeObjectURL(r)}_downloadJSON(){if(!this.report)return;let e=this.report.json?typeof this.report.json=="string"?this.report.json:JSON.stringify(this.report.json,null,2):JSON.stringify(this.report,null,2),s=`enigma-report-${this._shortenUrl(this.report.url).replace(/[/.:]/g,"-").replace(/-+/g,"-")}.json`,i=new Blob([e],{type:"application/json;charset=utf-8"}),r=URL.createObjectURL(i),n=document.createElement("a");n.href=r,n.download=s,n.click(),URL.revokeObjectURL(r)}_downloadMarkdown(){if(!this.report?.markdown)return;let t=`design-change-${this._shortenUrl(this.report.url).replace(/[/.:]/g,"-").replace(/-+/g,"-")}.md`,s=new Blob([this.report.markdown],{type:"text/markdown;charset=utf-8"}),i=URL.createObjectURL(s),r=document.createElement("a");r.href=i,r.download=t,r.click(),URL.revokeObjectURL(i),this.copied=!0,setTimeout(()=>{this.copied=!1},2e3)}async _downloadPDF(){if(this.report)try{let{generatePDF:e}=await import("./chunks/pdf-export-35XEKUPL.js"),t=e(this.report),i=`enigmaux-report-${this._shortenUrl(this.report.url).replace(/[/.:]/g,"-").replace(/-+/g,"-")}.pdf`,r=URL.createObjectURL(t),n=document.createElement("a");n.href=r,n.download=i,n.click(),URL.revokeObjectURL(r)}catch(e){console.error("[enigmaux] PDF generation failed:",e)}}_renderV2Report(e){let t=e.accessibilityResults||{},s=e.tokenResults||null,i=e.ruleBookResults||null,r=e.accessibilityScore??t.score??0,n=r<50?"#ef4444":r<75?"#f97316":"#22c55e",l=e.tokenScore??s?.score,d=l==null?"#8a8a96":l<50?"#ef4444":l<75?"#eab308":"#22c55e",h=i?.passCount??0,u=i?.applicableCount??20,x=!!i?.hasCriticalFailure?"#ef4444":i?.failCount>0?"#f97316":"#22c55e",v=e.issues||[];return o`
      <div class="v2-modules">
        <div class="v2-module-card">
          <div class="v2-module-header">
            <span class="v2-module-title">ACCESSIBILITY — WCAG 2.2 AA</span>
            ${t.capped?o`<span class="v2-sev critical">Capped at 49</span>`:""}
          </div>
          <div class="v2-module-score" style="color: ${n}">
            ${r}<small style="font-size: 14px; color: var(--sx-text-tertiary, #8a8a96); font-weight: 500;">/100</small>
          </div>
          <div class="v2-module-desc">
            ${t.passCount??0} pass, ${t.warnCount??0} warn, ${t.failCount??0} fail.
            ${t.capped?"Score capped at 49 due to critical focus indicator failure.":""}
          </div>
          <div class="v2-module-src">axe-core rules · deterministic</div>
        </div>

        ${s?o`
          <div class="v2-module-card">
            <div class="v2-module-header">
              <span class="v2-module-title">TOKEN CONFORMANCE</span>
            </div>
            <div class="v2-module-score" style="color: ${d}">
              ${l}<small style="font-size: 14px; color: var(--sx-text-tertiary, #8a8a96); font-weight: 500;">%</small>
            </div>
            <div class="v2-module-desc">
              Values matching Sample Design System token set.
            </div>
            <div class="v2-module-src">computed styles vs token set · deterministic</div>
          </div>
        `:""}

        ${i?o`
          <div class="v2-module-card">
            <div class="v2-module-header">
              <span class="v2-module-title">CUSTOM RULE BOOK</span>
            </div>
            <div class="v2-module-score" style="color: ${x}">
              ${h}<small style="font-size: 14px; color: var(--sx-text-tertiary, #8a8a96); font-weight: 500;">/${u}</small>
            </div>
            <div class="v2-module-desc">
              ${u} applicable rules of 20. ${h} pass, ${i.failCount??0} fail, ${i.naCount??0} n/a.
            </div>
            <div class="v2-module-src">Custom Rule Book · deterministic</div>
          </div>
        `:""}
      </div>

      <div class="section-header">Findings (${v.length})</div>
      <div class="v2-findings">
        ${v.map((p,ne)=>{let le=p.severity||"moderate",ze=p.provenance||p.source||"axe-core",$=p.gauge||{},de=$.measuredVal||p.measured||"Issue detected",ce=$.requiredVal||p.required||"Expected standard",pe=$.afterFixVal||p.afterFix||"Pass",Pe=this.copiedFix===`f${ne+1}`;return o`
            <div class="v2-finding-card">
              <div class="v2-finding-top">
                <span class="v2-sev ${le}">${le.replace("_"," ")}</span>
                <span class="v2-tag">${p.criterion||"Rule"}</span>
                <span class="v2-prov">${ze}</span>
              </div>
              <div class="v2-finding-title">${p.title}</div>
              <div class="v2-finding-plain">${p.plain||p.description}</div>

              ${p.isScopeGap?o`
                <div class="v2-gauge">
                  <div class="v2-gauge-row">
                    <span class="v2-gauge-lab">SCOPE</span>
                    <span>${$.scopeText||"Audited pages"}</span>
                    <span class="v2-gauge-val fail">${$.scopeVal||"1 of 4"}</span>
                  </div>
                  <div class="v2-gauge-row">
                    <span class="v2-gauge-lab">NEEDED</span>
                    <span>${$.neededText||"All journey pages"}</span>
                    <span class="v2-gauge-val fix">${$.neededVal||"4 of 4"}</span>
                  </div>
                </div>
              `:o`
                <div class="v2-gauge">
                  <div class="v2-gauge-row">
                    <span class="v2-gauge-lab">MEASURED</span>
                    <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${p.measured||de}</span>
                    <span class="v2-gauge-val fail">${de}</span>
                  </div>
                  <div class="v2-gauge-row">
                    <span class="v2-gauge-lab">REQUIRED</span>
                    <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${p.required||ce}</span>
                    <span class="v2-gauge-val">${ce}</span>
                  </div>
                  <div class="v2-gauge-row">
                    <span class="v2-gauge-lab">AFTER FIX</span>
                    <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${p.afterFix||pe}</span>
                    <span class="v2-gauge-val fix">${pe}</span>
                  </div>
                </div>
              `}

              ${p.whatDesignerDoes?o`
                <div class="v2-todo">
                  <strong style="display: block; font-size: 10px; font-family: monospace; color: #60a5fa; margin-bottom: 2px;">WHAT THE DESIGNER DOES</strong>
                  ${p.whatDesignerDoes}
                </div>
              `:""}

              <div class="v2-actions">
                ${p.selector?o`
                  <button class="v2-btn-jump" @click="${()=>this._highlightIssue(p)}">
                    Highlight on page
                  </button>
                `:""}
                <button class="v2-btn-copy" @click="${()=>this._copyFindingMarkdown(p,ne+1)}">
                  ${Pe?"Copied \u2713":"Copy Markdown"}
                </button>
              </div>
            </div>
          `})}
      </div>

      <div class="export-bar">
        <div class="export-actions">
          <button
            class="export-btn html"
            @click="${this._downloadHTML}"
            title="Download self-contained offline HTML report"
          >
            ↓ HTML Deliverable
          </button>
          <button
            class="export-btn json"
            @click="${this._downloadJSON}"
            title="Download v2.0 JSON schema export"
          >
            ↓ JSON (v2.0)
          </button>
          <button
            class="export-btn ${this.copied?"copied":""}"
            @click="${this._downloadMarkdown}"
            title="Download Markdown summary"
          >
            ${this.copied?"Downloaded \u2713":"\u2193 Markdown"}
          </button>
        </div>
      </div>
    `}render(){if(this.showHistory)return this._renderHistory();if(!this.report)return o`
        <div class="empty-state">
          <div class="empty-title">No report yet</div>
          <div class="empty-desc">Go to Scan tab to analyze a page.</div>
        </div>
      `;let e=this.report;if(!!(e.modules||e.accessibilityResults||e.tokenResults||e.ruleBookResults))return this._renderV2Report(e);let s=e.profileResults?.[this.activeProfile];return o`
      <div class="overall-section">
        <enigmaux-score
          value="${e.overallScore||0}"
          label="Overall UX Score"
          size="lg"
        ></enigmaux-score>
        <div class="report-meta">
          ${this._shortenUrl(e.url)}${e.model?o`<br />${e.model} · `:""}${e.mode==="deep"?"Deep":"Quick"}
          ${e.timestamp?o` · ${new Date(e.timestamp).toLocaleString()}`:""}
          ${e.costSummary?o`<br /><span
                  style="color: ${e.costSummary.isLocal?"var(--sx-success, #22c55e)":"var(--sx-warning, #eab308)"}"
                  >${e.costSummary.formatted}</span
                >`:""}
        </div>
      </div>

      <div class="heatmap-toggle">
        <span class="heatmap-label">Heatmap</span>
        <button
          class="heatmap-switch ${this.heatmapActive?"active":""}"
          @click="${this._toggleHeatmap}"
          title="${this.heatmapActive?"Heatmap is ON \u2014 click to hide":"Show issue heatmap on page"}"
        ></button>
      </div>

      <div class="profile-tabs">
        ${Object.entries(e.profileResults||{}).map(([i,r])=>o`
            <button
              class="profile-tab ${this.activeProfile===i?"active":""}"
              @click="${()=>this.activeProfile=i}"
              title="${r.profile.custom?`${r.profile.ageRange||""} \xB7 ${r.profile.techLevel||""} tech${r.profile.goal?` \xB7 ${r.profile.goal}`:""}`:r.profile.description?.en||""}"
            >
              <span
                >${r.profile.name?.en||i}${r.profile.custom?o`<span
                      style="font-size: 8px; background: rgba(0,126,255,0.1); color: #007eff; padding: 0 4px; border-radius: 4px; margin-left: 4px; vertical-align: middle;"
                      >C</span
                    >`:""}</span
              >
              <span class="profile-tab-score">${r.score}</span>
            </button>
          `)}
      </div>

      ${s?o`
            ${this._renderFilterBar(s)}
            <div class="section-header">Evaluations</div>
            <div class="heuristic-list">
              ${(s.evaluations||[]).map(i=>{let r=this._filterIssues(i.issues||[]);if(this.activeFilter!=="all"&&r.length===0)return"";let n=this.activeFilter!=="all"||this.expandedHeuristic===i.heuristicId;return o`
                  <div class="heuristic-card">
                    <div
                      class="heuristic-header"
                      @click="${()=>this._toggleHeuristic(i.heuristicId)}"
                    >
                      <span
                        class="heuristic-score-badge ${this._getScoreClass(i.score)}"
                        >${i.score}</span
                      >
                      <span class="heuristic-name"
                        >${i.heuristicName?.en||i.heuristicId}</span
                      >
                      <span
                        class="heuristic-chevron ${n?"open":""}"
                        >▶</span
                      >
                    </div>
                    ${n?o`
                          <div class="heuristic-detail">
                            <div class="heuristic-summary">${i.summary}</div>
                            ${i.error?o`
                                  <div
                                    class="error-hint"
                                    style="margin: 8px 0;"
                                  >
                                    <span class="error-hint-dot"></span>
                                    <div>
                                      <strong>AI evaluation failed:</strong>
                                      ${i.error}
                                    </div>
                                  </div>
                                `:""}
                            ${r.map(l=>o`
                                <div
                                  class="issue-item"
                                  @mouseenter="${()=>this._highlightIssue(l)}"
                                  @mouseleave="${()=>this._clearHighlight()}"
                                >
                                  <span
                                    class="severity-dot ${l.severity}"
                                  ></span>
                                  <div class="issue-content">
                                    <div class="issue-desc">
                                      ${l.userSummary||l.description}
                                      ${l.isQuickWin?o`<span
                                            class="priority-badge quick-win"
                                            >⚡ Quick Win</span
                                          >`:l.priority==="high"?o`<span
                                              class="priority-badge high"
                                              >HIGH</span
                                            >`:""}
                                      ${l.fixEffort==="easy"?o`<span class="effort-tag easy"
                                            >Easy fix</span
                                          >`:l.fixEffort==="hard"?o`<span class="effort-tag hard"
                                              >Hard</span
                                            >`:""}
                                    </div>
                                    ${l.element?o`
                                          <button
                                            class="location-chip"
                                            @click="${d=>{d.stopPropagation(),this._showIssue(l)}}"
                                          >
                                            Show me where
                                          </button>
                                        `:""}
                                    ${l.whyItMatters?o`
                                          <div class="audience-label">
                                            Why it matters
                                          </div>
                                          <div class="design-guidance">
                                            ${l.whyItMatters}
                                          </div>
                                        `:""}
                                    ${l.designRecommendation||l.recommendation?o`
                                          <div class="audience-label">
                                            Design recommendation
                                          </div>
                                          <div class="design-guidance">
                                            ${l.designRecommendation||l.recommendation}
                                          </div>
                                        `:""}
                                    ${l.element?o`
                                          <details style="margin-top: 7px;">
                                            <summary
                                              style="font-size: 10px; color: var(--sx-text-tertiary, #8a8a96); cursor: pointer;"
                                            >
                                              Implementation details
                                            </summary>
                                            <div class="issue-element">
                                              ${l.element}
                                            </div>
                                          </details>
                                        `:""}
                                    ${l.codeFix?o`
                                          <div class="code-fix-block">
                                            <div class="code-fix-header">
                                              <span
                                                >Implementation handoff ·
                                                ${l.codeFix.language.toUpperCase()}
                                                fix</span
                                              >
                                              <button
                                                class="code-fix-copy ${this.copiedFix===l.element?"copied":""}"
                                                @click="${d=>{d.stopPropagation(),this._copyFix(l)}}"
                                              >
                                                ${this.copiedFix===l.element?"Copied \u2713":"Copy"}
                                              </button>
                                            </div>
                                            ${l.codeFix.before?o`
                                                  <div class="code-fix-label">
                                                    Before
                                                  </div>
                                                  <pre class="code-fix-pre">
${l.codeFix.before}</pre
                                                  >
                                                `:""}
                                            <div class="code-fix-label">
                                              After
                                            </div>
                                            <pre class="code-fix-pre">
${l.codeFix.after}</pre
                                            >
                                          </div>
                                        `:""}
                                  </div>
                                </div>
                              `)}
                            ${(i.positives||[]).map(l=>o`
                                <div class="positive-item">
                                  <span class="positive-dot"></span>
                                  <span>${l}</span>
                                </div>
                              `)}
                          </div>
                        `:""}
                  </div>
                `})}
            </div>
          `:""}
      ${e.accessibilityResults?o`
            <div class="section-header">Accessibility Audit</div>
            <div class="a11y-section">
              <div class="a11y-card">
                <div class="a11y-header">
                  <span class="a11y-title"
                    >${e.accessibilityResults.passCount} pass ·
                    ${e.accessibilityResults.warnCount} warn ·
                    ${e.accessibilityResults.failCount} fail</span
                  >
                  <span
                    class="a11y-score-badge ${this._getScoreClass(e.accessibilityResults.score)}"
                    >${e.accessibilityResults.score}</span
                  >
                </div>
                ${(e.accessibilityResults.checks||[]).map(i=>o`
                    <div class="a11y-check">
                      <span class="check-dot ${i.status}"></span>
                      <span class="a11y-name">${i.name}</span>
                      <span class="a11y-message" title="${i.message}"
                        >${i.message}</span
                      >
                    </div>
                  `)}
              </div>
            </div>

            ${e.accessibilityResults.wcagViolations?.length>0?o`
                  <div class="section-header">
                    WCAG Violations
                    <span
                      style="font-weight: 400; font-size: 10px; text-transform: none; letter-spacing: 0; color: var(--sx-text-tertiary, #8a8a96);"
                      >(axe-core)</span
                    >
                  </div>
                  <div class="a11y-section">
                    ${e.accessibilityResults.wcagViolations.map(i=>o`
                        <div class="a11y-card" style="margin-bottom: 6px;">
                          <div
                            style="display: flex; align-items: center; gap: 6px; margin-bottom: 4px;"
                          >
                            <span
                              style="
                    font-size: 9px; font-weight: 600; padding: 1px 6px; border-radius: 4px;
                    background: ${i.impact==="critical"?"rgba(239,68,68,0.15)":i.impact==="serious"?"rgba(234,179,8,0.15)":i.impact==="moderate"?"rgba(59,130,246,0.15)":"rgba(138,138,150,0.15)"};
                    color: ${i.impact==="critical"?"#ef4444":i.impact==="serious"?"#eab308":i.impact==="moderate"?"#3b82f6":"#8a8a96"};
                  "
                              >${i.impact}</span
                            >
                            ${i.tags?.length?o`<span
                                  style="font-size: 9px; color: var(--sx-text-tertiary, #8a8a96);"
                                  >${i.tags.join(", ")}</span
                                >`:""}
                          </div>
                          <div
                            style="font-size: 12px; font-weight: 500; color: var(--sx-text-primary, #ededf0); margin-bottom: 3px;"
                          >
                            ${i.help}
                          </div>
                          <div
                            style="font-size: 11px; color: var(--sx-text-tertiary, #8a8a96); margin-bottom: 4px;"
                          >
                            ${i.description}
                          </div>
                          ${i.nodes?.length?o`
                                <div
                                  style="font-size: 10px; color: var(--sx-text-tertiary, #8a8a96); margin-bottom: 3px;"
                                >
                                  Affected elements (${i.nodes.length}):
                                </div>
                                ${i.nodes.slice(0,3).map(r=>o`
                                      <div
                                        style="font-size: 10px; font-family: monospace; background: var(--sx-bg-main, #121214); padding: 4px 6px; border-radius: 4px; margin-bottom: 2px; color: var(--sx-text-secondary, #b4b4bc); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;"
                                      >
                                        ${r.target||r.html}
                                      </div>
                                    `)}
                              `:""}
                          ${i.helpUrl?o`<a
                                href="${i.helpUrl}"
                                target="_blank"
                                rel="noopener"
                                style="font-size: 10px; color: var(--sx-accent, #3b82f6); text-decoration: none;"
                                >Learn more →</a
                              >`:""}
                        </div>
                      `)}
                  </div>
                `:""}
            ${e.accessibilityResults.wcagPasses?o`
                  <div
                    style="font-size: 11px; color: var(--sx-text-tertiary, #8a8a96); padding: 4px 0; margin-bottom: 12px;"
                  >
                    ✓ ${e.accessibilityResults.wcagPasses} WCAG rules passed
                  </div>
                `:""}
          `:""}

      <div class="export-bar">
        <div class="export-actions">
          <button
            class="export-btn html"
            @click="${this._downloadHTML}"
            title="Download self-contained offline HTML report"
          >
            ↓ HTML Deliverable
          </button>
          <button
            class="export-btn ${this.copied?"copied":""}"
            @click="${this._downloadMarkdown}"
            title="Download Markdown summary"
          >
            ${this.copied?"Downloaded \u2713":"\u2193 Markdown"}
          </button>
          <button
            class="export-btn json"
            @click="${this._downloadJSON}"
            title="Download v2.0 JSON schema export"
          >
            ↓ JSON
          </button>
          <button class="export-btn pdf" @click="${this._downloadPDF}">
            ↓ PDF
          </button>
        </div>
      </div>
    `}_renderHistory(){return!this.history||this.history.length===0?o`
        <div class="history-empty">
          No past reports yet. Analyze a page to start building history.
        </div>
      `:o`
      <div class="section-header" style="padding: 0 0 2px;">
        Past reports (${this.history.length})
      </div>
      <div class="history-list">
        ${this.history.map(e=>o`
            <div
              class="history-item"
              @click="${()=>this._loadFromHistory(e.id)}"
            >
              <span class="history-score ${this._getScoreClass(e.score)}"
                >${e.score}</span
              >
              <div class="history-details">
                <div class="history-title">
                  ${e.title||e.url||"Untitled"}
                </div>
                <div class="history-meta">
                  ${this._formatDate(e.timestamp)}${e.modules?.length?o` · ${e.modules.join(" \xB7 ")}`:""}
                </div>
              </div>
              <button
                class="history-delete"
                @click="${t=>{t.stopPropagation(),this._deleteFromHistory(e.id)}}"
                title="Delete"
              >
                ×
              </button>
            </div>
          `)}
      </div>
    `}_loadFromHistory(e){this.dispatchEvent(new CustomEvent("load-report",{detail:{id:e},bubbles:!0,composed:!0}))}_deleteFromHistory(e){this.dispatchEvent(new CustomEvent("delete-report",{detail:{id:e},bubbles:!0,composed:!0}))}_shortenUrl(e){if(!e)return"";try{let t=new URL(e);return t.hostname+(t.pathname!=="/"?t.pathname.substring(0,30)+(t.pathname.length>30?"...":""):"")}catch{return e.substring(0,40)+(e.length>40?"...":"")}}_formatDate(e){if(!e)return"";try{let t=new Date(e),i=new Date-t;return i<6e4?"Just now":i<36e5?`${Math.floor(i/6e4)}m ago`:i<864e5?`${Math.floor(i/36e5)}h ago`:t.toLocaleDateString()}catch{return""}}_copyFix(e){if(!e.codeFix)return;let t=e.codeFix.after;navigator.clipboard.writeText(t).then(()=>{this.copiedFix=e.element,setTimeout(()=>{this.copiedFix=""},2e3)})}_filterIssues(e){return this.activeFilter==="all"?e:e.filter(t=>{switch(this.activeFilter){case"quick-wins":return t.isQuickWin||t.priority==="high"&&t.fixEffort==="easy";case"critical":return t.severity==="critical";case"easy-fixes":return t.fixEffort==="easy";default:return!0}})}_getFilterCounts(e){let t=(e.evaluations||[]).flatMap(s=>s.issues||[]);return{all:t.length,quickWins:t.filter(s=>s.isQuickWin||s.priority==="high"&&s.fixEffort==="easy").length,critical:t.filter(s=>s.severity==="critical").length,easyFixes:t.filter(s=>s.fixEffort==="easy").length}}_renderFilterBar(e){let t=this._getFilterCounts(e);if(t.all===0)return"";let s=[{id:"all",label:"All",count:t.all},{id:"quick-wins",label:"\u26A1 Quick Wins",count:t.quickWins},{id:"critical",label:"\u{1F534} Critical",count:t.critical},{id:"easy-fixes",label:"Easy Fixes",count:t.easyFixes}];return o`
      <div class="filter-bar">
        ${s.map(i=>o`
            <button
              class="filter-btn ${this.activeFilter===i.id?"active":""}"
              @click="${()=>this.activeFilter=i.id}"
            >
              ${i.label} <span class="filter-count">${i.count}</span>
            </button>
          `)}
      </div>
    `}};customElements.define("enigmaux-report",se);function C(a){return String(a||"").replace(/\/+$/,"").replace(/\/v1(?:\/chat\/completions)?$/,"")}var ie={ollama:{id:"ollama",name:"Ollama (Local)",icon:"\u{1F5A5}\uFE0F",authType:"none",defaultEndpoint:"http://localhost:11434",models:[],modelsFetchable:!0,buildRequest(a,e,t={}){let s={model:e,prompt:a,system:t.systemPrompt||"",stream:!1,format:t.format||"json",options:{temperature:t.temperature??0,seed:t.seed??42,num_ctx:t.num_ctx||32768,num_predict:t.maxTokens||2048}};return t.images?.length&&(s.images=t.images.map(i=>i.replace(/^data:image\/\w+;base64,/,""))),{url:`${t.endpoint||this.defaultEndpoint}/api/generate`,method:"POST",headers:{"Content-Type":"application/json"},body:s}},parseResponse(a){try{return{success:!0,result:JSON.parse(a.response),meta:{model:a.model,totalDuration:a.total_duration,inputTokens:a.prompt_eval_count||0,outputTokens:a.eval_count||0}}}catch{return{success:!0,result:{raw:a.response},meta:{model:a.model,inputTokens:a.prompt_eval_count||0,outputTokens:a.eval_count||0}}}},async fetchModels(a){try{let e=await fetch(`${a||this.defaultEndpoint}/api/tags`);return e.ok?((await e.json()).models||[]).map(s=>({id:s.name,name:s.name,size:s.size})):[]}catch{return[]}},async ping(a){let e=a||this.defaultEndpoint;try{let t=await fetch(`${e}/api/tags`,{signal:AbortSignal.timeout(5e3)});if(t.ok){try{if((await fetch(`${e}/api/generate`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:""}),signal:AbortSignal.timeout(3e3)})).status===403)return{status:"cors-blocked"}}catch{return{status:"cors-blocked"}}let s=null;try{let i=await fetch(`${e}/api/version`,{signal:AbortSignal.timeout(3e3)});i.ok&&(s=(await i.json()).version||null)}catch{}return{status:"connected",version:s}}return{status:"error",code:t.status}}catch{try{return await fetch(e,{mode:"no-cors",signal:AbortSignal.timeout(3e3)}),{status:"cors-blocked"}}catch{return{status:"offline"}}}}},openai:{id:"openai",name:"OpenAI",icon:"\u{1F7E2}",authType:"bearer",defaultEndpoint:"https://api.openai.com",models:[{id:"gpt-5.4",name:"GPT-5.4"},{id:"gpt-5.4-mini",name:"GPT-5.4 Mini"},{id:"gpt-5.4-nano",name:"GPT-5.4 Nano"},{id:"gpt-5.1",name:"GPT-5.1"}],modelsFetchable:!0,buildRequest(a,e,t={}){let s=[];return t.images?.length&&t.images.forEach(r=>{s.push({type:"image_url",image_url:{url:r,detail:"low"}})}),s.push({type:"text",text:a}),{url:`${C(t.endpoint||this.defaultEndpoint)}/v1/chat/completions`,method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${t.apiKey}`},body:{model:e,messages:[...t.systemPrompt?[{role:"system",content:t.systemPrompt}]:[],{role:"user",content:t.images?.length?s:a}],temperature:t.temperature??0,seed:t.seed??42,max_tokens:t.maxTokens||2048,response_format:t.format==="json"?{type:"json_object"}:void 0}}},parseResponse(a){let e=a.choices?.[0]?.message?.content||"";try{return{success:!0,result:JSON.parse(e),meta:{model:a.model,inputTokens:a.usage?.prompt_tokens||0,outputTokens:a.usage?.completion_tokens||0}}}catch{return{success:!0,result:{raw:e},meta:{model:a.model,inputTokens:a.usage?.prompt_tokens||0,outputTokens:a.usage?.completion_tokens||0}}}},async fetchModels(a,e){try{let t=C(a||this.defaultEndpoint),s=await fetch(`${t}/v1/models`,{headers:{Authorization:`Bearer ${e}`}});return s.ok?((await s.json()).data||[]).filter(r=>r.id.startsWith("gpt-5")||r.id.startsWith("gpt-4")||r.id.startsWith("o")).map(r=>({id:r.id,name:r.id})).sort((r,n)=>r.name.localeCompare(n.name)):this.models}catch{return this.models}},async ping(a,e){try{let t=C(a||this.defaultEndpoint);return(await fetch(`${t}/v1/models`,{headers:{Authorization:`Bearer ${e}`},signal:AbortSignal.timeout(8e3)})).ok}catch{return!1}}},nvidia:{id:"nvidia",name:"NVIDIA NIM",icon:"\u{1F7E9}",authType:"bearer",defaultEndpoint:"https://integrate.api.nvidia.com",models:[{id:"meta/llama-3.2-90b-vision-instruct",name:"Llama 3.2 90B Vision Instruct"},{id:"meta/llama-3.1-405b-instruct",name:"Llama 3.1 405B Instruct"},{id:"mistralai/mistral-large-2-instruct",name:"Mistral Large 2 Instruct"}],modelsFetchable:!0,buildRequest(a,e,t={}){let s=C(t.endpoint||this.defaultEndpoint),i=[{type:"text",text:a}];return(t.images||[]).filter(Boolean).forEach(r=>{i.push({type:"image_url",image_url:{url:r,detail:"low"}})}),{url:`${s}/v1/chat/completions`,method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${t.apiKey||""}`},body:{model:e,messages:[...t.systemPrompt?[{role:"system",content:t.systemPrompt}]:[],{role:"user",content:i.length>1?i:a}],temperature:t.temperature??0,seed:t.seed??42,max_tokens:t.maxTokens||2048,...t.format==="json"?{response_format:{type:"json_object"}}:{}}}},parseResponse(a){let e=a.choices?.[0]?.message?.content||"",t={model:a.model,inputTokens:a.usage?.prompt_tokens||0,outputTokens:a.usage?.completion_tokens||0};try{return{success:!0,result:JSON.parse(e),meta:t}}catch{return{success:!0,result:{raw:e},meta:t}}},async fetchModels(a,e){try{let t=await fetch(`${C(a||this.defaultEndpoint)}/v1/models`,{headers:{Authorization:`Bearer ${e||""}`},signal:AbortSignal.timeout(8e3)});return t.ok?((await t.json()).data||[]).map(i=>({id:i.id,name:i.id,contextLength:i.max_model_len||i.context_length})).sort((i,r)=>i.name.localeCompare(r.name)):this.models}catch{return this.models}},async ping(a,e){try{return(await fetch(`${C(a||this.defaultEndpoint)}/v1/models`,{headers:{Authorization:`Bearer ${e||""}`},signal:AbortSignal.timeout(8e3)})).ok}catch{return!1}}},gemini:{id:"gemini",name:"Google Gemini",icon:"\u{1F535}",authType:"query_param",defaultEndpoint:"https://generativelanguage.googleapis.com",models:[{id:"gemini-2.5-flash",name:"Gemini 2.5 Flash"},{id:"gemini-2.5-pro",name:"Gemini 2.5 Pro"},{id:"gemini-2.5-flash-lite",name:"Gemini 2.5 Flash-Lite"},{id:"gemini-3-flash-preview",name:"Gemini 3 Flash (Preview)"},{id:"gemini-3.1-pro-preview",name:"Gemini 3.1 Pro (Preview)"},{id:"gemini-3.1-flash-lite-preview",name:"Gemini 3.1 Flash-Lite (Preview)"}],modelsFetchable:!0,buildRequest(a,e,t={}){let s=t.endpoint||this.defaultEndpoint,i=t.apiKey||"",r=[];return t.images?.length&&t.images.forEach(n=>{r.push({inlineData:{mimeType:"image/jpeg",data:n.replace(/^data:image\/\w+;base64,/,"")}})}),r.push({text:a}),{url:`${s}/v1beta/models/${e}:generateContent?key=${i}`,method:"POST",headers:{"Content-Type":"application/json"},body:{contents:[...t.systemPrompt?[{role:"model",parts:[{text:`System: ${t.systemPrompt}`}]}]:[],{role:"user",parts:r}],generationConfig:{temperature:t.temperature??.3,maxOutputTokens:t.maxTokens||4096,responseMimeType:t.format==="json"?"application/json":"text/plain",thinkingConfig:{thinkingBudget:0}}}}},parseResponse(a){let e=a.candidates?.[0]?.content?.parts?.[0]?.text||"",t=a.usageMetadata||{},s=(t.candidatesTokenCount||0)+(t.thoughtsTokenCount||0);try{return{success:!0,result:JSON.parse(e),meta:{model:a.modelVersion||"",inputTokens:t.promptTokenCount||0,outputTokens:s,thinkingTokens:t.thoughtsTokenCount||0}}}catch{return{success:!0,result:{raw:e},meta:{model:a.modelVersion||"",inputTokens:t.promptTokenCount||0,outputTokens:s,thinkingTokens:t.thoughtsTokenCount||0}}}},async fetchModels(a,e){try{let t=await fetch(`${a||this.defaultEndpoint}/v1beta/models?key=${e}`);return t.ok?((await t.json()).models||[]).filter(i=>i.name.includes("gemini")&&i.supportedGenerationMethods?.includes("generateContent")).map(i=>({id:i.name.replace("models/",""),name:i.displayName||i.name.replace("models/","")})):this.models}catch{return this.models}},async ping(a,e){try{return(await fetch(`${a||this.defaultEndpoint}/v1beta/models?key=${e}`,{signal:AbortSignal.timeout(8e3)})).ok}catch{return!1}}},claude:{id:"claude",name:"Anthropic Claude",icon:"\u{1F7E0}",authType:"x-api-key",defaultEndpoint:"https://api.anthropic.com",models:[{id:"claude-opus-4-7",name:"Claude Opus 4.7"},{id:"claude-sonnet-4-6",name:"Claude Sonnet 4.6"},{id:"claude-haiku-4-5",name:"Claude Haiku 4.5"},{id:"claude-opus-4-6",name:"Claude Opus 4.6"}],modelsFetchable:!0,buildRequest(a,e,t={}){let s=[];return t.images?.length&&t.images.forEach(i=>{s.push({type:"image",source:{type:"base64",media_type:"image/jpeg",data:i.replace(/^data:image\/\w+;base64,/,"")}})}),s.push({type:"text",text:a}),{url:`${t.endpoint||this.defaultEndpoint}/v1/messages`,method:"POST",headers:{"Content-Type":"application/json","x-api-key":t.apiKey||"","anthropic-version":"2024-01-01","anthropic-dangerous-direct-browser-access":"true"},body:{model:e,max_tokens:t.maxTokens||2048,...t.systemPrompt?{system:t.systemPrompt}:{},messages:[{role:"user",content:t.images?.length?s:a}]}}},parseResponse(a){let e=a.content?.[0]?.text||"";try{return{success:!0,result:JSON.parse(e),meta:{model:a.model||"",inputTokens:a.usage?.input_tokens||0,outputTokens:a.usage?.output_tokens||0}}}catch{return{success:!0,result:{raw:e},meta:{model:a.model||"",inputTokens:a.usage?.input_tokens||0,outputTokens:a.usage?.output_tokens||0}}}},async fetchModels(a,e){try{let t=await fetch(`${a||this.defaultEndpoint}/v1/models`,{headers:{"x-api-key":e||"","anthropic-version":"2024-01-01"},signal:AbortSignal.timeout(8e3)});return t.ok?((await t.json()).data||[]).filter(i=>i.id.startsWith("claude")).map(i=>({id:i.id,name:i.display_name||i.id})).sort((i,r)=>i.name.localeCompare(r.name)):this.models}catch{return this.models}},async ping(a,e){try{return(await fetch(`${a||this.defaultEndpoint}/v1/messages`,{method:"POST",headers:{"Content-Type":"application/json","x-api-key":e||"","anthropic-version":"2024-01-01","anthropic-dangerous-direct-browser-access":"true"},body:JSON.stringify({model:"claude-haiku-4-5",max_tokens:1,messages:[{role:"user",content:"Hi"}]}),signal:AbortSignal.timeout(1e4)})).ok}catch{return!1}}}};function U(a){return ie[a]||ie.ollama}function ae(){return Object.values(ie).map(a=>({id:a.id,name:a.name,icon:a.icon,authType:a.authType,models:a.models}))}var re=class extends m{static properties={ollamaStatus:{type:Object},endpoint:{type:String},model:{type:String},models:{type:Array},language:{type:String},connectionState:{type:String},showSetupGuide:{type:Boolean},errorType:{type:String},providerId:{type:String},apiKey:{type:String},enableVision:{type:Boolean},dualMode:{type:Boolean},textProvider:{type:String},visionProvider:{type:String},textModel:{type:String},visionModel:{type:String},textApiKey:{type:String},visionApiKey:{type:String},_saved:{type:Boolean,state:!0}};static styles=b`
    :host {
      display: block;
      padding: 16px;
    }

    .section {
      margin-bottom: 24px;
    }

    .section-header {
      font-size: 11px;
      font-weight: 600;
      color: var(--sx-text-tertiary, #8a8a96);
      text-transform: uppercase;
      letter-spacing: 0.8px;
      margin-bottom: 10px;
    }

    .settings-card {
      background: var(--sx-bg-card, #1c1c1f);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 10px;
      padding: 14px;
    }

    /* ─── Fields ─────────────────────────────── */
    .field {
      margin-bottom: 12px;
    }
    .field:last-child {
      margin-bottom: 0;
    }

    .field-label {
      display: block;
      font-size: 12px;
      font-weight: 500;
      color: var(--sx-text-secondary, #b4b4bc);
      margin-bottom: 5px;
    }

    .field-input {
      width: 100%;
      padding: 8px 10px;
      background: var(--sx-bg-input, #141416);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 6px;
      color: var(--sx-text-primary, #ededf0);
      font-size: 13px;
      font-family: inherit;
      outline: none;
      transition: border-color 150ms ease;
      box-sizing: border-box;
    }

    .field-input:focus {
      border-color: var(--sx-accent, #3b82f6);
    }

    .field-select {
      width: 100%;
      padding: 8px 10px;
      background: var(--sx-bg-input, #141416);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 6px;
      color: var(--sx-text-primary, #ededf0);
      font-size: 13px;
      font-family: inherit;
      outline: none;
      cursor: pointer;
      box-sizing: border-box;
      -webkit-appearance: none;
      appearance: none;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2363636e' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: right 10px center;
      padding-right: 28px;
    }

    .field-select:focus {
      border-color: var(--sx-accent, #3b82f6);
    }

    /* ─── Buttons ─────────────────────────────── */
    .test-btn {
      width: 100%;
      padding: 8px;
      border-radius: 6px;
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      background: var(--sx-bg-tertiary, #202024);
      color: var(--sx-text-secondary, #b4b4bc);
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      transition: all 150ms ease;
      font-family: inherit;
      margin-top: 10px;
    }

    .test-btn:hover {
      border-color: var(--sx-border-hover, rgba(255, 255, 255, 0.1));
    }
    .test-btn.testing {
      color: var(--sx-accent, #3b82f6);
    }
    .test-btn.connected {
      color: var(--sx-success, #22c55e);
      border-color: rgba(34, 197, 94, 0.2);
    }
    .test-btn.failed {
      color: var(--sx-error, #ef4444);
      border-color: rgba(239, 68, 68, 0.2);
    }

    .save-btn {
      width: 100%;
      padding: 10px;
      border: none;
      border-radius: 8px;
      background: var(--sx-accent, #3b82f6);
      color: white;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: all 150ms ease;
      font-family: inherit;
      margin-top: 14px;
    }

    .save-btn:hover {
      background: var(--sx-accent-hover, #60a5fa);
    }
    .save-btn.saved {
      background: var(--sx-success, #22c55e);
    }

    /* ─── Language ────────────────────────────── */
    .lang-options {
      display: flex;
      gap: 6px;
    }

    .lang-btn {
      flex: 1;
      padding: 8px;
      border-radius: 6px;
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      background: var(--sx-bg-card, #1c1c1f);
      color: var(--sx-text-secondary, #b4b4bc);
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      transition: all 150ms ease;
      text-align: center;
      font-family: inherit;
    }

    .lang-btn:hover {
      border-color: var(--sx-border-hover, rgba(255, 255, 255, 0.1));
    }
    .lang-btn.active {
      border-color: var(--sx-accent, #3b82f6);
      color: var(--sx-text-primary, #ededf0);
      background: var(--sx-accent-dim, rgba(59, 130, 246, 0.08));
    }

    /* ─── Setup Guide ────────────────────────── */
    .setup-guide {
      margin-bottom: 20px;
    }

    .setup-toggle {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 12px;
      background: var(--sx-bg-card, #1c1c1f);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 8px;
      color: var(--sx-text-secondary, #b4b4bc);
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      transition: all 150ms ease;
      font-family: inherit;
    }

    .setup-toggle:hover {
      border-color: var(--sx-border-hover, rgba(255, 255, 255, 0.1));
    }

    .setup-chevron {
      font-size: 10px;
      color: var(--sx-text-tertiary, #8a8a96);
      transition: transform 150ms ease;
    }

    .setup-chevron.open {
      transform: rotate(90deg);
    }

    .setup-content {
      margin-top: 8px;
      padding: 14px;
      background: var(--sx-bg-card, #1c1c1f);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 8px;
    }

    .setup-step {
      margin-bottom: 14px;
    }

    .setup-step:last-child {
      margin-bottom: 0;
    }

    .step-number {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background: var(--sx-accent-dim, rgba(59, 130, 246, 0.12));
      color: var(--sx-accent, #3b82f6);
      font-size: 10px;
      font-weight: 700;
      margin-right: 6px;
    }

    .step-title {
      font-size: 12px;
      font-weight: 500;
      color: var(--sx-text-primary, #ededf0);
      margin-bottom: 5px;
    }

    .step-desc {
      font-size: 11px;
      color: var(--sx-text-secondary, #b4b4bc);
      line-height: 1.5;
      margin-bottom: 6px;
    }

    .code-block {
      position: relative;
      background: var(--sx-bg-input, #141416);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 6px;
      padding: 8px 10px;
      padding-top: 28px;
    }

    .code-block code {
      display: block;
      font-family: "SF Mono", Monaco, "Fira Code", monospace;
      font-size: 11px;
      color: var(--sx-text-primary, #ededf0);
      line-height: 1.6;
      white-space: pre-wrap;
      word-break: break-all;
      text-align: left;
    }

    .copy-btn {
      position: absolute;
      top: 4px;
      right: 4px;
      padding: 3px 8px;
      border: none;
      border-radius: 4px;
      background: var(--sx-bg-tertiary, #202024);
      color: var(--sx-text-tertiary, #8a8a96);
      font-size: 10px;
      cursor: pointer;
      transition: all 150ms ease;
      font-family: inherit;
    }

    .copy-btn:hover {
      color: var(--sx-text-primary, #ededf0);
    }

    .copy-btn.copied {
      color: var(--sx-success, #22c55e);
    }

    .error-hint {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      padding: 10px 12px;
      background: var(--sx-warning-dim, rgba(234, 179, 8, 0.1));
      border: 1px solid rgba(234, 179, 8, 0.15);
      border-radius: 8px;
      font-size: 11px;
      color: var(--sx-text-secondary, #b4b4bc);
      line-height: 1.5;
      margin-top: 10px;
    }

    .error-hint-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--sx-warning, #eab308);
      flex-shrink: 0;
      margin-top: 5px;
    }

    .error-hint strong {
      color: var(--sx-warning, #eab308);
    }

    /* ─── API Key ─────────────────────────── */
    .field-input.api-key {
      font-family: "SF Mono", Monaco, monospace;
      font-size: 11px;
      letter-spacing: 0.5px;
    }

    .api-key-hint {
      font-size: 10px;
      color: var(--sx-text-tertiary, #8a8a96);
      margin-top: 4px;
      line-height: 1.4;
    }

    .api-key-hint a {
      color: var(--sx-accent, #3b82f6);
      text-decoration: none;
    }

    .provider-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 10px;
      padding: 2px 6px;
      border-radius: 3px;
      background: var(--sx-accent-dim, rgba(59, 130, 246, 0.08));
      color: var(--sx-accent, #3b82f6);
      margin-left: 6px;
    }

    /* ─── About ──────────────────────────────── */
    .about-card {
      text-align: center;
      padding: 20px 14px;
    }

    .about-name {
      font-size: 15px;
      font-weight: 700;
      color: var(--sx-text-primary, #ededf0);
      margin-bottom: 2px;
    }

    .about-version {
      font-size: 11px;
      color: var(--sx-text-tertiary, #8a8a96);
      margin-bottom: 10px;
    }

    .about-desc {
      font-size: 12px;
      color: var(--sx-text-secondary, #b4b4bc);
      line-height: 1.5;
      margin-bottom: 12px;
    }

    .about-links {
      display: flex;
      gap: 16px;
      justify-content: center;
    }

    .about-link {
      font-size: 12px;
      color: var(--sx-accent, #3b82f6);
      text-decoration: none;
      font-weight: 500;
    }

    .about-link:hover {
      text-decoration: underline;
    }

    .about-license {
      font-size: 10px;
      color: var(--sx-text-tertiary, #8a8a96);
      margin-top: 10px;
    }

    /* ─── Toggle Switch ──────────────────────── */
    .toggle-switch {
      position: relative;
      display: inline-block;
      width: 40px;
      height: 22px;
      flex-shrink: 0;
    }
    .toggle-switch input {
      opacity: 0;
      width: 0;
      height: 0;
    }
    .toggle-slider {
      position: absolute;
      cursor: pointer;
      inset: 0;
      background: var(--sx-bg-tertiary, #202024);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 22px;
      transition: all 200ms ease;
    }
    .toggle-slider::before {
      content: "";
      position: absolute;
      width: 16px;
      height: 16px;
      left: 2px;
      bottom: 2px;
      background: var(--sx-text-tertiary, #8a8a96);
      border-radius: 50%;
      transition: all 200ms ease;
    }
    .toggle-switch input:checked + .toggle-slider {
      background: var(--sx-accent-dim, rgba(59, 130, 246, 0.15));
      border-color: var(--sx-accent, #3b82f6);
    }
    .toggle-switch input:checked + .toggle-slider::before {
      transform: translateX(18px);
      background: var(--sx-accent, #3b82f6);
    }
  `;constructor(){super(),this.ollamaStatus={connected:!1,models:[]},this.endpoint="http://localhost:11434",this.model="gemma4:31b",this.models=[],this.language="en",this.connectionState="idle",this.showSetupGuide=!1,this.errorType="",this.providerId="ollama",this.apiKey="",this.enableVision=!0,this.dualMode=!1,this.textProvider="ollama",this.visionProvider="nvidia",this.textModel="gemma4:31b",this.visionModel="nvidia/llama-3.2-90b-vision-instruct",this.textApiKey="",this.visionApiKey="",this._saved=!1,this._copiedCmd="",this._loadSettings()}updated(e){if(e.has("ollamaStatus")&&this.ollamaStatus?.connected&&this.providerId==="ollama"){let t=(this.ollamaStatus.models||[]).map(s=>s.name||s.id||s);t.length>0&&JSON.stringify(t)!==JSON.stringify(this.models)&&(this.models=t,this.model&&!this.models.includes(this.model)&&this.models.length>0)}}get _isCloudProvider(){return this.providerId!=="ollama"}async _loadSettings(){try{let e=await chrome.storage.local.get({ollamaEndpoint:"http://localhost:11434",ollamaModel:"gemma4:31b",language:"en",providerId:"ollama",apiKey:"",apiKey_openai:"",apiKey_gemini:"",apiKey_claude:"",apiKey_nvidia:"",dualMode:!1,textProvider:"ollama",visionProvider:"nvidia",textModel:"gemma4:31b",visionModel:"nvidia/llama-3.2-90b-vision-instruct",enableVision:!0});this.endpoint=e.ollamaEndpoint,this.model=e.ollamaModel,this.language=e.language,this.providerId=e.providerId,this.apiKey=e[`apiKey_${this.providerId}`]||e.apiKey||"",this.enableVision=e.enableVision!==!1,this.dualMode=e.dualMode===!0,this.textProvider=e.textProvider,this.visionProvider=e.visionProvider,this.textModel=e.textModel,this.visionModel=e.visionModel,this.textApiKey=e[`apiKey_${this.textProvider}`]||"",this.visionApiKey=e[`apiKey_${this.visionProvider}`]||"",this._updateModelsForProvider()}catch{}}async _testConnection(){this.connectionState="testing",this.errorType="";let e=U(this.providerId);try{let t=await e.ping(this.endpoint,this.apiKey),s=typeof t=="object"?t.status==="connected":!!t,i=typeof t=="object"&&t.status==="cors-blocked";if(s){let r=await e.fetchModels(this.endpoint,this.apiKey);this.models=r.map(n=>n.id||n.name),this.connectionState="connected",this.errorType="",this.models.length>0&&!this.models.includes(this.model)&&(this.model=this.models[0]),this.dispatchEvent(new CustomEvent("status-changed",{detail:{connected:!0,models:r,provider:this.providerId}}))}else i?(this.connectionState="failed",this.errorType="cors",this.showSetupGuide=!0,this.dispatchEvent(new CustomEvent("status-changed",{detail:{connected:!1,corsBlocked:!0,models:[]}}))):(this.connectionState="failed",this.errorType=this._isCloudProvider?"auth":"offline",this._isCloudProvider||(this.showSetupGuide=!0),this.dispatchEvent(new CustomEvent("status-changed",{detail:{connected:!1,models:[]}})))}catch(t){this.connectionState="failed",this.errorType=t.name==="TimeoutError"?"timeout":this._isCloudProvider?"auth":"offline",this._isCloudProvider||(this.showSetupGuide=!0),this.dispatchEvent(new CustomEvent("status-changed",{detail:{connected:!1,models:[]}}))}setTimeout(()=>{this.connectionState==="connected"&&(this.connectionState="idle")},3e3)}_updateModelsForProvider(){let e=U(this.providerId);this.providerId==="ollama"?(this.endpoint="http://localhost:11434",this.ollamaStatus?.connected&&this.ollamaStatus?.provider==="ollama"?this.models=(this.ollamaStatus.models||[]).map(t=>t.name||t.id||t):this.models=[],this.models.length>0&&!this.models.includes(this.model)||this.model||(this.model=this.models[0]||"gemma4:31b")):(this.endpoint=e.defaultEndpoint,this.models=(e.models||[]).map(t=>t.id),this.models.length>0&&!this.models.includes(this.model)&&(this.model=this.models[0])),this.connectionState="idle"}async _onProviderChange(e){this.providerId=e.target.value;try{let t=await chrome.storage.local.get(`apiKey_${this.providerId}`);this.apiKey=t[`apiKey_${this.providerId}`]||""}catch{this.apiKey=""}this._updateModelsForProvider(),this._autoSave(),this.apiKey&&this.providerId!=="ollama"&&this._testConnection()}async _onDualProviderChange(e,t){let s=t.target.value;this[`${e}Provider`]=s;try{let i=await chrome.storage.local.get(`apiKey_${s}`);this[`${e}ApiKey`]=i[`apiKey_${s}`]||""}catch{this[`${e}ApiKey`]=""}this._autoSave()}_onApiKeyBlur(){this.apiKey&&this.apiKey.length>5&&(this._autoSave(),this._testConnection())}_onModelChange(e){this.model=e.target.value,this._autoSave()}_onLanguageChange(e){this.language=e,this._autoSave()}_onEndpointBlur(){this._autoSave()}async _autoSave(){try{let e={ollamaEndpoint:this.endpoint,ollamaModel:this.model,language:this.language,providerId:this.providerId,apiKey:this.apiKey,enableVision:this.enableVision,dualMode:this.dualMode,textProvider:this.textProvider,visionProvider:this.visionProvider,textModel:this.textModel,visionModel:this.visionModel,...this.textProvider!=="ollama"&&this.textApiKey?{[`apiKey_${this.textProvider}`]:this.textApiKey}:{},...this.visionProvider!=="ollama"&&this.visionApiKey?{[`apiKey_${this.visionProvider}`]:this.visionApiKey}:{}};this.providerId!=="ollama"&&this.apiKey&&(e[`apiKey_${this.providerId}`]=this.apiKey),this.visionApiKey&&(e.apiKey_nvidia=this.visionApiKey),await chrome.runtime.sendMessage({type:"SAVE_SETTINGS",payload:e}),this._saved=!0,clearTimeout(this._savedTimer),this._savedTimer=setTimeout(()=>{this._saved=!1},2e3)}catch(e){console.error("[enigmaux] Auto-save failed:",e)}}async _saveSettings(){await this._autoSave()}async _copyCommand(e,t){try{await navigator.clipboard.writeText(e)}catch{let s=document.createElement("textarea");s.value=e,document.body.appendChild(s),s.select(),document.execCommand("copy"),document.body.removeChild(s)}this._copiedCmd=t,this.requestUpdate(),setTimeout(()=>{this._copiedCmd="",this.requestUpdate()},2e3)}_getTestLabel(){switch(this.connectionState){case"testing":return"Testing...";case"connected":return"Connected";case"failed":return this.errorType==="cors"?"Blocked (CORS)":this.errorType==="timeout"?"Timed out":this.errorType==="offline"?"Not reachable":this.errorType==="auth"?"Invalid API key":"Connection failed";default:return"Test Connection"}}_getApiKeyHint(){switch(this.providerId){case"openai":return o`Get your key at
          <a href="https://platform.openai.com/api-keys" target="_blank"
            >platform.openai.com</a
          >`;case"gemini":return o`Get your key at
          <a href="https://aistudio.google.com/apikey" target="_blank"
            >AI Studio</a
          >`;case"claude":return o`Get your key at
          <a href="https://console.anthropic.com/" target="_blank"
            >console.anthropic.com</a
          >`;case"nvidia":return o`Get your key at
          <a href="https://build.nvidia.com/" target="_blank"
            >build.nvidia.com</a
          >`;default:return""}}_detectOS(){let e=navigator.userAgent.toLowerCase();return e.includes("mac")?"mac":e.includes("win")?"win":"linux"}_getCorsCommand(){let e=this._detectOS();return e==="mac"?'launchctl setenv OLLAMA_ORIGINS "*"':e==="win"?'[Environment]::SetEnvironmentVariable("OLLAMA_ORIGINS", "*", "User")':"sudo systemctl edit ollama"}_getCorsNote(){let e=this._detectOS();return e==="win"?"Run in PowerShell as Administrator":e==="linux"?'Add under [Service]: Environment="OLLAMA_ORIGINS=*"':null}_getOtherPlatformCommands(){let e=this._detectOS(),s=Object.entries({mac:{name:"macOS",cmd:'launchctl setenv OLLAMA_ORIGINS "*"'},linux:{name:"Linux",cmd:'sudo systemctl edit ollama \u2192 Environment="OLLAMA_ORIGINS=*"'},win:{name:"Windows",cmd:'[Environment]::SetEnvironmentVariable("OLLAMA_ORIGINS", "*", "User")'}}).filter(([i])=>i!==e);return o`${s.map(([,i])=>o`<div style="margin-bottom: 4px;">
          <strong>${i.name}:</strong>
          <code style="font-size: 10px;">${i.cmd}</code>
        </div>`)}`}render(){let e=ae();return o`
      <div class="section">
        <div class="section-header">AI Provider</div>
        <div class="settings-card">
          <div class="field">
            <label class="field-label">Provider</label>
            <select
              class="field-select"
              .value="${this.providerId}"
              @change="${this._onProviderChange}"
            >
              ${e.map(t=>o`<option
                    value="${t.id}"
                    ?selected="${t.id===this.providerId}"
                  >
                    ${t.icon} ${t.name}
                  </option>`)}
            </select>
          </div>

          ${this._isCloudProvider?o`
                <div class="field">
                  <label class="field-label">API Key</label>
                  <input
                    class="field-input api-key"
                    type="password"
                    .value="${this.apiKey}"
                    @input="${t=>this.apiKey=t.target.value}"
                    @blur="${this._onApiKeyBlur}"
                    placeholder="Enter API key..."
                  />
                  <div class="api-key-hint">${this._getApiKeyHint()}</div>
                </div>
              `:o`
                <div class="field">
                  <label class="field-label">Endpoint</label>
                  <input
                    class="field-input"
                    type="url"
                    .value="${this.endpoint}"
                    @input="${t=>this.endpoint=t.target.value}"
                    @blur="${this._onEndpointBlur}"
                    placeholder="http://localhost:11434"
                  />
                </div>
              `}

          <div class="field">
            <label class="field-label">Model</label>
            ${this.models.length>0?o`
                  <select
                    class="field-select"
                    .value="${this.model}"
                    @change="${this._onModelChange}"
                  >
                    ${this.models.map(t=>o`<option
                          value="${t}"
                          ?selected="${t===this.model}"
                        >
                          ${t}
                        </option>`)}
                  </select>
                `:o`
                  <input
                    class="field-input"
                    type="text"
                    .value="${this.model}"
                    @input="${t=>this.model=t.target.value}"
                    @blur="${()=>this._autoSave()}"
                    placeholder="gemma4:31b"
                  />
                `}
          </div>
          <button
            class="test-btn ${this.connectionState}"
            @click="${this._testConnection}"
            ?disabled="${this.connectionState==="testing"}"
          >
            ${this._getTestLabel()}
          </button>
        </div>

        ${this.errorType==="cors"?o`
              <div class="error-hint">
                <span class="error-hint-dot"></span>
                <div>
                  <strong>CORS blocked.</strong> Ollama needs permission to
                  accept requests from Chrome extensions. See the setup guide
                  below.
                </div>
              </div>
            `:""}
        ${this.errorType==="auth"?o`
              <div class="error-hint">
                <span class="error-hint-dot"></span>
                <div>
                  <strong>Invalid API key.</strong> Check your API key and try
                  again.
                </div>
              </div>
            `:""}
        ${(this.errorType==="offline"||this.errorType==="timeout")&&!this._isCloudProvider?o`
              <div class="error-hint">
                <span class="error-hint-dot"></span>
                <div>
                  <strong>Ollama not running.</strong> Make sure Ollama is
                  installed and running on your machine.
                </div>
              </div>
            `:""}
      </div>

      ${this._isCloudProvider?"":o`
            <div class="setup-guide">
              <button
                class="setup-toggle"
                @click="${()=>this.showSetupGuide=!this.showSetupGuide}"
              >
                Ollama Setup Guide
                <span class="setup-chevron ${this.showSetupGuide?"open":""}"
                  >▶</span
                >
              </button>

              ${this.showSetupGuide?o`
                    <div class="setup-content">
                      <div class="setup-step">
                        <div class="step-title">
                          <span class="step-number">1</span> Install Ollama
                        </div>
                        <div class="step-desc">
                          Download from ollama.com and install.
                        </div>
                        <div class="code-block">
                          <button
                            class="copy-btn ${this._copiedCmd==="url"?"copied":""}"
                            @click="${()=>this._copyCommand("https://ollama.com/download","url")}"
                          >
                            ${this._copiedCmd==="url"?"Copied":"Copy"}
                          </button>
                          <code>https://ollama.com/download</code>
                        </div>
                      </div>

                      <div class="setup-step">
                        <div class="step-title">
                          <span class="step-number">2</span> Download a model
                        </div>
                        <div class="step-desc">
                          Pull a language model. Any model works:
                        </div>
                        <div class="code-block">
                          <button
                            class="copy-btn ${this._copiedCmd==="pull"?"copied":""}"
                            @click="${()=>this._copyCommand("ollama pull gemma4","pull")}"
                          >
                            ${this._copiedCmd==="pull"?"Copied":"Copy"}
                          </button>
                          <code>ollama pull gemma4</code>
                        </div>
                        <div
                          class="step-desc"
                          style="margin-top: 6px; font-size: 10px; color: var(--sx-text-tertiary);"
                        >
                          Alternatives:
                          <code style="font-size: 10px;"
                            >ollama pull gemma4:e4b</code
                          >
                          (smaller) or
                          <code style="font-size: 10px;"
                            >ollama pull qwen3.5</code
                          >
                        </div>
                      </div>

                      <div class="setup-step">
                        <div class="step-title">
                          <span class="step-number">3</span> Allow extension
                          access
                        </div>
                        <div class="step-desc">
                          Ollama blocks browser extensions by default. Run this
                          in Terminal:
                        </div>
                        <div class="code-block">
                          <button
                            class="copy-btn ${this._copiedCmd==="cors"?"copied":""}"
                            @click="${()=>this._copyCommand(this._getCorsCommand(),"cors")}"
                          >
                            ${this._copiedCmd==="cors"?"Copied":"Copy"}
                          </button>
                          <code>${this._getCorsCommand()}</code>
                        </div>
                        ${this._getCorsNote()?o`<div
                              class="step-desc"
                              style="margin-top: 4px; font-size: 10px; color: var(--sx-text-tertiary);"
                            >
                              ${this._getCorsNote()}
                            </div>`:""}
                        <details
                          style="margin-top: 6px; font-size: 10px; color: var(--sx-text-tertiary);"
                        >
                          <summary style="cursor: pointer;">
                            Other platforms
                          </summary>
                          <div style="padding: 6px 0;">
                            ${this._getOtherPlatformCommands()}
                          </div>
                        </details>
                      </div>

                      <div class="setup-step">
                        <div class="step-title">
                          <span class="step-number">4</span> Quit and restart
                          Ollama
                        </div>
                        <div class="step-desc">
                          Close Ollama completely, then reopen it. The CORS
                          setting won't take effect until restarted.
                        </div>
                        <div
                          class="step-desc"
                          style="font-size: 10px; color: var(--sx-text-tertiary);"
                        >
                          Ollama updates may reset this setting. If you get a
                          CORS error after updating, repeat step 3 and restart.
                        </div>
                      </div>
                    </div>
                  `:""}
            </div>
          `}

      <div class="section">
        <div class="section-header">Analysis</div>
        <div class="settings-card" style="margin-bottom: 10px;">
          <div
            style="display: flex; align-items: center; justify-content: space-between;"
          >
            <div>
              <div
                style="font-size: 13px; font-weight: 500; color: var(--sx-text-primary, #ededf0);"
              >
                Dual-model analysis
              </div>
              <div
                style="font-size: 11px; color: var(--sx-text-tertiary, #8a8a96); margin-top: 2px;"
              >
                Run a local text model and a vision model in parallel
              </div>
            </div>
            <label class="toggle-switch">
              <input
                type="checkbox"
                .checked="${this.dualMode}"
                @change="${t=>{this.dualMode=t.target.checked,this._autoSave()}}"
              />
              <span class="toggle-slider"></span>
            </label>
          </div>
          ${this.dualMode?o`
                <div
                  style="border-top: 1px solid var(--sx-border, rgba(255,255,255,0.06)); margin-top: 12px; padding-top: 12px;"
                >
                  ${this._renderDualProviderField("text")}
                  <div class="field">
                    <label class="field-label">Text model</label>
                    <input
                      class="field-input"
                      .value="${this.textModel}"
                      @input="${t=>this.textModel=t.target.value}"
                      @blur="${()=>this._autoSave()}"
                      placeholder="gemma4:31b"
                    />
                  </div>
                  ${this._renderDualProviderField("vision")}
                  <div class="field">
                    <label class="field-label">Vision model</label>
                    <input
                      class="field-input"
                      .value="${this.visionModel}"
                      @input="${t=>this.visionModel=t.target.value}"
                      @blur="${()=>this._autoSave()}"
                      placeholder="nvidia/llama-3.2-90b-vision-instruct"
                    />
                  </div>
                </div>
              `:""}
        </div>
        <div
          class="settings-card"
          style="display: flex; align-items: center; justify-content: space-between;"
        >
          <div>
            <div
              style="font-size: 13px; font-weight: 500; color: var(--sx-text-primary, #ededf0);"
            >
              Screenshot Analysis
            </div>
            <div
              style="font-size: 11px; color: var(--sx-text-tertiary, #8a8a96); margin-top: 2px;"
            >
              Send page screenshot to AI for visual analysis
            </div>
          </div>
          <label class="toggle-switch">
            <input
              type="checkbox"
              .checked="${this.enableVision}"
              @change="${t=>{this.enableVision=t.target.checked,this._autoSave()}}"
            />
            <span class="toggle-slider"></span>
          </label>
        </div>
      </div>

      <div
        class="save-indicator ${this._saved?"visible":""}"
        style="text-align: center; padding: 8px; font-size: 11px; color: var(--sx-success, #22c55e); opacity: ${this._saved?"1":"0"}; transition: opacity 300ms ease;"
      >
        ✓ Auto-saved
      </div>

      <div class="section" style="margin-top: 32px;">
        <div class="section-header">About</div>
        <div class="settings-card about-card">
          <div class="about-name">Enigma UX</div>
          <div class="about-version">
            v${chrome.runtime?.getManifest?.()?.version||"1.9.0"}
          </div>
          <div class="about-desc">
            AI-powered UX audit. Open source. Privacy first.
          </div>
          <div class="about-links">
            <a
              class="about-link"
              href="https://github.com/karanglobalseo-blip/enigma-ux"
              target="_blank"
              >Website</a
            >
            <a
              class="about-link"
              href="https://github.com/karanglobalseo-blip/enigma-ux"
              target="_blank"
              >GitHub</a
            >
          </div>
          <div class="about-license">MIT License</div>
        </div>
      </div>
    `}_renderDualProviderField(e){let t=this[`${e}Provider`],s=this[`${e}ApiKey`],i=U(t),r=ae();return o`
      <div class="field">
        <label class="field-label"
          >${e==="text"?"Text":"Vision"} provider</label
        >
        <select
          class="field-select"
          .value="${t}"
          @change="${n=>this._onDualProviderChange(e,n)}"
        >
          ${r.map(n=>o`<option value="${n.id}" ?selected="${n.id===t}">
                ${n.icon} ${n.name}
              </option>`)}
        </select>
      </div>
      ${i?.authType!=="none"?o`
            <div class="field">
              <label class="field-label"
                >${e==="text"?"Text":"Vision"} API key</label
              >
              <input
                class="field-input api-key"
                type="password"
                .value="${s}"
                @input="${n=>this[`${e}ApiKey`]=n.target.value}"
                @blur="${()=>this._autoSave()}"
                placeholder="Enter API key..."
              />
              <div class="api-key-hint">
                ${this._getApiKeyHintForProvider(t)}
              </div>
            </div>
          `:""}
    `}_getApiKeyHintForProvider(e){switch(e){case"openai":return o`Get your key at
          <a href="https://platform.openai.com/api-keys" target="_blank"
            >platform.openai.com</a
          >`;case"gemini":return o`Get your key at
          <a href="https://aistudio.google.com/apikey" target="_blank"
            >AI Studio</a
          >`;case"claude":return o`Get your key at
          <a href="https://console.anthropic.com/" target="_blank"
            >console.anthropic.com</a
          >`;case"nvidia":return o`Get your key at
          <a href="https://build.nvidia.com/" target="_blank"
            >build.nvidia.com</a
          >`;default:return"This provider does not require an API key."}}};customElements.define("enigmaux-settings",re);var oe=class extends m{static properties={activeTab:{type:String},ollamaStatus:{type:Object},report:{type:Object},reportHistory:{type:Array},analysisProgress:{type:Object},isAnalyzing:{type:Boolean},analysisError:{type:String}};static styles=b`
    .analysis-error {
      margin: 12px 16px 0;
      padding: 10px 12px;
      border-radius: 8px;
      border: 1px solid var(--sx-danger, #ef4444);
      background: rgba(239, 68, 68, 0.08);
    }
    .analysis-error-title {
      font-size: 12px;
      font-weight: 600;
      color: var(--sx-danger, #ef4444);
      margin-bottom: 4px;
    }
    .analysis-error-msg {
      font-size: 11px;
      line-height: 1.5;
      color: var(--sx-text-primary, #ededf0);
      word-break: break-word;
    }
    .analysis-error-hint {
      margin-top: 6px;
      font-size: 10px;
      line-height: 1.5;
      color: var(--sx-text-tertiary, #8a8a96);
    }

    :host {
      display: flex;
      flex-direction: column;
      height: 100vh;
      background: var(--sx-bg-primary, #111113);
      color: var(--sx-text-primary, #ededf0);
      font-family: var(--sx-font-family, "Inter", sans-serif);
    }

    /* ─── Header ─────────────────────────────── */
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 16px;
      border-bottom: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      background: var(--sx-bg-secondary, #18181b);
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .logo-img {
      height: 20px;
      width: auto;
    }

    .status-badge {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      padding: 4px 10px;
      border-radius: 20px;
      font-weight: 500;
    }

    .status-badge.connected {
      color: var(--sx-success, #22c55e);
      background: var(--sx-success-dim, rgba(34, 197, 94, 0.1));
    }

    .status-badge.cors-error {
      color: var(--sx-warning, #eab308);
      background: var(--sx-warning-dim, rgba(234, 179, 8, 0.1));
    }

    .status-badge.version-warn {
      color: #f97316;
      background: rgba(249, 115, 22, 0.1);
    }

    .status-badge.disconnected {
      color: var(--sx-text-tertiary, #8a8a96);
      background: var(--sx-bg-tertiary, #202024);
    }

    .status-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
    }

    .status-dot.connected {
      background: var(--sx-success, #22c55e);
    }

    .status-dot.cors-error {
      background: var(--sx-warning, #eab308);
    }

    .status-dot.version-warn {
      background: #f97316;
    }

    .status-dot.disconnected {
      background: var(--sx-text-tertiary, #8a8a96);
    }

    /* ─── Tabs ────────────────────────────────── */
    .tab-bar {
      display: flex;
      border-bottom: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      background: var(--sx-bg-secondary, #18181b);
    }

    .tab {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 10px 0;
      font-size: 12px;
      font-weight: 600;
      color: var(--sx-text-tertiary, #8a8a96);
      background: none;
      border: none;
      border-bottom: 2px solid transparent;
      cursor: pointer;
      transition: all 150ms ease;
      font-family: inherit;
      letter-spacing: 0.2px;
    }

    .tab:hover {
      color: var(--sx-text-secondary, #b4b4bc);
    }

    .tab.active {
      color: var(--sx-text-primary, #ededf0);
      border-bottom-color: var(--sx-accent, #3b82f6);
    }

    /* ─── Content ─────────────────────────────── */
    .content {
      flex: 1;
      overflow-y: auto;
      overflow-x: hidden;
    }

    .tab-panel {
      display: none;
      animation: fadeIn 200ms ease;
    }

    .tab-panel.active {
      display: block;
    }

    @keyframes fadeIn {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }

    /* ─── Rating Toast ───────────────────────── */
    #rating-toast {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      z-index: 100;
      padding: 12px;
      animation: slideUp 0.3s ease;
    }

    #rating-toast.rating-toast-exit {
      animation: slideDown 0.3s ease forwards;
    }

    .rating-toast {
      background: var(--sx-bg-secondary, #18181b);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 10px;
      padding: 14px 16px;
      box-shadow: 0 -4px 24px rgba(0, 0, 0, 0.3);
    }

    .rating-toast__header {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 6px;
    }

    .rating-toast__icon {
      color: #eab308;
      font-size: 14px;
    }

    .rating-toast__title {
      font-size: 13px;
      font-weight: 600;
      color: var(--sx-text-primary, #ededf0);
    }

    .rating-toast__desc {
      font-size: 11px;
      color: var(--sx-text-tertiary, #8a8a96);
      margin: 0 0 12px;
      line-height: 1.4;
    }

    .rating-toast__actions {
      display: flex;
      gap: 8px;
    }

    .rating-toast__btn {
      flex: 1;
      padding: 7px 0;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
      border: none;
      transition: all 150ms ease;
    }

    .rating-toast__btn--primary {
      background: var(--sx-accent, #3b82f6);
      color: #fff;
    }

    .rating-toast__btn--primary:hover {
      background: #2563eb;
    }

    .rating-toast__btn--secondary {
      background: var(--sx-bg-tertiary, #202024);
      color: var(--sx-text-tertiary, #8a8a96);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
    }

    .rating-toast__btn--secondary:hover {
      color: var(--sx-text-secondary, #b4b4bc);
    }

    @keyframes slideUp {
      from {
        transform: translateY(100%);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }

    @keyframes slideDown {
      from {
        transform: translateY(0);
        opacity: 1;
      }
      to {
        transform: translateY(100%);
        opacity: 0;
      }
    }
  `;constructor(){super(),this.activeTab="scan",this.ollamaStatus={connected:!1,models:[]},this.report=null,this.reportHistory=[],this.analysisError="",this.analysisProgress=null,this.isAnalyzing=!1;try{this._port=chrome.runtime.connect({name:"sidepanel"})}catch{}this._setupMessageListeners(),this._checkOllamaStatus(),this._startHealthCheck(),this._loadLastReport(),this._loadHistory()}_setupMessageListeners(){chrome.runtime.onMessage.addListener(e=>{switch(e.type){case"ANALYSIS_PROGRESS":this.analysisProgress=e.payload,this.isAnalyzing=!0,this.analysisError="";break;case"ANALYSIS_COMPLETE":this.report=e.payload,this.analysisError="",this.isAnalyzing=!1,this.analysisProgress=null,this.activeTab="report",this._loadHistory(),this._maybeShowRatingPrompt();break;case"ANALYSIS_ERROR":this.isAnalyzing=!1,this.analysisProgress=null,this.analysisError=e.payload?.error||"Analysis failed for an unknown reason.",this.activeTab="scan",console.error("[enigmaux] analysis error:",e.payload);break;case"ANALYSIS_CANCELLED":this.isAnalyzing=!1,this.analysisProgress=null;break}})}async _checkOllamaStatus(){try{let e=await chrome.runtime.sendMessage({type:"GET_OLLAMA_STATUS"});this.ollamaStatus=e||{connected:!1,models:[]}}catch{this.ollamaStatus={connected:!1,models:[]}}}_startHealthCheck(){this._healthInterval=setInterval(()=>this._checkOllamaStatus(),15e3)}disconnectedCallback(){super.disconnectedCallback(),this._healthInterval&&clearInterval(this._healthInterval)}_isV2Report(e){return!!(e&&(e.modules||e.accessibilityResults||e.tokenResults||e.ruleBookResults))}async _loadLastReport(){try{let e=await chrome.storage.local.get("lastReport");if(!e.lastReport)return;this._isV2Report(e.lastReport)?this.report=e.lastReport:(console.info("[enigmaux] discarded a pre-v2 cached report from",e.lastReport.timestamp||"unknown date"),await chrome.storage.local.remove("lastReport"))}catch{}}async _loadHistory(){try{let t=await chrome.runtime.sendMessage({type:"GET_REPORT_HISTORY"})||[],s=t.filter(i=>this._isV2Report(i.report));s.length!==t.length&&console.info(`[enigmaux] hiding ${t.length-s.length} pre-v2 history entr(ies)`),this.reportHistory=s}catch{this.reportHistory=[]}}async _loadHistoryReport(e){let{id:t}=e.detail;try{let s=await chrome.runtime.sendMessage({type:"LOAD_REPORT",payload:{id:t}});s?.report&&(this.report=s.report,this.activeTab="report")}catch(s){console.error("[enigmaux] Failed to load report:",s)}}async _deleteHistoryReport(e){let{id:t}=e.detail;try{let s=await chrome.runtime.sendMessage({type:"DELETE_REPORT",payload:{id:t}});s?.success&&(this.reportHistory=s.history)}catch(s){console.error("[enigmaux] Failed to delete report:",s)}}_setTab(e){this.activeTab=e,e==="scan"&&this._checkOllamaStatus()}_handleAnalysisStart(){this.isAnalyzing=!0}_handleAnalysisEnd(){this.isAnalyzing=!1,this.analysisProgress=null}_getStatusInfo(){return{cls:"connected",label:"Deterministic"}}render(){let e=this._getStatusInfo();return o`
      <!-- Header -->
      <div class="header">
        <div class="logo">
          <img class="logo-img" src="../assets/logo.svg" alt="Enigma UX" />
        </div>
        <div class="status-badge ${e.cls}">
          <span class="status-dot ${e.cls}"></span>
          ${e.label}
        </div>
      </div>

      <!-- Tab Bar -->
      <div class="tab-bar" role="tablist">
        <button
          class="tab ${this.activeTab==="scan"?"active":""}"
          role="tab"
          aria-selected="${this.activeTab==="scan"}"
          @click="${()=>this._setTab("scan")}"
        >
          Scan
        </button>
        <button
          class="tab ${this.activeTab==="report"?"active":""}"
          role="tab"
          aria-selected="${this.activeTab==="report"}"
          @click="${()=>this._setTab("report")}"
        >
          Report
        </button>
        <button
          class="tab ${this.activeTab==="history"?"active":""}"
          role="tab"
          aria-selected="${this.activeTab==="history"}"
          @click="${()=>{this._setTab("history"),this._loadHistory()}}"
        >
          History
        </button>
        <button
          class="tab ${this.activeTab==="settings"?"active":""}"
          role="tab"
          aria-selected="${this.activeTab==="settings"}"
          @click="${()=>this._setTab("settings")}"
        >
          Settings
        </button>
      </div>

      <!-- Content -->
      <div class="content">
        <div
          class="tab-panel ${this.activeTab==="scan"?"active":""}"
          role="tabpanel"
        >
          ${this.analysisError?o`
                <div class="analysis-error" role="alert">
                  <div class="analysis-error-title">Analysis failed</div>
                  <div class="analysis-error-msg">${this.analysisError}</div>
                  <div class="analysis-error-hint">
                    No new report was produced, so anything shown on the Report
                    tab is from an earlier run.
                  </div>
                </div>
              `:""}
          <enigmaux-scanner
            .isAnalyzing="${this.isAnalyzing}"
            .progress="${this.analysisProgress}"
            @analysis-start="${this._handleAnalysisStart}"
            @analysis-end="${this._handleAnalysisEnd}"
          ></enigmaux-scanner>
        </div>

        <div
          class="tab-panel ${this.activeTab==="report"?"active":""}"
          role="tabpanel"
        >
          <enigmaux-report .report="${this.report}"></enigmaux-report>
        </div>

        <div
          class="tab-panel ${this.activeTab==="history"?"active":""}"
          role="tabpanel"
        >
          <enigmaux-report
            .report="${null}"
            .history="${this.reportHistory}"
            showHistory
            @load-report="${this._loadHistoryReport}"
            @delete-report="${this._deleteHistoryReport}"
          ></enigmaux-report>
        </div>

        <div
          class="tab-panel ${this.activeTab==="settings"?"active":""}"
          role="tabpanel"
        >
          <enigmaux-settings
            .ollamaStatus="${this.ollamaStatus}"
            @status-changed="${t=>this.ollamaStatus=t.detail}"
          ></enigmaux-settings>
        </div>
      </div>
    `}async _maybeShowRatingPrompt(){try{let e=await chrome.storage.local.get(["enigmaux_rating_dismissed","enigmaux_analysis_count"]);if(e.enigmaux_rating_dismissed)return;let t=(e.enigmaux_analysis_count||0)+1;if(await chrome.storage.local.set({enigmaux_analysis_count:t}),t<1)return;setTimeout(()=>this._showRatingToast(),2e3)}catch{}}_showRatingToast(){if(this.shadowRoot.getElementById("rating-toast"))return;let e=document.createElement("div");e.id="rating-toast",e.innerHTML=`
      <div class="rating-toast">
        <div class="rating-toast__header">
          <span class="rating-toast__icon">\u2605</span>
          <span class="rating-toast__title">Enjoying Enigma UX?</span>
        </div>
        <p class="rating-toast__desc">A quick rating on the Chrome Web Store helps others discover Enigma UX.</p>
        <div class="rating-toast__actions">
          <button class="rating-toast__btn rating-toast__btn--primary" id="rating-rate">Rate Enigma UX</button>
          <button class="rating-toast__btn rating-toast__btn--secondary" id="rating-dismiss">Maybe later</button>
        </div>
      </div>
    `,this.shadowRoot.appendChild(e),e.querySelector("#rating-rate").addEventListener("click",()=>{window.open("https://github.com/karanglobalseo-blip/enigma-ux/reviews","_blank"),chrome.storage.local.set({enigmaux_rating_dismissed:!0}),e.remove()}),e.querySelector("#rating-dismiss").addEventListener("click",()=>{chrome.storage.local.set({enigmaux_rating_dismissed:!0}),e.classList.add("rating-toast-exit"),setTimeout(()=>e.remove(),300)})}};customElements.define("enigmaux-app",oe);export{oe as EnigmaUXApp};
/*! Bundled license information:

@lit/reactive-element/css-tag.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/reactive-element.js:
lit-html/lit-html.js:
lit-element/lit-element.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/is-server.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
