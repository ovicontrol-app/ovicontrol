'use strict';
const $ = i => document.getElementById(i);
const H = s => String(s ?? '').replace(/[&<>"'`]/g, c => '&#' + c.charCodeAt(0) + ';');
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MESL = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const dos = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate());
const hoy = () => iso(new Date());
const esF = f => /^\d{4}-\d\d-\d\d$/.test(f || '') && !isNaN(Date.parse(f + 'T12:00:00Z'));
const n2 = f => Math.round(Date.parse(f + 'T00:00:00Z') / 864e5);
const mas = (f, n) => new Date((n2(f) + Number(n)) * 864e5).toISOString().slice(0, 10);
const dias = (a, b) => n2(b) - n2(a);
const fe = (f, corta) => { if (!esF(f)) return 'Sin fecha'; const [a, m, d] = f.split('-'); return +d + ' ' + MES[m - 1] + (corta ? '' : ' ' + a); };
const hora = s => { const d = new Date(s); return isNaN(d) ? '' : (iso(d) === hoy() ? 'hoy' : fe(iso(d), 1)) + ', ' + d.toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' }); };
const $$ = n => (n < 0 ? '-$' : '$') + Math.abs(Number(n) || 0).toLocaleString('es-MX', { maximumFractionDigits: 2 });
const kg = n => Number(n).toLocaleString('es-MX', { maximumFractionDigits: 2 }) + ' kg';
const pl = (n, a, b) => n + ' ' + (n === 1 ? a : b);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
const AR = s => String(s ?? '').trim().toUpperCase().replace(/\s+/g, ' ');
// Acepta 38.5, 38,5 y en dinero 1,250.50
const num = (s, dinero) => { s = String(s ?? '').replace(/[\s$]|kg/gi, ''); s = dinero ? s.replace(/,/g, '') : s.replace(',', '.'); return /^(\d+\.?\d*|\.\d+)$/.test(s) ? +s : NaN; };
const edad = (f, a) => { if (!esF(f)) return ''; const d = dias(f, a || hoy()); if (d < 0) return ''; if (d < 60) return pl(d, 'día', 'días'); const m = Math.floor(d / 30.44); return m < 24 ? pl(m, 'mes', 'meses') : pl(Math.floor(d / 365.25), 'año', 'años'); };
let tAviso;
function aviso(t, ms = 4000) { const a = $('aviso'); a.textContent = t; a.hidden = false; clearTimeout(tAviso); tAviso = setTimeout(() => a.hidden = true, ms); }
/** Ventana de confirmación. botones: [[texto, valor, clase]] */
function pide(html, botones) {
  return new Promise(ok => {
    const d = $('dlg'); d.className = '';
    d.innerHTML = '<div>' + html + botones.map((b, i) => `<button class="b ${b[2] || ''}" data-i="${i}">${H(b[0])}</button>`).join('') + '</div>';
    const fin = v => { d.onclick = d.oncancel = null; if (d.open) d.close(); ok(v); };
    d.onclick = e => { const b = e.target.closest('[data-i]'); if (b) fin(botones[b.dataset.i][1]); };
    d.oncancel = e => { e.preventDefault(); fin(null); };
    if (d.open) d.close(); d.showModal();
  });
}
const seguro = (t, boton) => pide(`<p>${H(t)}</p>`, [[boton, true, 'x'], ['Cancelar', null, 's']]);
/** Reduce la foto en el celular: una grande para guardar y una miniatura para las listas. */
function achica(archivo) {
  return new Promise((ok, mal) => {
    const u = URL.createObjectURL(archivo), i = new Image();
    i.onload = () => {
      const hace = (lado, cal) => { const k = Math.min(1, lado / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(i.naturalWidth * k)); c.height = Math.max(1, Math.round(i.naturalHeight * k)); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', cal); };
      try { const g = hace(1280, .74); let m = hace(260, .66); if (m.length > 30000) m = hace(200, .5); URL.revokeObjectURL(u); ok({ g, m }); } catch (e) { mal(e); }
    };
    i.onerror = () => { URL.revokeObjectURL(u); mal(new Error('foto')); };
    i.src = u;
  });
}
