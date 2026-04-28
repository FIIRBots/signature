/**
 * Signature Generator — generator.js v2.3
 * Folder: semnatura/
 * Resources: semnatura/resources/background.png, email.png, phone.png, profile.png, qr-code.png, web.png
 */

var path = window.location.href.split("index.html")[0] + "resources/";
var originalurl;
var form, original, result, iframe;

window.onload = function () {
  originalurl = window.location.href;
  form     = document.getElementById("form");
  original = document.getElementById("htmloriginal");
  result   = document.getElementById("htmlresult");
  iframe   = document.getElementById("iframeresult");

  document.getElementById("updatebutton").addEventListener("click", update);
  document.getElementById("htmlbutton").addEventListener("click", copyhtml);
  document.getElementById("gmailbutton").addEventListener("click", copygmail);
  document.getElementById("generatorbutton").addEventListener("click", copyGeneratorLink);
  document.getElementById("resetbutton").addEventListener("click", resetForm);

  ["updatebutton","htmlbutton","gmailbutton","generatorbutton"].forEach(function(id){
    document.getElementById(id).addEventListener("click", greenbutton);
  });

  // auto-fill personal email user part when name changes
  form["nume"].addEventListener("input", autoEmail);
  form["prenume"].addEventListener("input", autoEmail);

  parseUrl();
  update();
};

/* ── helpers ───────────────────────────────────────────── */

function resetForm() { window.location.replace(originalurl); }

function greenbutton() {
  var btn = this;
  btn.classList.add("buttonsuccess");
  var orig = btn.innerHTML;
  btn.innerHTML = "✓ Done!";
  setTimeout(function(){
    btn.classList.remove("buttonsuccess");
    btn.innerHTML = orig;
  }, 2000);
}

function removeDiacritics(s) {
  return s.normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .toLowerCase();
}

function autoEmail() {
  if (form["emailfull"].value.trim()) return;
  var p = removeDiacritics(form["prenume"].value.trim());
  var n = removeDiacritics(form["nume"].value.trim());
  form["emailuser"].value = p + (p && n ? "." : "") + n;
}

function getPersonalEmail() {
  var full = form["emailfull"].value.trim();
  if (full) return full;
  return form["emailuser"].value.trim() + "@" + form["emaildomain"].value;
}

/* ── URL parsing ───────────────────────────────────────── */

function parseUrl() {
  var urlParams = {};
  (function(){
    var match,
      pl     = /\+/g,
      search = /([^&=]+)=?([^&]*)/g,
      decode = function(s){ return decodeURIComponent(s.replace(pl," ")); },
      query  = window.location.search.substring(1);
    while ((match = search.exec(query)))
      urlParams[decode(match[1])] = decode(match[2]);
  })();

  ["nume","prenume","position","entityname","phone",
   "emailgeneral","emailuser","emailfull","emaildomain",
   "weblink","webtext"].forEach(function(f){
    if (f in urlParams && form[f]) form[f].value = urlParams[f];
  });
  if ("showqr"      in urlParams) form["showqr"].checked      = urlParams["showqr"]      === "true";
  if ("showprofile" in urlParams) form["showprofile"].checked = urlParams["showprofile"] === "true";
}

/* ── main update ───────────────────────────────────────── */

