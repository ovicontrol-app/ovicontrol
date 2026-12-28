'use strict';
// Cuentas del rebaño: preñez, pendientes, avance de peso, dinero.
const BASE = { gestacion: 150, vacuna: 15, lugar: 7, arete: 45, destMin: 75, destMax: 90, comprador: 'siempre' };
const aj = () => ({ ...BASE, ...(D.J.ajustes || {}) });
const vivos = o => Object.values(o).filter(x => !x.borrado);
const an = id => D.A[id] && !D.A[id].borrado ? D.A[id] : null;
const TIPO = { borrega: 'Borrega', engorda: 'Engorda', semental: 'Semental', cria: 'Cría' };
const EV = { cruza: 'Cruza', parto: 'Parto', peso: 'Peso', enfermedad: 'Enfermedad', medicina: 'Medicina', vacuna: 'Vacuna', destete: 'Destete', arete: 'Arete', nota: 'Nota', foto: 'Foto', baja: 'Baja' };
let memo = { v: -1 };
// Índices que se rehacen solo cuando cambian los datos
function ix() {
  if (memo.v === version) return memo;
  const ev = {}; for (const e of vivos(D.E)) (ev[e.animal] ||= []).push(e);
  for (const k in ev) ev[k].sort((a, b) => (b.fecha || '').localeCompare(a.fecha || '') || (b.creado || '').localeCompare(a.creado || ''));
  const orden = (a, b) => AR(a.arete).localeCompare(AR(b.arete), 'es', { numeric: true });
  const todos = vivos(D.A).sort(orden);
  return memo = { v: version, ev, todos, activos: todos.filter(a => (a.estado || 'activo') === 'activo'), movs: vivos(D.M).sort((a, b) => (b.fecha || '').localeCompare(a.fecha || '') || (b.creado || '').localeCompare(a.creado || '')) };
}
const activos = t => ix().activos.filter(a => !t || a.tipo === t);
const evs = (id, t) => (ix().ev[id] || []).filter(e => !t || e.tipo === t);
const porArete = (n, salvo) => ix().activos.find(a => AR(a.arete) === AR(n) && a.id !== salvo);
const nombre = a => a ? (a.tipo === 'borrega' ? 'Borrega ' : a.tipo === 'cria' ? 'Cría ' : a.tipo === 'semental' ? 'Semental ' : 'Borrego ') + a.arete : 'Animal';
const crias = id => ix().todos.filter(a => a.madre === id);
const repetidos = () => { const c = {}; for (const a of activos()) (c[AR(a.arete)] ||= []).push(a); return Object.values(c).filter(l => l.length > 1).map(l => l[0].arete); };

