(function(){"use strict";
var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
var stage=document.querySelector(".stage");
if(stage&&!reduce&&matchMedia("(pointer:fine)").matches){
  stage.addEventListener("pointermove",function(e){var r=stage.getBoundingClientRect();
    stage.style.setProperty("--px",(e.clientX-r.left-r.width/2)/12);stage.style.setProperty("--py",(e.clientY-r.top-r.height/2)/12);});
}
document.querySelectorAll(".discover-card").forEach(function(c){c.addEventListener("pointermove",function(e){var r=c.getBoundingClientRect();
  c.style.setProperty("--cx",(e.clientX-r.left)/r.width*100+"%");c.style.setProperty("--cy",(e.clientY-r.top)/r.height*100+"%");});});
var els=document.querySelectorAll("[data-reveal]");
if("IntersectionObserver" in window){var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target);}});},{threshold:.15});els.forEach(function(el){io.observe(el);});}
else{els.forEach(function(el){el.classList.add("in");});}
/* Mobile navigation drawer */
var navToggle=document.getElementById("navToggle"),navPanel=document.getElementById("primaryNav"),navBackdrop=document.getElementById("navBackdrop"),root=document.documentElement;
if(navToggle&&navPanel){
  var navOpen=function(){return root.classList.contains("nav-open");};
  var setNav=function(open){
    root.classList.toggle("nav-open",open);
    navToggle.setAttribute("aria-expanded",open?"true":"false");
    navToggle.setAttribute("aria-label",open?"Close menu":"Open menu");
  };
  navToggle.addEventListener("click",function(){
    var open=!navOpen();setNav(open);
    if(open){var first=navPanel.querySelector("a,button");if(first)first.focus({preventScroll:true});}
  });
  if(navBackdrop)navBackdrop.addEventListener("click",function(){setNav(false);});
  navPanel.addEventListener("click",function(e){if(e.target.closest("a"))setNav(false);});
  document.addEventListener("keydown",function(e){
    if(!navOpen())return;
    if(e.key==="Escape"){setNav(false);navToggle.focus();return;}
    if(e.key!=="Tab")return;
    var f=[navToggle].concat([].slice.call(navPanel.querySelectorAll("a[href],button:not([disabled])")));
    var i=f.indexOf(document.activeElement),last=f.length-1;
    if(e.shiftKey&&i<=0){e.preventDefault();f[last].focus();}
    else if(!e.shiftKey&&i===last){e.preventDefault();f[0].focus();}
  });
  matchMedia("(max-width:820px)").addEventListener("change",function(m){if(!m.matches)setNav(false);});
  addEventListener("pageshow",function(){setNav(false);});
}
})();
