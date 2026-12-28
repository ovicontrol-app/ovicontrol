'use strict';
// Datos en el celular, cola de cambios sin señal y sincronización con el motor.
const DEMO = !window.API_URL;
const D = { A: {}, E: {}, M: {}, J: {} };                       // animales, eventos, movimientos, ajustes
const TB = { A: 'ANIMALES', E: 'EVENTOS', M: 'MOVIMIENTOS', J: 'AJUSTES' };
let ses = null, rev = 0, cola = [], subir = {}, enLinea = true, sincro = false, otra = false, ultima = 0, version = 0, errSubir = '';

const bd = (() => {
  let p; const mem = {};
  const abre = () => p ||= new Promise(ok => {
    try { const r = indexedDB.open('ovicontrol' + (DEMO ? '-demo' : ''), 1); r.onupgradeneeded = () => r.result.createObjectStore('x'); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); } catch { ok(null); }
  });
  const haz = async (modo, f) => { const d = await abre(); return new Promise((ok, mal) => { const t = d.transaction('x', modo), r = f(t.objectStore('x')); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => mal(t.error || new Error('bd')); }); };
  return {
    lee: async k => await abre() ? haz('readonly', s => s.get(k)) : mem[k],
    pon: async (k, v) => { if (await abre()) await haz('readwrite', s => s.put(v, k)); else mem[k] = v; },
    quita: async k => { if (await abre()) await haz('readwrite', s => s.delete(k)); else delete mem[k]; },
    claves: async pre => (await abre() ? await haz('readonly', s => s.getAllKeys()) : Object.keys(mem)).filter(k => String(k).startsWith(pre)),
    limpia: async () => { if (await abre()) await haz('readwrite', s => s.clear()); for (const k in mem) delete mem[k]; }
  };
})();
// Todo lo que cambia junto se guarda junto: así no se pierde un registro si el celular cierra la app.
let guardando = Promise.resolve();
const persiste = () => guardando = guardando.catch(() => {}).then(() => bd.pon('estado', JSON.parse(JSON.stringify({ D, ses, rev, cola, subir: Object.keys(subir) }))));

async function carga() {
  const e = await bd.lee('estado');
  if (e) { Object.assign(D, e.D); ses = e.ses; rev = e.rev || 0; cola = e.cola || []; subir = Object.fromEntries((e.subir || []).map(k => [k, 1])); }
  try { navigator.storage?.persist?.(); } catch { }
}
async function api(a, p = {}, ms = 45000) {
  if (DEMO) return demoApi(a, p);
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try {
    // text/plain evita la consulta previa del navegador, que Apps Script no contesta
    const r = await fetch(window.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ a, token: ses?.token, ...p }), signal: c.signal, redirect: 'follow' });
    const j = JSON.parse(await r.text()); enLinea = true; return j;
  } catch (e) { enLinea = false; throw e; } finally { clearTimeout(t); }
}
const pendientesSubir = () => cola.length + Object.keys(subir).length;