function partos(b) {
  const p = evs(b.id, 'parto'), c = p.flatMap(e => e.crias || []);
  return { n: p.length + (Number(b.partosPrevios) || 0), crias: c.length, vivas: c.filter(x => x.viva !== false).length, ult: p[0]?.fecha || '' };
}
function prenez(b) {
  if (b.tipo !== 'borrega') return null;
  const c = evs(b.id, 'cruza')[0]; if (!c || !esF(c.fecha) || c.resultado === 'fallo') return null;
  if (evs(b.id, 'parto').some(p => p.fecha > c.fecha)) return null;
  return { c, ...fechasParto(c.fecha) };
}
function fechasParto(f) {
  const a = aj(), parto = mas(f, a.gestacion);
  return { parto, de: mas(parto, -5), a: mas(parto, 5), calor1: mas(f, 14), calor2: mas(f, 19), vacuna: mas(parto, -a.vacuna), lugar: mas(parto, -a.lugar) };
}
const pesos = id => evs(id).filter(e => Number(e.kg) > 0 && esF(e.fecha)).reverse();   // del más viejo al más nuevo
function avance(id) {
  const p = pesos(id); if (!p.length) return null;
  const u = p.at(-1), r = { u, n: p.length };
  // Ganancia de los últimos 60 días; así no la infla ni la frena lo de hace meses
  const b = p.find(x => dias(x.fecha, u.fecha) <= 60 && x.fecha < u.fecha) || p.filter(x => x.fecha < u.fecha).at(-1);
  if (b) { r.dif = u.kg - b.kg; r.dias = dias(b.fecha, u.fecha); r.gdia = r.dif / r.dias * 1000; }
  return r;
}
const mediana = l => { l = [...l].sort((a, b) => a - b); return l.length ? (l[(l.length - 1) >> 1] + l[l.length >> 1]) / 2 : 0; };
function lentos() {
  const l = activos('engorda').map(a => [a.id, avance(a.id)?.gdia]).filter(x => x[1] !== undefined); if (l.length < 3) return new Set(l.filter(x => x[1] <= 0).map(x => x[0]));
  const m = mediana(l.map(x => x[1])); return new Set(l.filter(x => x[1] <= 0 || x[1] < m * .7).map(x => x[0]));
}
/** Días de espera de un medicamento antes de vender o consumir. */
function espera(id) {
  const h = evs(id).filter(e => (e.tipo === 'medicina' || e.tipo === 'vacuna') && Number(e.retiro) > 0 && esF(e.fecha)).map(e => ({ e, hasta: mas(e.fecha, (Number(e.dias) || 1) - 1 + Number(e.retiro)) })).filter(x => x.hasta >= hoy()).sort((a, b) => b.hasta.localeCompare(a.hasta));
  return h[0] || null;
}
/** Todo lo que toca hacer hasta dentro de n días, incluido lo atrasado. */
function pendientes(n = 7) {
  const h = hoy(), lim = mas(h, n), a = aj(), L = [];
  const pon = (an, k, fecha, t, sub, rojo, ref, desde) => { if ((desde || fecha) <= lim) L.push({ an, k, fecha, t, sub, rojo: !!rojo, ref, desde: desde || fecha }); };
  for (const x of activos()) {
    const p = prenez(x);
    if (p) {
      if (!p.c.resultado) pon(x, 'calor', p.calor2, 'revisar si volvió a entrar en calor', 'Entre el ' + fe(p.calor1, 1) + ' y el ' + fe(p.calor2, 1), h > p.calor2, p.c, p.calor1);
      if (p.c.vacuna !== 'omitida' && !evs(x.id, 'vacuna').some(e => e.fecha >= mas(p.vacuna, -30) && e.fecha <= mas(p.parto, 5))) pon(x, 'vacparto', p.vacuna, 'vacuna antes del parto', pl(a.vacuna, 'día', 'días') + ' antes de parir', h > p.vacuna, p.c);
      if (!p.c.lugar) pon(x, 'lugar', p.lugar, 'preparar el lugar del parto', 'Pare cerca del ' + fe(p.parto, 1), h > p.lugar, p.c);
      pon(x, 'parto', p.parto, h > p.a ? '¿ya parió?' : 'parto cercano', 'Entre el ' + fe(p.de, 1) + ' y el ' + fe(p.a, 1), h >= p.de, p.c, p.de);
    }
    if (x.tipo === 'cria' && esF(x.nacimiento)) {
      if (x.sinArete) pon(x, 'arete', mas(x.nacimiento, a.arete), 'toca aretar', 'Cumple ' + pl(a.arete, 'día', 'días'), h > mas(x.nacimiento, a.arete + 15));
      const d1 = mas(x.nacimiento, a.destMin), d2 = mas(x.nacimiento, a.destMax);
      pon(x, 'destete', d2, 'destete', 'Entre el ' + fe(d1, 1) + ' y el ' + fe(d2, 1), h >= d2, null, d1);
    }
    const vistas = new Set();
    for (const v of evs(x.id, 'vacuna')) { const k = AR(v.que); if (vistas.has(k)) continue; vistas.add(k); if (esF(v.proxima)) pon(x, 'vacuna', v.proxima, 'vacuna ' + v.que, 'Próxima aplicación', h > v.proxima, v); }
  }
  return L.sort((p, q) => q.rojo - p.rojo || p.fecha.localeCompare(q.fecha) || AR(p.an.arete).localeCompare(AR(q.an.arete), 'es', { numeric: true }));
}
/** Primera clave libre para una cría sin arete: 3-A, 3-B… */
function claveCria(madre, usadas = []) {
  const ya = new Set([...ix().activos.map(a => AR(a.arete)), ...usadas.map(AR)]);
  for (let i = 0; i < 700; i++) { const l = i < 26 ? String.fromCharCode(65 + i) : String.fromCharCode(64 + Math.floor(i / 26)) + String.fromCharCode(65 + i % 26), k = AR(madre) + '-' + l; if (!ya.has(k)) return k; }
}
const titulo = e => ({ cruza: 'Cruza' + (e.resultado === 'fallo' ? ' (no quedó)' : ''), parto: 'Parto: ' + pl((e.crias || []).length, 'cría', 'crías'), peso: e.nac ? 'Peso al nacer: ' + kg(e.kg) : 'Peso: ' + kg(e.kg), enfermedad: e.que, medicina: e.que, vacuna: 'Vacuna: ' + e.que, destete: 'Destete' + (e.kg ? ': ' + kg(e.kg) : ''), arete: 'Arete nuevo: ' + e.nuevo, nota: 'Nota', foto: 'Foto', baja: 'Baja: ' + (e.causa || '') })[e.tipo] || e.tipo;
const criaTxt = c => (c.clave ? c.clave + ' ' : '') + (c.sexo === 'macho' ? 'macho' : c.sexo === 'hembra' ? 'hembra' : 'cría') + (c.kg ? ', ' + kg(c.kg) : '') + (c.viva === false ? ' (no vivió)' : '');
const detalle = e => [e.tipo === 'cruza' && e.semental ? 'Con el semental ' + e.semental : '', ...(e.crias || []).map(criaTxt), e.para ? 'Para: ' + e.para : '', e.dosis ? 'Dosis: ' + e.dosis : '', Number(e.dias) > 1 ? 'Durante ' + e.dias + ' días' : '', Number(e.retiro) > 0 ? 'Espera antes de vender: ' + pl(+e.retiro, 'día', 'días') : '', e.proxima ? 'Próxima: ' + fe(e.proxima) : '', e.tipo === 'enfermedad' ? (e.atendida ? 'Atendida' : 'En tratamiento') : '', e.destino ? 'Pasó a ' + (e.destino === 'borrega' ? 'borregas' : e.destino === 'semental' ? 'semental' : 'engorda') : '', e.nota].filter(Boolean).join('\n');
const pesoCerca = (id, f) => { const p = pesos(id).map(x => ({ x, d: Math.abs(dias(x.fecha, f)) })).filter(x => x.d <= 10).sort((a, b) => a.d - b.d)[0]; return p ? p.x.kg : null; };
const mini = a => { const f = evs(a.id, 'foto').find(e => e.mini && !e.lesion); return f || null; };
const suma = l => l.reduce((s, x) => s + (Number(x) || 0), 0);
const gastos = p => ix().movs.filter(m => m.tipo === 'gasto' && (m.fecha || '').startsWith(p));
const ventas = p => ix().movs.filter(m => m.tipo === 'venta' && (m.fecha || '').startsWith(p));
const porCat = l => { const c = {}; for (const m of l) c[m.categoria || 'Otro'] = (c[m.categoria || 'Otro'] || 0) + (+m.monto || 0); return Object.entries(c).sort((a, b) => b[1] - a[1]); };
function actividad(n = 60) {
  const L = [];
  for (const e of vivos(D.E)) if (e.tipo !== 'foto' && !e.auto) L.push({ c: e.creado, por: e.por, t: nombre(D.A[e.animal]) + ': ' + titulo(e).replace(/^./, m => m.toLowerCase()), an: e.animal });
  for (const e of vivos(D.E)) if (e.tipo === 'foto' && !e.ref) L.push({ c: e.creado, por: e.por, t: nombre(D.A[e.animal]) + ': foto nueva', an: e.animal });
  for (const m of vivos(D.M)) if (!m.auto) L.push({ c: m.creado, por: m.por, t: m.tipo === 'venta' ? 'Venta: ' + nombre(D.A[m.animal]) + ', ' + $$(m.monto) : 'Gasto: ' + (m.concepto || m.categoria) + ', ' + $$(m.monto) });
  for (const a of vivos(D.A)) if (!a.auto) L.push({ c: a.creado, por: a.por, t: 'Registro nuevo: ' + nombre(a).toLowerCase(), an: a.id });
  return L.sort((a, b) => (b.c || '').localeCompare(a.c || '')).slice(0, n);
}
const nuevos = () => actividad(200).filter(x => x.por && x.por !== ses?.nombre && x.c > (ses?.visto || '')).length;
