//code adapted from https://www.cssscript.com/cookie-consent-popup-purecookie/
//MIT licence
//same popup I used on my fan-site last semester, with my own text
var purecookieTitle="This website is a student project.";var purecookieDesc="Inside The Label was made for COMM2754 Programming for Digital Media at the University of Leeds. It is not a real company, and the About and Contact pages are mock-ups.";var purecookieLink='<a href="how-it-works.html">See how the site works</a>';var purecookieButton="Understood";function pureFadeIn(elem,display){var el=document.getElementById(elem);el.style.opacity=0;el.style.display=display||"block";(function fade(){var val=parseFloat(el.style.opacity);if(!((val+=.02)>1)){el.style.opacity=val;requestAnimationFrame(fade);}})();};function pureFadeOut(elem){var el=document.getElementById(elem);el.style.opacity=1;(function fade(){if((el.style.opacity-=.02)<0){el.style.display="none";}else{requestAnimationFrame(fade);}})();};function setCookie(name,value,days){var expires="";if(days){var date=new Date();date.setTime(date.getTime()+(days*24*60*60*1000));expires="; expires="+date.toUTCString();}
document.cookie=name+"="+(value||"")+expires+"; path=/";}
function getCookie(name){var nameEQ=name+"=";var ca=document.cookie.split(';');for(var i=0;i<ca.length;i++){var c=ca[i];while(c.charAt(0)==' ')c=c.substring(1,c.length);if(c.indexOf(nameEQ)==0)return c.substring(nameEQ.length,c.length);}
return null;}
function eraseCookie(name){document.cookie=name+'=; Max-Age=-99999999;';}
//changed from document.body.innerHTML+= so it does not wipe the brand search on the Check a brand page
function cookieConsent(){if(!getCookie('purecookieDismiss')){document.body.insertAdjacentHTML('beforeend','<div class="cookieConsentContainer" id="cookieConsentContainer"><div class="cookieTitle"><a>'+purecookieTitle+'</a></div><div class="cookieDesc"><p>'+purecookieDesc+' '+purecookieLink+'</p></div><div class="cookieButton"><a onClick="purecookieDismiss();">'+purecookieButton+'</a></div></div>');pureFadeIn("cookieConsentContainer");}}
function purecookieDismiss(){setCookie('purecookieDismiss','1',0);pureFadeOut("cookieConsentContainer");}
window.onload=function(){cookieConsent();};
