/* Cifrado César — soporte básico A–Z
 * - Preserva mayúsculas/minúsculas
 * - "Opcional": normalizar acentos y forzar MAYÚSCULAS
 * - Mantener espacios y signos
 * - ABCDEF = EFGHIJ
 */

const $ = (q) => document.querySelector(q);

const textarea = $("#message");
const shiftInput = $("#shift");
const btnMinus = $("#minus");
const btnPlus = $("#plus");
const btnRun = $("#run");
const btnSwap = $("#swap");
const btnCopy = $("#copy");
const btnClear = $("#clear");
const btnRandom = $("#random");
const btnLoadEx = $("#load-example");
const res = $("#result");

const keepSpaces = $("#keep-spaces");
const normalizeAccents = $("#normalize");
const forceUpper = $("#uppercase");

const modeEnc = $("#mode-enc");
const modeDec = $("#mode-dec");

let mode = "enc"; // "enc" | "dec"

modeEnc.addEventListener("click", () => setMode("enc"));
modeDec.addEventListener("click", () => setMode("dec"));
function setMode(next){
  mode = next;
  modeEnc.classList.toggle("active", next === "enc");
  modeDec.classList.toggle("active", next === "dec");
  modeEnc.setAttribute("aria-selected", next === "enc");
  modeDec.setAttribute("aria-selected", next === "dec");
}

btnMinus.addEventListener("click", () => nudge(-1));
btnPlus.addEventListener("click", () => nudge(1));
function nudge(d){
  const v = clamp(parseInt(shiftInput.value || "0", 10) + d, -25, 25);
  shiftInput.value = v;
}
function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }

btnRun.addEventListener("click", () => run());
btnSwap.addEventListener("click", () => {
  textarea.value = res.textContent || "";
  textarea.focus();
  textarea.selectionStart = textarea.value.length;
  textarea.selectionEnd = textarea.value.length;
});
btnCopy.addEventListener("click", async () => {
  const text = res.textContent || "";
  if(!text){ toast("Nada que copiar 😅"); return; }
  try{
    await navigator.clipboard.writeText(text);
    toast("¡Copiado al portapapeles!");
  }catch{
    toast("No se pudo copiar");
  }
});
btnClear.addEventListener("click", () => {
  textarea.value = "";
  res.textContent = "";
  textarea.focus();
});
btnRandom.addEventListener("click", () => {
  const rnd = Math.floor(Math.random() * 51) - 25; // [-25, 25]
  shiftInput.value = rnd;
  run();
});
btnLoadEx.addEventListener("click", () => {
  textarea.value = "HOLA MUNDO";
  shiftInput.value = 4;
  setMode("enc");
  keepSpaces.checked = true;
  normalizeAccents.checked = true;
  forceUpper.checked = true;
  run();
});

// PRINCIPAL
function run(){
  let msg = textarea.value || "";
  if (normalizeAccents.checked){
    msg = stripAccents(msg);
  }
  const rawShift = parseInt(shiftInput.value || "0", 10) || 0;
  const shift = ((mode === "enc") ? rawShift : -rawShift) % 26;

  const out = caesar(msg, shift, { keepSpaces: keepSpaces.checked });
  res.textContent = forceUpper.checked ? out.toUpperCase() : out;
}

// Cifrado César (alfabeto inglés A–Z)
function caesar(text, shift, opts = { keepSpaces: true }){
  const A = "A".charCodeAt(0);
  const Z = "Z".charCodeAt(0);
  const a = "a".charCodeAt(0);
  const z = "z".charCodeAt(0);

  const s = ((shift % 26) + 26) % 26; // normaliza shift a [0,25]

  let out = "";
  for (const ch of text){
    const code = ch.charCodeAt(0);

    // Mayúsculas
    if (code >= A && code <= Z){
      const moved = ((code - A + s) % 26) + A;
      out += String.fromCharCode(moved);
      continue;
    }
    // Minúsculas
    if (code >= a && code <= z){
      const moved = ((code - a + s) % 26) + a;
      out += String.fromCharCode(moved);
      continue;
    }

    // Otros símbolos
    if (opts.keepSpaces){
      out += ch; // deja espacios, signos y numeros
    }else{
      // Por si no lo quermos mantener
      // o dejar espacios
      // out += " ";
    }
  }
  return out;
}

// Quita acentos: 'áéíóúüñ' -> 'aeiouun'
function stripAccents(str){
  return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

// Toast minimalista (alerta visual)
let toastTimeout = null;
function toast(msg){
  let el = document.getElementById("toast");
  if (!el){
    el = document.createElement("div");
    el.id = "toast";
    Object.assign(el.style, {
      position: "fixed",
      left: "50%",
      bottom: "26px",
      transform: "translateX(-50%)",
      padding: "10px 14px",
      borderRadius: "12px",
      background: "#111827",
      color: "white",
      fontWeight: "700",
      boxShadow: "0 10px 20px rgba(0,0,0,.2)",
      zIndex: 9999,
      opacity: 0,
      transition: "opacity .18s ease"
    });
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.style.opacity = 1;
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => { el.style.opacity = 0; }, 1600);
}

// Ejecuta al escribir
textarea.addEventListener("input", debounce(run, 50));
shiftInput.addEventListener("input", debounce(run, 50));
keepSpaces.addEventListener("change", run);
normalizeAccents.addEventListener("change", run);
uppercase.addEventListener("change", run);

// Utilidad
function debounce(fn, ms=120){
  let t; return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}

// Inicial
run();
