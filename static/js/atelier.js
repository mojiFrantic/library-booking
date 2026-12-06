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
})();