/** Guarda en el celular de inmediato y lo deja en la cola. cambios: [[tabla, id, campos]] */
async function guarda(cambios) {
  const antes = cambios.map(([t, id]) => [t, id, D[t][id]]), largo = cola.length;
  for (const [t, id, p] of cambios) {
    const x = D[t][id];
    D[t][id] = { ...(x || { id, creado: new Date().toISOString(), por: ses?.nombre || '' }), ...p, id };
    cola.push({ n: uid(), t: TB[t], id, p });
  }
  version++;
  try { await persiste(); }
  catch (e) { cola.length = largo; for (const [t, id, x] of antes) if (x) D[t][id] = x; else delete D[t][id]; aviso('El celular no tiene espacio para guardar. Libera memoria y vuelve a intentar.', 8000); throw e; }
  sincroniza();
}
/** foto: {g, m}. Primero se guarda la imagen grande; así nunca queda un registro sin su foto. */
async function guardaFoto(an, fecha, foto, extra = {}) {
  const id = 'f' + uid();
  await bd.pon('foto:' + id, foto.g); subir[id] = 1;
  await guarda([['E', id, { animal: an.id, arete: an.arete, tipo: 'foto', fecha, mini: foto.m, resumen: 'Foto', ...extra }]]);
  return id;
}
function aplica(c) {
  let hay = false;
  for (const t in TB) for (const r of c[TB[t]] || []) {
    let x = r; for (const o of cola) if (o.t === TB[t] && o.id === r.id) x = { ...x, ...o.p };   // lo que falta por subir manda
    D[t][r.id] = x; hay = true;
  }
  return hay;
}
async function sincroniza(manual) {
  if (!ses) return; if (sincro) { otra = true; return; }
  if (!DEMO && navigator.onLine === false) { enLinea = false; pintaEstado(); if (manual) aviso('No hay señal. Se subirá solo cuando vuelva.'); return; }
  sincro = true; pintaEstado(); let hay = false, salio = false;
  try {
    do {
      otra = false; const van = cola.slice(0, 40), r = await api('lote', { desde: rev, ops: van }, 70000);
      if (!r.ok) { if (r.error === 'sesion') { salio = true; break; } throw new Error(r.error); }
      const ya = new Set(van.map(o => o.n)); cola = cola.filter(o => !ya.has(o.n));
      for (const m of r.malos || []) { const o = van.find(o => o.n === m.n); errSubir = 'Un registro no se pudo guardar en la hoja (' + m.error + '). Avísale a quien te da soporte.'; console.error('Rechazado', o, m.error); }
      if (aplica(r.cambios)) { hay = true; version++; } rev = r.rev; await persiste();
      if (cola.length) { otra = true; continue; }
      for (const id of Object.keys(subir)) {
        const g = await bd.lee('foto:' + id), e = D.E[id];
        if (!g || !e || e.borrado) { delete subir[id]; continue; }
        const f = await api('foto', { id, b64: g.slice(g.indexOf(',') + 1) }, 90000);
        if (f.ok || f.error === 'foto') { delete subir[id]; if (f.ok) D.E[id].archivo = f.archivo; else errSubir = 'Una foto no se pudo subir. Vuelve a tomarla.'; await persiste(); pintaEstado(); } else throw new Error(f.error);
        if (cola.length) { otra = true; break; }
      }
    } while (otra);
    ultima = Date.now(); if (manual) aviso('Todo está al día.');
  } catch (e) { console.warn('Sincronización', e); if (manual) aviso('No se pudo conectar. Lo anotado sigue guardado en el celular.'); }
  sincro = false;
  if (salio) { ses.vencida = true; await persiste(); pinta(true); return; }
  pintaEstado(); if (hay) alLlegar();
}
/** Foto grande: del celular si está; si no, de Drive. */
async function fotoGrande(id) {
  const g = await bd.lee('foto:' + id); if (g) return g;
  const r = await api('verfoto', { id }, 60000); if (!r.ok) throw new Error(r.error);
  const u = 'data:image/jpeg;base64,' + r.b64;
  // Guarda solo las 40 más recientes para no llenar el celular; las que faltan por subir no se tocan
  try { await bd.pon('foto:' + id, u); const k = (await bd.claves('foto:')).filter(x => !subir[x.slice(5)]); if (k.length > 40) await bd.quita(k.find(x => x !== 'foto:' + id)); } catch { }
  return u;
}
async function entrar(usuario, clave) {
  const u = usuario.trim().toLowerCase();
  if (ses?.vencida && pendientesSubir() && ses.usuario !== u) return 'Hay registros sin subir de ' + ses.nombre + '. Primero debe entrar ' + ses.nombre + '.';
  let r; try { r = await api('entrar', { usuario: u, clave, token: undefined }); } catch { return 'No se pudo conectar. Revisa tu señal e intenta otra vez.'; }
  if (!r.ok) return r.error === 'espera' ? 'Demasiados intentos. Espera 10 minutos.' : r.error === 'clave' ? 'El usuario o la clave no coinciden.' : 'El motor no contestó bien. Intenta de nuevo.';
  ses = { token: r.token, usuario: r.usuario, nombre: r.nombre, rol: r.rol, visto: ses?.usuario === r.usuario ? ses.visto : '' };
  await persiste(); sincroniza(); return '';
}
async function salir() {
  try { if (!DEMO) await api('salir', {}, 8000); } catch { }
  await guardando.catch(() => {}); await bd.limpia(); location.reload();
}