function update() {
  var nume         = form["nume"].value.trim();
  var prenume      = form["prenume"].value.trim();
  var position     = form["position"].value.trim();
  var entityname   = form["entityname"].value.trim();
  var phone        = form["phone"].value.trim();
  var phoneraw     = phone.replace(/[^0-9+]/g, "");
  var emailgeneral = form["emailgeneral"].value.trim();
  var email        = getPersonalEmail();
  var weblink      = form["weblink"].value.trim();
  var webtext      = form["webtext"].value.trim();
  var showqr       = form["showqr"].checked;
  var showprofile  = form["showprofile"].checked;
  var timestamp    = new Date().toJSON().slice(0,10).replace(/-/g,"/");

  /* ── profile pic: simple image tag, placed inside the blue pill table now ── */
  var profilerow = showprofile
    ? '<img alt="group photo" src="%%path%%profile.png"' +
      ' width="130" height="130" border="0"' +
      ' style="width:130px;height:130px;border-radius:50%;display:block;' +
      'margin:0 0 0 auto;border:4px solid #ffffff;object-fit:cover;">'
    : '';

  /* ── QR row: OUTSIDE the blue pill, floating with a background mask now ── */
  var qrrow = showqr
    ? '<table cellpadding="0" cellspacing="0" border="0"><tr><td style="text-align:center;padding-bottom:8px;">' +
      '<span style="font-family:Arial,Helvetica,sans-serif;font-size:9pt;font-weight:bold;' +
      'color:#ffffff;text-shadow: 1px 1px 3px rgba(0,0,0,0.8);display:block;">' +
      '<font color="#ffffff">Find out more:</font></span>' +
      '</td></tr><tr><td style="text-align:center;">' +
      '<img alt="QR code" src="%%path%%qr-code.png"' +
      ' width="85" height="85" border="0"' +
      ' style="width:85px;height:85px;display:block;margin:0 auto;border:2px solid #ffffff;border-radius:6px;background-color:#ffffff;">' +
      '</td></tr></table>'
    : '';

  var s = original.value;
  s = s.replace(/%%nume%%/g,         nume);
  s = s.replace(/%%prenume%%/g,      prenume);
  s = s.replace(/%%position%%/g,     position);
  s = s.replace(/%%entityname%%/g,   entityname);
  s = s.replace(/%%phone%%/g,        phone);
  s = s.replace(/%%phoneraw%%/g,     phoneraw);
  s = s.replace(/%%emailgeneral%%/g, emailgeneral);
  s = s.replace(/%%email%%/g,        email);
  s = s.replace(/%%weblink%%/g,      weblink);
  s = s.replace(/%%webtext%%/g,      webtext);
  s = s.replace(/%%profilerow%%/g,   profilerow);
  s = s.replace(/%%qrrow%%/g,        qrrow);
  s = s.replace(/%%timestamp%%/g,    timestamp);
  s = s.replace(/%%path%%/g,         path);

  result.value = s;
  iframe.contentDocument.open();
  iframe.contentDocument.write(s);
  iframe.contentDocument.close();

  setTimeout(function(){
    iframe.height = (iframe.contentWindow.document.body.scrollHeight || 180) + 10;
    setFrameZoom();
  }, 150);

  // update querystring
  var qs = "?" +
    "nume="         + encodeURIComponent(nume)         + "&" +
    "prenume="      + encodeURIComponent(prenume)      + "&" +
    "position="     + encodeURIComponent(position)     + "&" +
    "entityname="   + encodeURIComponent(entityname)   + "&" +
    "phone="        + encodeURIComponent(phone)        + "&" +
    "emailgeneral=" + encodeURIComponent(emailgeneral) + "&" +
    "emailuser="    + encodeURIComponent(form["emailuser"].value) + "&" +
    "emaildomain="  + encodeURIComponent(form["emaildomain"].value) + "&" +
    "emailfull="    + encodeURIComponent(form["emailfull"].value)  + "&" +
    "weblink="      + encodeURIComponent(weblink)      + "&" +
    "webtext="      + encodeURIComponent(webtext)      + "&" +
    "showqr="       + showqr       + "&" +
    "showprofile="  + showprofile;
  window.history.replaceState(null, null, qs);
}

/* ── clipboard ─────────────────────────────────────────── */

function copyGeneratorLink() {
  var d = document.createElement("input");
  document.body.appendChild(d);
  d.value = window.location.href;
  d.select();
  document.execCommand("copy");
  document.body.removeChild(d);
}

function copygmail() {
  iframe.contentDocument.designMode = "on";
  iframe.contentDocument.execCommand("selectAll", false, null);
  iframe.contentDocument.execCommand("copy", false, null);
  var sel = iframe.contentWindow.getSelection ? iframe.contentWindow.getSelection() : null;
  if (sel) {
    if (sel.empty) sel.empty();
    else if (sel.removeAllRanges) sel.removeAllRanges();
  }
}

function copyhtml() {
  result.select();
  document.execCommand("copy");
  result.setSelectionRange(0, 0);
}

/* ── responsive iframe zoom ────────────────────────────── */

function setFrameZoom() {
  var wrapper = document.getElementById("iframeresultwrapper");
  var frm     = document.getElementById("iframeresult");
  

  var designW = 840; 
  var ww = parseInt(window.getComputedStyle(wrapper).width);
  if (ww < designW) {
    var scale = ww / designW;
    frm.style.transformOrigin = "0 0";
    frm.style.transform = "scale(" + scale + ")";
    frm.style.width = designW + "px";
    wrapper.style.height = Math.round((frm.offsetHeight || 200) * scale) + "px";
  } else {
    frm.style.transform = "";
    frm.style.width = designW + "px";
    wrapper.style.height = "";
  }
}
window.addEventListener("resize", setFrameZoom);
window.addEventListener("load",   setFrameZoom);