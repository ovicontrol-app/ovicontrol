'use strict';
// Pantallas. V = vista actual, F = formulario abierto.
let V = { v: 'inicio' }, F = null, pila = [], faltaPintar = false;
const IC = { inicio: 'M3 11l9-8 9 8v10h-6v-6H9v6H3z', borregas: 'M10 3.6a2.8 2.8 0 0 1 4 0l5.5 7.4a2 2 0 0 1 .5 1.300V19a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6.700a2 2 0 0 1 .5-1.300zM12 7h.01', borregos: 'M4 20h16M6 20l2-11h8l2 11M9 9a3 3 0 1 1 6 0', crias: 'M12 21c-5-3-8-6-8-10a4 4 0 0 1 8-2 4 4 0 0 1 8 2c0 4-3 7-8 10z', analisis: 'M4 20V10M10 20V4M16 20v-7M21 20H3' };
const NOM = { inicio: 'Inicio', borregas: 'Borregas', borregos: 'Borregos', crias: 'Crías', analisis: 'Análisis' };
const nav = a => `<nav aria-label="Secciones">${Object.keys(IC).map(k => `<button data-ir="${k}" ${k === a ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>${NOM[k]}</button>`).join('')}</nav>`;
const cab = (t, sub = '', volver) => `<header class="${volver ? 'c' : ''}">${volver ? '<button class="volver" data-a="volver"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5M11 5l-7 7 7 7"/></svg>Volver</button>' : ''}<h1>${H(t)}</h1>${sub ? `<div class="sub">${sub}</div>` : ''}</header>`;
const SH = 'M60 11 A25 25 0 0 1 100 11 C104 15 106 20 109 25 L153 86 Q158 93 158 101 V165 Q158 177 146 177 H14 Q2 177 2 165 V101 Q2 93 7 86 L51 25 C54 20 56 15 60 11 Z';
const arete = (n, sub = '', c = '', at = '') => `<${at ? 'button' : 'div'} class="t ${c}" ${at}><svg viewBox="0 -9 160 188" aria-hidden="true"><path d="${SH}" fill="#D6A400"/><path d="${SH}" fill="#FFD21F" transform="translate(0 -4)"/><circle cx="80" cy="25" r="18" fill="#E9B900"/><circle cx="80" cy="23.500" r="16" fill="#FFDD55"/><circle cx="80" cy="24" r="8.500" fill="#fff" stroke="#B88D00" stroke-width="2.500"/></svg><b class="${String(n).length > 3 ? 'l' : ''}">${H(n)}</b>${sub ? `<span>${H(sub)}</span>` : ''}</${at ? 'button' : 'div'}>`;
const foto = (f, alto, at = '') => `<${at ? 'button' : 'div'} class="foto" style="height:${alto}px" ${at}>${f ? `<img src="${H(f.mini || f)}" alt="Foto del ${H(fe(f.fecha))}">` : '<img class="logo" src="logo.svg" alt="Sin foto">'}</${at ? 'button' : 'div'}>`;
const st = (n, l, y) => `<div class="st ${y ? 'y' : ''}"><b>${n}</b>${l}</div>`;
const barra = (l, v, w) => `<div class="barra"><span>${H(l)}</span><b>${H(v)}</b><i style="--w:${Math.max(0, Math.min(100, w))}%"></i></div>`;
const cols = l => { const m = Math.max(1, ...l.map(x => x[1])); return `<div class="cols">${l.map(([a, v, t]) => `<div><b>${v ? H(t ?? v) : ''}</b><i style="--h:${v ? Math.max(3, v / m * 90) : 0}px"></i>${H(a)}</div>`).join('')}</div>`; };
const chips = (n, ops, v) => `<div class="ch" role="group">${ops.map(([k, t]) => `<button type="button" data-chip="${n}" data-v="${H(k)}" aria-pressed="${String(k) === String(v)}">${H(t)}</button>`).join('')}</div>`;
const vacio = (t, x = '') => `<div class="vacio">${t}${x}</div>`;
const calBtn = (t, f) => `<button class="b s m" data-cal="${H(t)}" data-f="${f}">Agregar al calendario</button>`;

function estadoTxt() {
  const n = pendientesSubir();
  if (errSubir) return `<div class="caja rj"><b>Revisa esto.</b> ${H(errSubir)} <button class="b s m" data-a="visto">Entendido</button></div>`;
  if (n) return `<div class="caja" id="est"><b>${pl(n, 'registro', 'registros')} por subir.</b> ${sincro ? 'Subiendo…' : enLinea ? 'Se suben solos con la app abierta.' : 'No hay señal. Se suben solos al volver, con la app abierta.'}</div>`;
  if (!enLinea && !DEMO) return '<div class="caja" id="est"><b>Sin señal.</b> Puedes seguir anotando; se guarda en este celular.</div>';
  return '';
}
function pintaEstado() { const e = $('estado'); if (e) e.innerHTML = estadoTxt(); const s = $('sincr'); if (s) s.textContent = sincTxt(); }
const sincTxt = () => DEMO ? 'Modo de prueba: nada sale de este celular.' : sincro ? 'Sincronizando…' : (pendientesSubir() ? pl(pendientesSubir(), 'registro', 'registros') + ' por subir. ' : 'Todo subido. ') + (ultima ? 'Última vez: ' + hora(ultima) : '');

const P = {
  inicio() {
    const L = pendientes(7), n = nuevos(), r = repetidos(), t = activos(), L2 = actividad(4);
    return `<header class="fila"><div><h1>Hola, ${H(ses.nombre)}</h1><div class="sub">${pl(t.length, 'animal', 'animales')} en el rebaño</div></div><button class="yo" data-a="menu" aria-label="Mi cuenta">${H(ses.nombre.trim()[0] || '?').toUpperCase()}</button></header>` + `<main><div id="estado">${estadoTxt()}</div>
    ${DEMO ? '<div class="caja y"><b>Versión de prueba.</b> Los datos son de ejemplo. Puedes anotar y borrar lo que quieras.</div>' : ''}
    ${r.length ? `<div class="caja rj"><b>Arete repetido:</b> ${H(r.join(', '))}. Corrige el número en uno de los animales.</div>` : ''}
    ${n ? `<button class="b y" data-ir="actividad">${pl(n, 'registro nuevo', 'registros nuevos')} de la otra persona</button>` : ''}
    ${t.length ? `<div class="r2"><button class="b" data-ir="buscar">Anotar</button><button class="b" data-form="alta">Registrar animal</button></div><h2>Pendientes de la semana</h2><div class="li">${L.slice(0, 6).map(filaPend).join('') || '<div>No hay nada pendiente esta semana.</div>'}</div><button class="b s" data-ir="pendientes">Ver todos los pendientes</button>` : vacio('<h2>Empieza con el primer animal</h2><p>Registra el arete, la foto y el peso. Lo que falte se llena después.</p>', '<button class="b" data-form="alta">Registrar animal</button>')}
    <div class="r2"><button class="caja y b" data-ir="borregas" style="display:block;text-align:left"><span class="g" style="font-size:21px">Borregas</span><br><span style="font-weight:400;font-size:14px">${pl(activos('borrega').length, 'hembra', 'hembras')}</span></button>
    <button class="caja y b" data-ir="borregos" style="display:block;text-align:left"><span class="g" style="font-size:21px">Borregos</span><br><span style="font-weight:400;font-size:14px">${activos('engorda').length} en engorda, ${pl(activos('semental').length, 'semental', 'sementales')}</span></button>
    <button class="b s" data-ir="crias" style="display:block;text-align:left"><span class="g" style="font-size:21px">Crías y destetes</span><br><span style="font-weight:400;font-size:14px">${pl(activos('cria').length, 'cría', 'crías')}</span></button>
    <button class="b s" data-ir="dinero" style="display:block;text-align:left"><span class="g" style="font-size:21px">Gastos y ventas</span><br><span style="font-weight:400;font-size:14px">${MESL[+hoy().slice(5, 7) - 1].replace(/^./, m => m.toUpperCase())}</span></button></div>
    ${L2.length ? `<h2>Actividad reciente</h2><div class="li">${L2.map(filaAct).join('')}</div><button class="b s" data-ir="actividad">Ver toda la actividad</button>` : ''}
    <button class="b s linea" data-ir="ajustes">Manejo del rebaño</button></main>` + nav('inicio');
  },
  pendientes() {
    const L = pendientes(60);
    return cab('Pendientes', 'Lo atrasado y los próximos 60 días', 1) + `<main>${L.map(p => `<div class="caja ${p.rojo ? 'rj' : ''}"><div class="fila"><b>${H(nombre(p.an))}: ${H(p.t)}</b><span>${fe(p.fecha, 1)}</span></div><div>${H(p.sub)}</div><div class="ch" style="margin-top:9px">${accPend(p)}</div></div>`).join('') || vacio('<p>No hay nada pendiente.</p>')}</main>` + nav('inicio');
  },
  actividad() {
    const h = actividad(80).map(x => filaAct(x, V.visto ?? '')).join('');
    return cab('Actividad', 'Qué se anotó, quién y a qué hora', 1) + `<main><div class="li">${h || '<div>Todavía no hay nada.</div>'}</div></main>` + nav('inicio');
  },
  buscar() {
    return cab('Anotar', 'Busca el animal por su arete', 1) + `<main><label class="c">Número de arete<input id="q" type="search" autocomplete="off" placeholder="Ejemplo: 3" value="${H(V.q)}"></label><div id="lista">${listaB()}</div><button class="b s" data-form="gasto">Anotar gasto</button><button class="b s" data-form="venta">Anotar venta</button></main>` + nav('inicio');
  },
  borregas() {
    const f = V.f || 'todas';
    return cab('Borregas', pl(activos('borrega').length, 'hembra', 'hembras') + ' en el rebaño') + `<main><label class="c">Buscar por número de arete<input id="q" type="search" inputmode="text" autocomplete="off" placeholder="Ejemplo: 3" value="${H(V.q)}"></label>
    ${chips('f', [['todas', 'Todas'], ['cargadas', 'Cargadas'], ['crias', 'Con crías']], f)}<div id="lista">${listaB()}</div><button class="b" data-form="alta" data-tipo="borrega">Registrar animal</button><button class="b s" data-ir="bajas">Vendidos y bajas</button></main>` + nav('borregas');
  },
  borregos() {
    const f = V.f || 'engorda', L = activos(f), le = lentos();
    return cab('Borregos', activos('engorda').length + ' en engorda, ' + pl(activos('semental').length, 'semental', 'sementales')) + `<main>${chips('f', [['engorda', 'Engorda'], ['semental', 'Semental']], f)}
    <div class="li">${L.map(a => { const v = avance(a.id), r = le.has(a.id); return `<button data-an="${a.id}"><span style="width:62px;flex:none">${arete(a.arete, '', 'p')}</span><span style="flex:1"><b style="font-size:18px">${v ? kg(v.u.kg) : 'Sin peso'}</b><span class="d ${r ? 'rojo' : ''}">${v?.gdia !== undefined ? Math.round(v.gdia) + ' g por día' : v ? 'Falta otro peso para comparar' : ''}</span></span>${v?.gdia !== undefined && f === 'engorda' ? `<span class="f ${r ? 'rojo' : 'verde'}">${r ? 'Va lento' : 'Va bien'}</span>` : ''}</button>`; }).join('') || '<div>Todavía no hay ninguno aquí.</div>'}</div>
    <div class="r2"><button class="b s" data-form="alta" data-tipo="${f}">Registrar animal</button><button class="b" data-form="venta">Vender</button></div><button class="b s" data-ir="bajas">Vendidos y bajas</button></main>` + nav('borregos');
  },
  crias() {
    const f = V.f || 'mama', a = aj(), y = hoy().slice(0, 4), des = vivos(D.E).filter(e => e.tipo === 'destete' && (e.fecha || '').startsWith(y));
    const L = activos('cria'), M = MES.map((m, i) => [m, des.filter(e => +e.fecha.slice(5, 7) === i + 1).length]);
    const D2 = vivos(D.E).filter(e => e.tipo === 'destete' && an(e.animal)).sort((p, q) => q.fecha.localeCompare(p.fecha));
    return cab('Crías y destetes', pl(L.length, 'cría', 'crías')) + `<main>${chips('f', [['mama', 'Con su mamá'], ['dest', 'Destetadas']], f)}
    <div class="li">${f === 'mama' ? L.map(x => { const n = evs(x.id, 'peso').find(e => e.nac), falta = x.sinArete && esF(x.nacimiento); return `<button data-an="${x.id}"><span><b>${H(x.arete)}, ${H(x.sexo || 'sin sexo')}</b><span class="d">${esF(x.nacimiento) ? 'Nació el ' + fe(x.nacimiento, 1) + ', ' + edad(x.nacimiento) : 'Sin fecha de nacimiento'}${n ? ', ' + kg(n.kg) : ''}</span></span><span class="f">${falta ? 'Aretar el ' + fe(mas(x.nacimiento, a.arete), 1) : esF(x.nacimiento) ? 'Destete<br>' + fe(mas(x.nacimiento, a.destMin), 1) + ' al ' + fe(mas(x.nacimiento, a.destMax), 1) : ''}</span></button>`; }).join('') || '<div>No hay crías con su mamá.</div>' : D2.slice(0, 40).map(e => `<button data-an="${e.animal}"><span><b>${H(nombre(D.A[e.animal]))}</b><span class="d">${H(detalle(e))}</span></span><span class="f">${fe(e.fecha, 1)}${e.kg ? '<br>' + kg(e.kg) : ''}</span></button>`).join('') || '<div>Todavía no hay destetes.</div>'}</div>
    <h2>${pl(des.length, 'destete', 'destetes')} en ${y}</h2>${cols(M)}<button class="b s" data-form="alta" data-tipo="cria">Registrar cría</button></main>` + nav('crias');
  },
  animal() {
    const a = an(V.id); if (!a) return cab('Animal', '', 1) + '<main><p>Este registro ya no existe.</p></main>';
    const act = (a.estado || 'activo') === 'activo', p = prenez(a), s = partos(a), av = avance(a.id), ma = an(a.madre), E = evs(a.id).filter(e => e.tipo !== 'foto'), H1 = crias(a.id), w = espera(a.id), m = mini(a), v = vivos(D.M).find(x => x.tipo === 'venta' && x.animal === a.id), ps = pesos(a.id);
    const ops = [...(a.tipo === 'borrega' ? [['cruza', 'Cruza'], ['parto', 'Parto']] : []), ...(a.tipo === 'cria' ? [[...(a.sinArete ? ['arete', 'Poner arete'] : ['arete', 'Cambiar arete'])], ['destete', 'Destete']] : []), ['peso', 'Peso'], ['enfermedad', 'Enfermedad'], ['medicina', 'Medicina'], ['vacuna', 'Vacuna'], ['nota', 'Nota']];
    return cab(nombre(a), [a.raza, esF(a.nacimiento) ? 'nació ' + (a.aprox ? 'cerca del ' : 'el ') + fe(a.nacimiento) + (act ? ', ' + edad(a.nacimiento) : '') : ''].filter(Boolean).map(H).join(', ').replace(/^./, x => x.toUpperCase()), 1) + `<main><div style="display:grid;grid-template-columns:104px 1fr;gap:14px;align-items:center">${arete(a.arete, a.sexo === 'macho' ? 'Macho' : 'Hembra', act ? '' : 'off')}${foto(m, 140, `data-ir="fotos" data-id="${a.id}" aria-label="Ver fotos"`)}</div>
    ${act ? '' : `<div class="caja"><b>${a.estado === 'vendido' ? 'Vendido' : 'Baja'}</b> el ${fe(a.salida)}${v ? ' a ' + H(v.comprador || 'comprador sin nombre') + ', ' + (v.kilos ? kg(v.kilos) + ', ' : '') + $$(v.monto) : ''}</div>`}
    ${w && act ? `<div class="caja rj"><b>No vender para consumo hasta el ${fe(mas(w.hasta, 1))}.</b> Espera por ${H(w.e.que)}.</div>` : ''}
    ${p && act ? `<div class="caja y"><b>Parto probable</b><div class="g">${+p.parto.slice(8)} de ${MESL[+p.parto.slice(5, 7) - 1]}</div>Entre el ${fe(p.de, 1)} y el ${fe(p.a, 1)}. Vacuna: ${fe(p.vacuna, 1)}.<div class="ch" style="margin-top:9px">${calBtn('Parto probable de la borrega ' + a.arete, p.parto)}${calBtn('Vacuna antes del parto, borrega ' + a.arete, p.vacuna).replace('Agregar al calendario', 'Vacuna al calendario')}</div></div>` : ''}
    <div class="r3">${a.tipo === 'borrega' ? st(s.n, s.n === 1 ? 'parto' : 'partos') + st(s.crias, s.crias === s.vivas ? (s.crias === 1 ? 'cría' : 'crías') : `crías, ${s.vivas} vivas`) : st(av?.gdia !== undefined ? Math.round(av.gdia) + ' g' : '—', 'por día') + st(esF(a.nacimiento) ? edad(a.nacimiento, act ? undefined : a.salida) : '—', 'de edad')}${st(av ? kg(av.u.kg) : '—', av ? 'el ' + fe(av.u.fecha, 1) : 'sin peso')}</div>
    ${ma ? `<button class="b s" data-an="${ma.id}">Su mamá: ${H(ma.arete)}</button>` : a.madreTxt ? `<p>Su mamá: ${H(a.madreTxt)}</p>` : ''}
    ${act ? `<h2>Anotar</h2><div class="r3">${ops.map(([k, t]) => `<button class="b s" style="padding:8px 4px" data-form="${k}" data-id="${a.id}">${t}</button>`).join('')}</div>` : ''}
    <div class="r2"><button class="b" data-ir="fotos" data-id="${a.id}">Fotos</button><button class="b" data-ir="ficha" data-id="${a.id}">Ficha en PDF</button></div>
    ${ps.length > 1 ? '<h2>Peso</h2>' + curva(ps) : ''}
    <h2>Historial</h2><div class="li">${E.map(e => `<button data-ev="${e.id}"><span><b class="${e.tipo === 'enfermedad' && !e.atendida ? 'rojo' : ''}">${H(titulo(e))}</b><span class="d">${H([detalle(e), e.por ? 'Anotó ' + e.por : ''].filter(Boolean).join('\n'))}</span></span><span class="f">${fe(e.fecha)}</span></button>`).join('') || '<div>Todavía no hay nada anotado.</div>'}</div>
    ${H1.length ? `<h2>Sus crías</h2><div class="r4">${H1.map(x => arete(x.arete, '', 'p ' + ((x.estado || 'activo') === 'activo' ? '' : 'off'), `data-an="${x.id}"`)).join('')}</div>` : ''}
    ${a.notas ? `<div class="caja"><b>Señas o notas</b><br>${H(a.notas)}</div>` : ''}
    <button class="b s" data-form="alta" data-id="${a.id}">Editar datos</button>${act ? `<div class="r2"><button class="b s" data-form="venta" data-id="${a.id}">Vender</button><button class="b s" data-form="baja" data-id="${a.id}">Dar de baja</button></div>` : `<button class="b s" data-a="regresar">Regresar al rebaño</button>`}</main>` + nav(a.tipo === 'borrega' ? 'borregas' : a.tipo === 'cria' ? 'crias' : 'borregos');
  },
  fotos() {
    const a = an(V.id); if (!a) return P.animal(); const L = evs(a.id, 'foto').filter(f => f.mini).reverse(), i = V.i ?? 0, j = V.j ?? L.length - 1;
    const sel = (n, v) => `<select data-foto="${n}" aria-label="Elegir foto">${L.map((f, k) => `<option value="${k}" ${k === v ? 'selected' : ''}>${fe(f.fecha)}</option>`).join('')}</select>`;
    const p1 = L[i] && pesoCerca(a.id, L[i].fecha), p2 = L[j] && pesoCerca(a.id, L[j].fecha), d = L.length > 1 ? dias(L[i].fecha, L[j].fecha) : 0;
    return cab('Fotos', H(nombre(a)), 1) + `<main>${L.length > 1 ? `<h2>Antes y después</h2><div class="r2"><div>${foto(L[i], 170, `data-ver="${L[i].id}"`)}<div style="margin-top:8px">${sel('i', i)}<b>${p1 ? kg(p1) : 'Sin peso cercano'}</b></div></div><div>${foto(L[j], 170, `data-ver="${L[j].id}"`)}<div style="margin-top:8px">${sel('j', j)}<b>${p2 ? kg(p2) : 'Sin peso cercano'}</b></div></div></div>${p1 && p2 && d > 0 ? `<div class="caja y"><b>${p2 >= p1 ? 'Subió' : 'Bajó'} ${kg(Math.round(Math.abs(p2 - p1) * 10) / 10)} en ${pl(d, 'día', 'días')}</b></div>` : ''}` : ''}
    <div class="k">Agregar foto</div>${bfoto('tomar')}
    ${L.length ? `<h2>Todas sus fotos</h2><div class="r3">${[...L].reverse().map(f => `<div style="font-size:13px;text-align:center">${foto(f, 104, `data-ver="${f.id}"`)}${fe(f.fecha, 1)}${f.lesion ? ', lesión' : ''}${subir[f.id] ? '<br>Por subir' : ''}</div>`).join('')}</div>` : vacio('<p>Todavía no tiene fotos.</p>')}
    <p class="nota">Tómala siempre de lado, a la misma distancia y el mismo día que lo pesas. Así se nota el cambio.</p></main>` + nav(a.tipo === 'borrega' ? 'borregas' : a.tipo === 'cria' ? 'crias' : 'borregos');
  },
  dinero() {
    const m = V.m || hoy().slice(0, 7), G = gastos(m), Ve = ventas(m), g = suma(G.map(x => x.monto)), v = suma(Ve.map(x => x.monto));
    const ms = [...new Set([hoy().slice(0, 7), m, ...ix().movs.map(x => (x.fecha || '').slice(0, 7))])].filter(Boolean).sort().reverse();
    return cab('Gastos y ventas', '', 1) + `<main><select data-mes aria-label="Mes">${ms.map(k => `<option value="${k}" ${k === m ? 'selected' : ''}>${MESL[+k.slice(5) - 1].replace(/^./, x => x.toUpperCase())} ${k.slice(0, 4)}</option>`).join('')}</select>
    <div class="r3">${st($$(g), 'gastado')}${st($$(v), 'vendido')}${st($$(Math.abs(v - g)), v >= g ? 'a favor' : 'de más en gastos', v >= g)}</div><div class="r2"><button class="b s" data-form="gasto">Anotar gasto</button><button class="b" data-form="venta">Anotar venta</button></div>
    <h2>Ventas</h2><div class="li">${Ve.map(x => `<button data-mov="${x.id}"><span><b>${H(D.A[x.animal] ? nombre(D.A[x.animal]) : 'Animal ' + x.arete)}</b><span class="d">${H([fe(x.fecha, 1), x.kilos ? kg(x.kilos) : '', x.precioKg ? 'a ' + $$(x.precioKg) + ' por kilo' : '', x.comprador].filter(Boolean).join(', '))}</span></span><span class="f">${$$(x.monto)}</span></button>`).join('') || '<div>Sin ventas este mes.</div>'}</div>
    <h2>Gastos</h2><div class="li">${G.map(x => `<button data-mov="${x.id}"><span><b>${H(x.concepto || x.categoria)}</b><span class="d">${H([fe(x.fecha, 1), x.categoria, x.cantidad].filter(Boolean).join(', '))}</span></span><span class="f">${$$(x.monto)}</span></button>`).join('') || '<div>Sin gastos este mes.</div>'}</div></main>` + nav('inicio');
  },
  analisis() {
    const y = V.y || hoy().slice(0, 4), f = V.f || 'dinero', ys = [...new Set([hoy().slice(0, 4), y, ...ix().movs.map(x => (x.fecha || '').slice(0, 4)), ...vivos(D.E).map(e => (e.fecha || '').slice(0, 4))])].filter(Boolean).sort().reverse(); let h = '';
    if (f === 'dinero') {
      const r = resumen(y);
      h = `<div class="r2">${st($$(r.g), 'invertido')}${st($$(r.v), 'vendido, ' + pl(r.nv, 'animal', 'animales'))}${st($$(Math.abs(r.v - r.g)), r.v >= r.g ? 'ganancia' : 'falta por recuperar', 1)}${st($$(r.prom), 'gasto promedio por animal')}</div><p class="nota">El promedio reparte todo el gasto entre los ${r.cab} animales que hubo en el año. No es el costo exacto de cada uno.</p>
      <h2>En qué se gasta</h2>${porCat(gastos(y)).map(([k, v]) => barra(k, $$(v), v / r.g * 100)).join('') || '<p>Sin gastos este año.</p>'}<h2>Gasto por mes</h2>${cols(r.gm.map((v, i) => [MES[i], v, v >= 1000 ? (v / 1000).toFixed(1) + 'k' : Math.round(v)]))}<h2>Ventas por mes</h2>${cols(r.vm.map((v, i) => [MES[i], v, v >= 1000 ? (v / 1000).toFixed(1) + 'k' : Math.round(v)]))}`;
    } else if (f === 'pesos') {
      const L = ix().activos.filter(a => pesos(a.id).length > 1), a = L.find(x => x.id === V.a) || L.find(x => x.tipo === 'engorda') || L[0], G = activos('engorda').map(x => [x, avance(x.id)?.gdia]).filter(x => x[1] !== undefined).sort((p, q) => q[1] - p[1]), mx = Math.max(1, ...G.map(x => x[1]));
      h = a ? `<label class="c">Animal<select data-peso>${L.map(x => `<option value="${x.id}" ${x === a ? 'selected' : ''}>${H(nombre(x))}</option>`).join('')}</select></label>${curva(pesos(a.id))}<h2>Gramos por día en engorda</h2>${G.map(([x, g]) => barra(nombre(x), Math.round(g) + ' g', g / mx * 100)).join('') || '<p>Faltan pesos para comparar.</p>'}` : vacio('<p>Cuando un animal tenga dos pesos o más, aquí sale su gráfica.</p>');
    } else {
      const E = vivos(D.E).filter(e => (e.fecha || '').startsWith(y)), Pa = E.filter(e => e.tipo === 'parto'), C = Pa.flatMap(e => e.crias || []), De = E.filter(e => e.tipo === 'destete'), B = ix().todos.filter(a => a.tipo === 'borrega').map(b => [b, partos(b).crias]).filter(x => x[1]).sort((p, q) => q[1] - p[1]), por = L => MES.map((m, i) => [m, L.filter(e => +e.fecha.slice(5, 7) === i + 1).length]);
      h = `<div class="r2">${st(Pa.length, 'partos')}${st(C.length, 'crías nacidas')}${st(C.length ? Math.round(C.filter(c => c.viva !== false).length / C.length * 100) + '%' : '—', 'vivas al nacer', 1)}${st(De.length, 'destetes')}</div><h2>Partos por mes</h2>${cols(por(Pa))}<h2>Destetes por mes</h2>${cols(por(De))}<h2>Crías por borrega</h2><p class="nota">Desde que se usa la app, no solo este año.</p>${B.map(([b, n]) => barra('Borrega ' + b.arete, n, n / B[0][1] * 100)).join('') || '<p>Todavía no hay partos anotados.</p>'}`;
    }
    return cab('Análisis') + `<main><select data-anio aria-label="Año">${ys.map(k => `<option ${k === y ? 'selected' : ''}>${k}</option>`).join('')}</select>${chips('f', [['dinero', 'Dinero'], ['pesos', 'Pesos'], ['partos', 'Partos']], f)}${h}<div class="r2"><button class="b" data-a="pdfres">Resumen en PDF</button><button class="b s" data-a="excel">Descargar en Excel</button></div></main>` + nav('analisis');
  },
  ficha() {
    const a = an(V.id); if (!a) return P.animal(); const o = V.o ||= { para: 'completa', per: 'todo', enf: true, fotos: true, notas: false }, siem = aj().comprador === 'siempre';
    const op = (k, t, s) => `<label class="o"><input type="radio" name="para" value="${k}" ${o.para === k ? 'checked' : ''}><span><b>${t}</b><small>${s}</small></span></label>`;
    return cab('Ficha en PDF', H(nombre(a)), 1) + `<main><h2>¿Para quién es?</h2>${op('completa', 'Completa', 'Todo, con costos y notas')}${op('veterinario', 'Veterinario', 'Enfermedades, dosis y fotos de la lesión')}${op('comprador', 'Comprador', 'Fotos, pesos, partos y salud. Sin costos ni notas')}
    <div class="k">Periodo</div>${chips('per', [['todo', 'Todo'], ['anio', 'Último año'], ['mes', 'Último mes']], o.per)}
    <div>${o.para === 'comprador' ? (siem ? '<p class="nota">Lleva las enfermedades siempre. Se cambia en Manejo del rebaño.</p>' : `<label class="v"><input type="checkbox" data-op="enf" ${o.enf ? 'checked' : ''}>Incluir enfermedades</label>`) : ''}${o.para === 'veterinario' ? `<label class="v"><input type="checkbox" data-op="notas" ${o.notas ? 'checked' : ''}>Incluir notas internas</label>` : ''}<label class="v"><input type="checkbox" data-op="fotos" ${o.fotos ? 'checked' : ''}>Incluir avance en fotos</label></div>
    <button class="b" data-a="pdf">Generar PDF</button></main>`;
  },
  bajas() {
    const L = ix().todos.filter(a => (a.estado || 'activo') !== 'activo').sort((p, q) => (q.salida || '').localeCompare(p.salida || ''));
    return cab('Vendidos y bajas', 'Su historial no se borra', 1) + `<main><div class="li">${L.map(a => `<button data-an="${a.id}"><span><b>${H(nombre(a))}</b><span class="d">${a.estado === 'vendido' ? 'Vendido' : 'Baja'}</span></span><span class="f">${fe(a.salida)}</span></button>`).join('') || '<div>No hay ninguno.</div>'}</div></main>` + nav('borregos');
  },
  ajustes() {
    const a = aj(), d = n => pl(n, 'día', 'días'), r = (v, t, s) => `<button class="caja reng" data-ir="${v}"><span><span class="g">${t}</span>${s}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`;
    return cab('Manejo del rebaño', 'Recordatorios y ficha para el comprador', 1) + `<main><div class="caja y" style="font-size:15px"><b>Estos cambios aplican para todos los usuarios.</b></div>
    ${r('ajparto', 'Preñez y parto', `Preñez de ${d(a.gestacion)}<br>Vacuna ${d(a.vacuna)} antes<br>Preparar el lugar ${d(a.lugar)} antes`)}${r('ajcrias', 'Crías', `Aretar a los ${d(a.arete)}<br>Destete de ${a.destMin} a ${d(a.destMax)}`)}${r('ajficha', 'Ficha para el comprador', a.comprador === 'siempre' ? 'Muestra siempre las enfermedades' : 'Las enfermedades se deciden en cada venta')}
    <p class="nota"><span id="sincr">${sincTxt()}</span><br>OviControl 1.5</p></main>` + nav('inicio');
  },
  ajparto() {
    return cab('Preñez y parto', 'Cuándo avisa la app', 1) + `<main>${cdias('gestacion', 'Duración de la preñez', 'Lo normal es 150')}${cdias('vacuna', 'Vacuna', 'Antes del parto. Confírmalo con el veterinario')}${cdias('lugar', 'Preparar el lugar', 'Antes del parto')}<div class="caja" id="ejemplo">${ejemplo(aj())}</div><button class="b" data-a="guardaaj">Guardar</button></main>` + nav('inicio');
  },
  ajcrias() {
    return cab('Crías', 'Cuándo avisa la app', 1) + `<main>${cdias('arete', 'Poner arete', 'Días de nacida')}${cdias('destMin', 'Destete, desde', 'Aparece en Pendientes')}${cdias('destMax', 'Destete, hasta', 'Después sale en rojo')}<button class="b" data-a="guardaaj">Guardar</button></main>` + nav('inicio');
  },
  ajficha() {
    const o = (v, t, s) => `<label class="o"><input type="radio" name="comp" value="${v}" ${(aj().comprador === 'siempre') === (v === 'siempre') ? 'checked' : ''}><span><b>${t}</b><small>${s}</small></span></label>`;
    return cab('Ficha para el comprador', 'Qué ve quien compra un animal', 1) + `<main>${o('siempre', 'Mostrar siempre las enfermedades', 'Salen en todas las fichas para comprador')}${o('preguntar', 'Decidirlo en cada venta', 'Se elige al generar cada ficha')}<div class="caja">Si no se incluyen, la ficha dice: <b>“Historial médico no incluido; solicítelo al vendedor”</b>. Los costos y las notas nunca salen.</div><button class="b" data-a="guardaaj">Guardar</button></main>` + nav('inicio');
  }
};
const cdias = (k, t, s) => `<label class="dias"><span><b>${t}</b><small>${s}</small></span><input inputmode="numeric" data-aj="${k}" value="${H(aj()[k])}"><span>días</span></label>`;
/** Ejemplo con la cruza de hoy; cambia al escribir. */
function ejemplo(a) {
  const n = k => { const x = num(a[k]); return Number.isInteger(x) && x > 0 && x < 400 ? x : NaN; }, g = n('gestacion'), v = n('vacuna'), l = n('lugar'); if ([g, v, l].some(Number.isNaN)) return 'Escribe los días con números enteros.';
  const p = mas(hoy(), g); return `<b>Ejemplo:</b> si la cruza fuera hoy, ${fe(hoy(), 1)}, la vacuna saldría el ${fe(mas(p, -v))}, preparar el lugar el ${fe(mas(p, -l))} y el parto el ${fe(p)}.`;
}
function menuCuenta() {
  const D1 = $('dlg'); D1.className = 'menu'; D1.oncancel = null;
  D1.innerHTML = `<div class="quien"><b>${H(ses.nombre)}</b><small>Administrador</small></div><button data-m="clave">Cambiar mi clave</button><button data-m="salir" class="rojo">Cerrar sesión</button>`;
  D1.onclick = e => { const m = e.target.dataset.m; if (e.target === D1 || m) { D1.onclick = null; D1.close(); } if (m === 'clave') cambiaClave(); if (m === 'salir') cierraSesion(); };
  D1.showModal();
}
async function cierraSesion() {
  if (sincro) await new Promise(r => setTimeout(r, 1500)); const n = pendientesSubir();
  if (await seguro(n && !DEMO ? 'Hay ' + pl(n, 'registro', 'registros') + ' sin subir. Si cierras sesión SE PIERDEN. Mejor espera a tener señal.' : '¿Cerrar sesión en este celular?', n && !DEMO ? 'Cerrar y perderlos' : 'Cerrar sesión')) salir();
}
const filaAct = (x, antes) => { const n = typeof antes === 'string' && x.c > antes && x.por !== ses.nombre, e = x.an ? 'button' : 'div'; return `<${e} ${x.an ? `data-an="${H(x.an)}"` : ''}><span><b>${H(x.t)}</b>${n ? ' <span class="verde" style="font-weight:600">Nuevo</span>' : ''}<span class="d">${H(x.por || '')}, ${H(hora(x.c))}</span></span></${e}>`; };
const filaPend = p => `<button data-an="${p.an.id}"><span><b class="${p.rojo ? 'rojo' : ''}">${H(nombre(p.an))}: ${H(p.t)}</b><span class="d">${H(p.sub)}</span></span><span class="f">${fe(p.fecha, 1)}</span></button>`;
const accPend = p => { const f = (k, t, x = '') => `<button class="b m" data-form="${k}" data-id="${p.an.id}" ${x}>${t}</button>`, h = (a, t) => `<button class="b s m" data-pend="${a}" data-id="${p.ref?.id}">${t}</button>`, c = calBtn(nombre(p.an) + ': ' + p.t, p.fecha);
  return p.k === 'calor' ? h('ok', 'No volvió: quedó cargada') + h('fallo', 'Sí volvió: no quedó') : p.k === 'vacparto' ? f('vacuna', 'Anotar vacuna') + h('omitida', 'Omitir') + c : p.k === 'lugar' ? h('lugar', 'Ya está listo') + c : p.k === 'parto' ? f('parto', 'Anotar parto') + (p.t[0] === '¿' ? h('fallo', 'No estaba cargada') : c) : p.k === 'arete' ? f('arete', 'Poner arete') + c : p.k === 'destete' ? f('destete', 'Anotar destete') + c : f('vacuna', 'Anotar vacuna', `data-que="${H(p.ref.que)}"`) + `<button class="b s m" data-pend="noproxima" data-id="${p.ref.id}">Omitir</button>` + c; };
function listaB() {
  if (V.v === 'buscar') {
    const q = AR(V.q), L = activos().filter(a => !q || AR(a.arete).includes(q)).sort((a, b) => q ? (AR(b.arete) === q) - (AR(a.arete) === q) : 0);
    return L.length ? `<div class="r4">${L.map(a => arete(a.arete, a.tipo === 'cria' ? 'Cría' : TIPO[a.tipo], 'p', `data-an="${a.id}"`)).join('')}</div>` : vacio('<p>No hay ningún animal con ese arete.</p>');
  }
  const f = V.f || 'todas', q = AR(V.q), L = activos('borrega').filter(b => (!q || AR(b.arete).includes(q)) && (f === 'todas' || (f === 'cargadas' ? prenez(b) : activos('cria').some(c => c.madre === b.id))));
  if (q) L.sort((a, b) => (AR(b.arete) === q) - (AR(a.arete) === q));
  return L.length ? `<div class="r3" style="gap:12px">${L.map(b => { const p = prenez(b), n = partos(b).crias; return arete(b.arete, p ? (hoy() >= p.de ? 'Parto cercano' : 'Cargada') : n ? pl(n, 'cría', 'crías') : 'Sin crías', '', `data-an="${b.id}"`); }).join('')}</div>` : vacio(`<p>${q ? 'No hay borrega con el arete ' + H(V.q) + '.' : f === 'todas' ? 'Todavía no hay borregas registradas.' : 'No hay ninguna aquí.'}</p>`);
}
function curva(p) {
  const x0 = n2(p[0].fecha), x1 = Math.max(x0 + 1, n2(p.at(-1).fecha)), ks = p.map(e => +e.kg), a = Math.min(...ks), b = Math.max(...ks), W = 350, X = f => 26 + (n2(f) - x0) / (x1 - x0) * (W - 56), Y = k => 100 - (b > a ? (k - a) / (b - a) : .5) * 70, paso = Math.ceil(p.length / 5);
  const ver = i => i === p.length - 1 || (i % paso === 0 && X(p.at(-1).fecha) - X(p[i].fecha) > 52);
  return `<svg viewBox="0 0 ${W} 132" width="100%" role="img" aria-label="Peso de ${ks[0]} a ${ks.at(-1)} kilos"><g stroke="#D9E0D8"><path d="M10 30H340M10 65H340M10 100H340"/></g><path d="M${p.map(e => X(e.fecha).toFixed(1) + ' ' + Y(+e.kg).toFixed(1)).join('L')}" fill="none" stroke="#1F5130" stroke-width="3.500" stroke-linejoin="round"/>${p.map((e, i) => `<circle cx="${X(e.fecha).toFixed(1)}" cy="${Y(+e.kg).toFixed(1)}" r="5" fill="#FFD21F" stroke="#17231A" stroke-width="2"/>${ver(i) ? `<text x="${X(e.fecha).toFixed(1)}" y="${(Y(+e.kg) - 12).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="600">${+e.kg}</text><text x="${X(e.fecha).toFixed(1)}" y="124" text-anchor="middle" font-size="12" fill="#4D5A50">${fe(e.fecha, 1)}</text>` : ''}`).join('')}</svg>`;
}
function resumen(y) {
  const G = gastos(y), Ve = ventas(y), m = L => MES.map((_, i) => suma(L.filter(x => +x.fecha.slice(5, 7) === i + 1).map(x => x.monto)));
  // Animales que estuvieron en el rebaño en algún momento del año
  const cab = ix().todos.filter(a => { const ent = a.compraFecha || a.nacimiento || (a.creado || '').slice(0, 10); return ent.slice(0, 4) <= y && ((a.estado || 'activo') === 'activo' || (a.salida || '').slice(0, 4) >= y); }).length;
  const g = suma(G.map(x => x.monto)), v = suma(Ve.map(x => x.monto)); return { g, v, nv: Ve.length, cab, prom: cab ? g / cab : 0, gm: m(G), vm: m(Ve) };
}

/* ---------- Formularios ---------- */
const CATS = ['Comida', 'Medicinas', 'Veterinario', 'Compra de animales', 'Material y corral', 'Otro'];
const c = (n, t, tipo = 'text', s = '') => `<label class="c">${t}${tipo === 'area' ? `<textarea name="${n}" rows="2">${H(F.v[n])}</textarea>` : tipo === 'date' ? `<input name="${n}" type="date" value="${H(F.v[n])}">` : `<input name="${n}" autocomplete="off" ${tipo === 'num' ? 'inputmode="decimal"' : ''} value="${H(F.v[n])}">`}${s ? `<small>${s}</small>` : ''}</label>`;
const ch = (n, t, ops) => `<div class="k">${t}</div>${chips(n, ops, F.v[n])}`;
// Dos entradas: con "capture" el celular abre la cámara; sin él, la galería. Android ya no pregunta cuál usar.
const bfoto = (id, c = '') => `<div class="r2"><label class="b ${c}" style="cursor:pointer">Tomar foto<input id="${id}c" type="file" accept="image/*" capture="environment" hidden></label><label class="b s" style="cursor:pointer">Elegir de galería<input id="${id}" type="file" accept="image/*" hidden></label></div>`;
const cfoto = t => `${F.foto ? foto({ mini: F.foto.m, fecha: hoy() }, 170) : ''}<div class="k">${F.foto ? 'Cambiar foto' : t}</div>${bfoto('ffoto', 's')}`;
const fb = f => '<div class="err" id="err" role="alert" hidden></div><button class="b" data-a="guardar">Guardar</button>' + (f || '');
const FT = { alta: () => F.id ? 'Editar datos' : 'Registrar animal', cruza: 'Anotar cruza', parto: 'Anotar parto', peso: 'Anotar peso', enfermedad: 'Anotar enfermedad', medicina: 'Anotar medicina', vacuna: 'Anotar vacuna', destete: 'Anotar destete', arete: 'Poner arete', nota: 'Anotar', venta: 'Anotar venta', baja: 'Dar de baja', gasto: 'Anotar gasto' };
const grupo = () => F.ev ? '' : ch('grupo', '¿A quién se le puso?', [['uno', 'Solo a este'], ['borregas', 'A todas las borregas'], ['todos', 'A todo el rebaño']]);
const FF = {
  alta() {
    const v = F.v, nuevo = !F.id;
    return `${nuevo ? cfoto('Foto') : ''}${ch('tipo', '¿Qué es?', [['borrega', 'Borrega'], ['engorda', 'Engorda'], ['semental', 'Semental'], ['cria', 'Cría']])}${v.tipo === 'cria' || v.tipo === 'engorda' ? ch('sexo', 'Sexo', [['hembra', 'Hembra'], ['macho', 'Macho']]) : ''}
    <div class="${nuevo ? 'r2' : ''}">${c('arete', 'Número de arete')}${nuevo ? c('kg', 'Peso (kg)', 'num') : ''}</div>${v.tipo === 'cria' ? `<label class="v"><input type="checkbox" name="sinArete" ${v.sinArete ? 'checked' : ''}>Todavía no trae arete</label>` : ''}
    ${c('nacimiento', 'Fecha de nacimiento', 'date')}${v.nacimiento ? '' : c('meses', 'Si no la sabes, edad aproximada en meses', 'num')}${c('raza', 'Raza')}${c('madreTxt', 'Arete de su mamá', 'text', 'Si nació aquí')}
    ${ch('origen', '¿De dónde viene?', [['nacio', 'Nació aquí'], ['compra', 'Se compró']])}${v.origen === 'compra' ? `<div class="r2">${c('compraFecha', 'Fecha de compra', 'date')}${c('compraPrecio', 'Precio ($)', 'num')}</div><p class="nota">El precio se suma solo a los gastos.</p>` : ''}
    ${v.tipo === 'borrega' ? c('partosPrevios', 'Partos que ya llevaba', 'num', 'Antes de usar la app') + (nuevo ? c('cruza', 'Si está cargada, fecha de la cruza', 'date') : '') : ''}${c('notas', 'Señas o notas', 'area')}
    ${fb(nuevo ? '<button class="b s" data-a="guardarotro">Guardar y registrar otro</button>' : '<button class="b x" data-a="borraran">Borrar registro</button>')}${nuevo ? '<p class="nota">Solo el arete y el tipo son obligatorios. Lo demás se puede llenar después.</p>' : ''}`;
  },
  cruza() {
    const s = activos('semental'), f = F.v.fecha, p = esF(f) && fechasParto(f);
    return `${c('fecha', 'Fecha en que se cruzó', 'date')}<label class="c">Semental<select name="semental"><option value="">Sin anotar</option>${s.map(a => `<option ${F.v.semental === a.arete ? 'selected' : ''}>${H(a.arete)}</option>`).join('')}${F.v.semental && !s.some(a => a.arete === F.v.semental) ? `<option selected>${H(F.v.semental)}</option>` : ''}</select></label><div id="calc">${cajaParto(p)}</div>${c('nota', 'Notas', 'area')}${fb()}<p class="nota">Fechas aproximadas, con ${aj().gestacion} días de preñez. El veterinario confirma las vacunas.</p>`;
  },
  parto() {
    return `${c('fecha', 'Fecha del parto', 'date')}${F.ev ? '<p class="nota">El sexo, el peso y los demás datos de cada cría se corrigen en su ficha.</p>' : F.v.crias.map((x, i) => `<div class="caja" style="display:grid;gap:11px;font-size:16px"><b style="font-size:18px">Cría ${H(x.clave)}</b>${chips('cs' + i, [['hembra', 'Hembra'], ['macho', 'Macho']], x.sexo)}<label class="c">Peso (kg)<input data-cria="${i}" inputmode="decimal" autocomplete="off" value="${H(x.kg)}"></label>${chips('cv' + i, [['si', 'Vive'], ['no', 'No vivió']], x.viva)}</div>`).join('') + `<div class="r2">${F.v.crias.length > 1 ? '<button class="b s" data-a="menoscria">Quitar una</button>' : '<span></span>'}<button class="b s" data-a="mascria">Agregar otra cría</button></div>${cfoto('Foto')}`}${c('nota', 'Notas', 'area')}${fb()}${F.ev ? '' : '<p class="nota">Mientras no traen arete, las crías llevan el número de su mamá.</p>'}`;
  },
  peso: () => c('fecha', 'Fecha', 'date') + c('kg', 'Peso (kg)', 'num') + (F.ev ? '' : cfoto('Foto')) + fb(),
  enfermedad: () => c('fecha', 'Fecha', 'date') + c('que', '¿Qué tiene?', 'text', 'Por ejemplo: mastitis, cojera, tos') + `<label class="v"><input type="checkbox" name="atendida" ${F.v.atendida ? 'checked' : ''}>Ya se atendió</label>` + (F.ev ? '' : cfoto('Foto de la lesión')) + c('nota', 'Notas o diagnóstico', 'area') + fb(),
  medicina: () => c('fecha', 'Fecha', 'date') + c('que', 'Medicamento') + c('para', '¿Para qué?') + c('dosis', 'Dosis', 'text', 'La que indicó el veterinario') + `<div class="r2">${c('dias', 'Días que se da', 'num')}${c('retiro', 'Días de espera', 'num')}</div><p class="nota">Los días de espera antes de vender vienen en la etiqueta o los indica el veterinario.</p>` + grupo() + c('nota', 'Notas', 'area') + fb(),
  vacuna: () => c('fecha', 'Fecha', 'date') + c('que', 'Nombre de la vacuna') + c('dosis', 'Dosis') + c('proxima', 'Próxima aplicación', 'date', 'Si toca repetirla, sale en Pendientes') + c('retiro', 'Días de espera antes de vender', 'num', 'Si la etiqueta los indica') + grupo() + c('nota', 'Notas', 'area') + fb(),
  destete: () => { const a = an(F.an); return c('fecha', 'Fecha del destete', 'date') + c('kg', 'Peso (kg)', 'num') + (F.ev ? '' : ch('destino', '¿A dónde pasa?', a.sexo === 'macho' ? [['engorda', 'Engorda'], ['semental', 'Semental']] : [['borrega', 'Borregas'], ['engorda', 'Engorda']])) + (a.sinArete && !F.ev ? c('nuevo', 'Número de arete', 'text', 'Todavía lleva la clave ' + H(a.arete)) : '') + c('nota', 'Notas', 'area') + fb(); },
  arete: () => c('fecha', 'Fecha', 'date') + (F.ev ? '' : c('nuevo', 'Número de arete nuevo', 'text', 'Ahora es ' + H(an(F.an).arete))) + c('nota', 'Notas', 'area') + fb(),
  nota: () => c('fecha', 'Fecha', 'date') + c('nota', 'Nota', 'area') + fb(),
  venta: () => {
    const w = F.v.animal && espera(F.v.animal), l = ix().activos;
    return `${F.mov ? '' : `<label class="c">Animal<select name="animal"><option value="">Elige el arete</option>${l.map(a => `<option value="${a.id}" ${a.id === F.v.animal ? 'selected' : ''}>${H(nombre(a))}</option>`).join('')}</select></label>`}<div id="calc">${w ? `<div class="caja rj"><b>Está en días de espera por ${H(w.e.que)}.</b> No debe venderse para consumo antes del ${fe(mas(w.hasta, 1))}.</div>` : ''}</div>${c('fecha', 'Fecha', 'date')}<div class="r2">${c('kilos', 'Kilos', 'num')}${c('precioKg', 'Precio por kilo ($)', 'num')}</div>${c('monto', 'Total ($)', 'num', 'Se calcula solo; lo puedes cambiar')}${c('comprador', 'Comprador')}${c('nota', 'Notas', 'area')}${fb()}`;
  },
  baja: () => c('fecha', 'Fecha', 'date') + ch('causa', '¿Qué pasó?', [['Murió', 'Murió'], ['Se perdió', 'Se perdió'], ['Otra causa', 'Otra causa']]) + c('nota', 'Notas', 'area') + fb() + '<p class="nota">Sale del rebaño, pero su historial se conserva.</p>',
  gasto: () => c('fecha', 'Fecha', 'date') + `<label class="c">Tipo de gasto<select name="categoria">${CATS.map(k => `<option ${k === F.v.categoria ? 'selected' : ''}>${k}</option>`).join('')}</select></label>` + c('concepto', '¿Qué se compró?') + c('cantidad', 'Cantidad', 'text', 'Por ejemplo: 5 pacas, 2 bultos') + c('monto', 'Costo total ($)', 'num') + fb()
};
const cajaParto = p => p ? `<div class="caja y"><b>Parto probable</b><div class="g">${+p.parto.slice(8)} de ${MESL[+p.parto.slice(5, 7) - 1]}</div>Entre el ${fe(p.de)} y el ${fe(p.a)}</div><h2 style="margin:14px 0 6px">La app se los recuerda</h2><div class="li"><div><b>Revisar si volvió a entrar en calor</b><span class="f">${fe(p.calor1, 1)} al ${fe(p.calor2, 1)}</span></div><div><b>Vacuna antes del parto</b><span class="f">${fe(p.vacuna, 1)}</span></div><div><b>Preparar el lugar</b><span class="f">${fe(p.lugar, 1)}</span></div></div>` : '';

function abreForm(k, d = {}) {
  const a = d.id && an(d.id), v = { fecha: hoy() }; F = { k, an: a?.id, v, n: uid() };
  if (k === 'alta') { F.id = a?.id; Object.assign(v, a ? { ...a, madreTxt: an(a.madre)?.arete || a.madreTxt || '' } : { tipo: d.tipo || 'borrega', origen: 'nacio', raza: ix().todos.at(-1)?.raza || '', sexo: 'hembra', sinArete: d.tipo === 'cria' }); }
  if (k === 'cruza') { const s = activos('semental'); if (s.length === 1) v.semental = s[0].arete; }
  if (k === 'parto') v.crias = [{ clave: claveCria(a.arete), sexo: '', kg: '', viva: 'si' }];
  if (k === 'medicina' || k === 'vacuna') { v.grupo = 'uno'; if (d.que) v.que = d.que; }
  if (k === 'destete') v.destino = a.sexo === 'macho' ? 'engorda' : 'borrega';
  if (k === 'venta') { v.animal = a?.id || ''; const p = a && avance(a.id); if (p) v.kilos = String(p.u.kg); }
  if (k === 'baja') v.causa = 'Murió'; if (k === 'gasto') v.categoria = 'Comida';
  ir({ v: 'form' });
}
function editaEv(e) {
  if (e.tipo === 'baja') return aviso('Para corregirla, toca "Regresar al rebaño".');
  F = { k: e.tipo, an: e.animal, ev: e, v: { ...e }, n: uid() }; ir({ v: 'form' });
}
function pintaForm() {
  const t = FT[F.k], a = F.an && an(F.an);
  $('app').innerHTML = cab(typeof t === 'function' ? t() : F.ev || F.mov ? t.replace(/^(Anotar|Poner)/, 'Editar') : t, a && F.k !== 'alta' ? H(nombre(a)) : '', 1) + `<main class="f"><form id="fm" novalidate style="display:contents">${FF[F.k]()}</form>${F.ev || F.mov ? '<button class="b x" data-a="borrarev">Borrar</button>' : ''}</main>`;
}
const mal = (t, n) => { const e = $('err'); e.textContent = t; e.hidden = false; const x = n && document.querySelector(`[name="${n}"]`); (x || e).scrollIntoView({ block: 'center' }); x?.focus(); return false; };
const numero = (n, t, { max = 1e9, dinero, req } = {}) => { const s = String(F.v[n] ?? '').trim(); if (!s) { if (req) { mal('Falta ' + t + '.', n); return NaN; } return null; } const x = num(s, dinero); if (!(x >= 0 && x <= max) || (req && x === 0)) { mal('Revisa ' + t + ': escribe solo el número.', n); return NaN; } return x; };
let ocupado = false;
async function guardaForm(otro) {
  if (ocupado) return; ocupado = true;
  try { const r = await procesa(otro); if (r === false) return; } catch (e) { console.error(e); mal('No se pudo guardar en el celular. Intenta otra vez.'); } finally { ocupado = false; }
}
async function procesa(otro) {
  const v = F.v, k = F.k, a = F.an && an(F.an), f = F, C = [], T = (s, n = 400) => String(s ?? '').trim().slice(0, n);
  if (k !== 'alta') { if (!esF(v.fecha)) return mal('Falta la fecha.', 'fecha'); if (v.fecha > mas(hoy(), 1)) return mal('La fecha no puede ser futura.', 'fecha'); }
  const ev = (id, x, an2 = a) => C.push(['E', id, { animal: an2.id, arete: an2.arete, ...x, resumen: titulo({ ...x }) + (detalle(x) ? '. ' + detalle(x).replace(/\n/g, '. ') : '') }]);
  const libre = (n, salvo) => { const x = porArete(n, salvo); return x ? mal('El arete ' + n + ' ya lo tiene ' + nombre(x).toLowerCase() + '.', k === 'alta' ? 'arete' : 'nuevo') : true; };
  if (k === 'alta') {
    const num1 = AR(v.arete).slice(0, 15); let ar = num1, ma = AR(v.madreTxt); const mad = ma && ix().todos.find(x => x.tipo === 'borrega' && AR(x.arete) === ma && x.id !== f.id);
    const sinA = v.tipo === 'cria' && !!v.sinArete; if (!ar && sinA && mad) ar = claveCria(mad.arete);
    if (!ar) return mal(sinA ? 'Escribe el arete de su mamá o una clave para la cría.' : 'Falta el número de arete.', 'arete'); if ((!f.id || (D.A[f.id].estado || 'activo') === 'activo') && libre(ar, f.id) === false) return false;
    if (ma && ma === ar) return mal('La mamá no puede ser el mismo animal.', 'madreTxt');
    if (v.nacimiento && v.nacimiento > hoy()) return mal('La fecha de nacimiento no puede ser futura.', 'nacimiento');
    const w = f.id ? null : numero('kg', 'el peso', { max: 250 }), me = v.nacimiento ? null : numero('meses', 'la edad', { max: 240 }), pr = v.origen === 'compra' ? numero('compraPrecio', 'el precio', { dinero: 1 }) : null, pp = v.tipo === 'borrega' ? numero('partosPrevios', 'los partos', { max: 30 }) : null;
    if ([w, me, pr, pp].some(Number.isNaN)) return false; if (!f.id && v.cruza && v.tipo === 'borrega' && v.cruza > hoy()) return mal('La fecha de la cruza no puede ser futura.', 'cruza');
    const id = f.id || 'a' + f.n, sexo = v.tipo === 'borrega' ? 'hembra' : v.tipo === 'semental' ? 'macho' : v.sexo;
    if (f.id && D.A[f.id].arete !== ar) for (const e of evs(f.id)) C.push(['E', e.id, { arete: ar }]);
    C.push(['A', id, { arete: ar, tipo: v.tipo, sexo, sinArete: sinA, nacimiento: v.nacimiento || (me ? mas(hoy(), -Math.round(me * 30.44)) : ''), aprox: !v.nacimiento && !!me || !!(v.aprox && v.nacimiento === D.A[f.id]?.nacimiento), raza: T(v.raza, 60), madre: mad ? mad.id : '', madreTxt: mad ? '' : ma.slice(0, 15), origen: v.origen, compraFecha: v.origen === 'compra' ? v.compraFecha || '' : '', compraPrecio: pr, partosPrevios: pp || 0, notas: T(v.notas, 1000), ...(f.id ? {} : { estado: 'activo' }) }]);
    const mid = 'c' + id; if (pr) C.push(['M', mid, { tipo: 'gasto', fecha: esF(v.compraFecha) ? v.compraFecha : D.M[mid]?.fecha || hoy(), categoria: 'Compra de animales', concepto: 'Compra del arete ' + ar, monto: pr, animal: id, arete: ar, auto: true, borrado: false }]); else if (D.M[mid] && !D.M[mid].borrado) C.push(['M', mid, { borrado: true }]);
    const yo = { id, arete: ar }; if (w) ev('p' + f.n, { tipo: 'peso', fecha: hoy(), kg: w, auto: true }, yo); if (!f.id && v.tipo === 'borrega' && esF(v.cruza)) ev('x' + f.n, { tipo: 'cruza', fecha: v.cruza, semental: activos('semental').length === 1 ? activos('semental')[0].arete : '', ...(dias(v.cruza, hoy()) > 19 ? { resultado: 'ok' } : {}) }, yo);
    await guarda(C); if (f.foto) await guardaFoto(yo, hoy(), f.foto, { ref: id });
    aviso(f.id ? 'Datos guardados.' : 'Arete ' + ar + ' registrado.');
    if (otro) { F = null; pila.pop(); abreForm('alta', { tipo: v.tipo }); F.v.raza = v.raza; F.v.origen = v.origen; pintaForm(); scrollTo(0, 0); return; }
    if (f.id) return volver(); pila.pop(); F = null; return ir({ v: 'animal', id }, 1);
  }
  if (k === 'gasto') {
    const m = numero('monto', 'el costo', { dinero: 1, req: 1 }); if (Number.isNaN(m)) return false;
    await guarda([['M', f.mov?.id || 'm' + f.n, { tipo: 'gasto', fecha: v.fecha, categoria: v.categoria, concepto: T(v.concepto, 120), cantidad: T(v.cantidad, 60), monto: m }]]); V.m = undefined; aviso('Gasto guardado.'); return volver({ m: v.fecha.slice(0, 7) });
  }
  if (k === 'venta') {
    const x = D.A[v.animal]; if (!x) return mal('Elige el animal.', 'animal'); const ki = numero('kilos', 'los kilos', { max: 250 }), p = numero('precioKg', 'el precio por kilo', { dinero: 1 }), m = numero('monto', 'el total', { dinero: 1, req: 1 }); if ([ki, p, m].some(Number.isNaN)) return false;
    const w = !f.mov && espera(x.id); if (w && !await seguro('Este animal está en días de espera por ' + w.e.que + ' hasta el ' + fe(w.hasta) + '. No debe venderse para consumo. ¿Guardar la venta de todos modos?', 'Guardar la venta')) return false;
    C.push(['M', f.mov?.id || 'm' + f.n, { tipo: 'venta', animal: x.id, arete: x.arete, fecha: v.fecha, kilos: ki, precioKg: p, monto: m, comprador: T(v.comprador, 80), nota: T(v.nota) }], ['A', x.id, { estado: 'vendido', salida: v.fecha }]);
    await guarda(C); aviso('Venta guardada.'); return volver({ m: v.fecha.slice(0, 7) });
  }
  if (k === 'baja') { ev('e' + f.n, { tipo: 'baja', fecha: v.fecha, causa: v.causa, nota: T(v.nota, 1000) }); C.push(['A', a.id, { estado: 'baja', salida: v.fecha }]); await guarda(C); aviso('Baja guardada.'); return volver(); }
  const id = f.ev?.id || 'e' + f.n, x = { tipo: k, fecha: v.fecha, nota: T(v.nota, 1000) }; let sig;
  if (k === 'cruza') Object.assign(x, { semental: T(v.semental, 15) }, f.ev && f.ev.fecha !== v.fecha ? { resultado: '', lugar: false, vacuna: '' } : {});
  if (k === 'peso' || k === 'destete') { const w = numero('kg', 'el peso', { max: 250, req: k === 'peso' }); if (Number.isNaN(w)) return false; x.kg = w; if (f.ev?.nac) x.nac = true; }
  if (['enfermedad', 'medicina', 'vacuna'].includes(k)) { x.que = T(v.que, 80); if (!x.que) return mal(k === 'enfermedad' ? 'Escribe qué tiene.' : 'Falta el nombre.', 'que'); }
  if (k === 'enfermedad') x.atendida = !!v.atendida; if (k === 'nota' && !x.nota) return mal('Escribe la nota.', 'nota');
  if (k === 'medicina' || k === 'vacuna') { x.dosis = T(v.dosis, 80); x.retiro = numero('retiro', 'los días de espera', { max: 365 }); if (Number.isNaN(x.retiro)) return false; if (k === 'medicina') { x.para = T(v.para, 80); x.dias = numero('dias', 'los días', { max: 365 }); if (Number.isNaN(x.dias)) return false; } else { x.proxima = v.proxima || ''; if (x.proxima && x.proxima <= x.fecha) return mal('La próxima aplicación debe ser después de esta.', 'proxima'); } }
  if (k === 'arete' && !f.ev || k === 'destete' && !f.ev && a.sinArete && AR(v.nuevo)) {
    const n = AR(v.nuevo).slice(0, 15); if (!n) return mal('Falta el número de arete.', 'nuevo'); if (libre(n, a.id) === false) return false;
    C.push(['A', a.id, { arete: n, sinArete: false }]); for (const e of evs(a.id)) C.push(['E', e.id, { arete: n }]); if (k === 'arete') { x.nuevo = n; x.antes = a.arete; }
    a.nuevoArete = n;
  } else if (k === 'arete') { x.nuevo = f.ev.nuevo; x.antes = f.ev.antes; }
  const quien = a.nuevoArete ? { ...a, arete: a.nuevoArete } : a; delete a.nuevoArete;
  if (k === 'destete') { if (f.ev) x.destino = f.ev.destino; else { x.destino = v.destino; C.push(['A', a.id, { ...(C.length ? { arete: quien.arete } : {}), tipo: v.destino }]); } }
  if (k === 'parto' && f.ev) x.crias = f.ev.crias;
  if (k === 'parto' && !f.ev) {
    x.crias = []; for (const [i, y] of v.crias.entries()) {
      let w = null; if (String(y.kg).trim()) { w = num(y.kg); if (!(w > 0 && w <= 15)) return mal('Revisa el peso de la cría ' + y.clave + ': va en kilos, por ejemplo 3.4.'); }
      const vive = y.viva !== 'no', cid = 'a' + f.n + i; x.crias.push({ id: vive ? cid : '', clave: vive ? y.clave : '', sexo: y.sexo, kg: w, viva: vive });
      if (vive) { C.push(['A', cid, { arete: y.clave, tipo: 'cria', sexo: y.sexo, sinArete: true, nacimiento: v.fecha, raza: a.raza || '', madre: a.id, origen: 'nacio', estado: 'activo', auto: true }]); if (w) ev('p' + f.n + i, { tipo: 'peso', fecha: v.fecha, kg: w, nac: true, auto: true }, { id: cid, arete: y.clave }); }
    }
    if (!evs(a.id, 'cruza').length || !prenez(a)) x.sinCruza = true;
  }
  if (v.grupo && v.grupo !== 'uno' && !f.ev) { const L = v.grupo === 'borregas' ? activos('borrega') : activos(); if (!await seguro('Se va a anotar en ' + pl(L.length, 'animal', 'animales') + '. ¿Seguir?', 'Sí, anotar en todos')) return false; L.forEach((b, i) => ev(id + 'g' + i, { ...x, ...(i ? { auto: true } : {}) }, b)); }
  else ev(id, x, quien);
  await guarda(C); if (f.foto) await guardaFoto(quien, v.fecha, f.foto, { ref: id, ...(k === 'enfermedad' ? { lesion: true } : {}) });
  aviso('Guardado.'); volver();
}
async function borraForm() {
  if (F.mov) { const m = F.mov, auto = m.auto; if (auto) return aviso('Viene de la compra de un animal. Se cambia en "Editar datos" de su ficha.'); if (!await seguro(m.tipo === 'venta' ? '¿Borrar la venta? El animal regresa al rebaño.' : '¿Borrar este gasto?', 'Borrar')) return; await guarda([['M', m.id, { borrado: true }], ...(m.tipo === 'venta' && an(m.animal) ? [['A', m.animal, { estado: 'activo', salida: '' }]] : [])]); aviso('Borrado.'); return volver(); }
  const e = F.ev, C = [['E', e.id, { borrado: true }]], cr = e.tipo === 'parto' ? (e.crias || []).filter(x => x.id && an(x.id)) : [];
  if (!await seguro(cr.length ? '¿Borrar el parto? También se borran sus crías (' + cr.map(x => an(x.id).arete).join(', ') + ') con todo su historial.' : e.tipo === 'destete' ? '¿Borrar el destete? El animal vuelve a crías.' : e.tipo === 'arete' ? '¿Borrar este registro? El número de arete no cambia.' : '¿Borrar este registro?', 'Borrar')) return;
  for (const x of cr) { C.push(['A', x.id, { borrado: true }]); for (const y of evs(x.id)) C.push(['E', y.id, { borrado: true }]); }
  if (e.tipo === 'destete' && an(e.animal)) C.push(['A', e.animal, { tipo: 'cria' }]);
  for (const y of evs(e.animal, 'foto')) if (y.ref === e.id) C.push(['E', y.id, { borrado: true }]);
  await guarda(C); aviso('Borrado.'); volver();
}

/* ---------- Navegación ---------- */
function ir(v, reemplaza) { if (!reemplaza && v.v !== 'form' || v.v === 'form') { if (!reemplaza) pila.push({ ...V, y0: scrollY }); } V = v; try { history.pushState({ n: pila.length }, ''); } catch { } pinta(true); scrollTo(0, 0); }
function volver(extra) { const a = pila.pop() || { v: 'inicio' }; F = null; V = extra && a.v === 'dinero' ? { ...a, ...extra } : a; pinta(true); scrollTo(0, a.y0 || 0); }
function raiz(v, x = {}) { pila = v === 'inicio' ? [] : [{ v: 'inicio' }]; F = null; V = { v, ...x }; pinta(true); scrollTo(0, 0); }
addEventListener('popstate', () => { if ($('dlg').open) { $('dlg').close(); return; } if (ses && !ses.vencida && pila.length) volver(); });
function pinta() {
  faltaPintar = false;
  if (!ses || ses.vencida) return pintaEntrar();
  if (V.v === 'form' && F) return pintaForm();
  $('app').innerHTML = P[V.v]();
}
/** Llegaron datos de la otra persona: se repinta sin estorbar a quien está escribiendo. */
function alLlegar() { if (V.v === 'form' || $('dlg').open || /INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName) || /^aj./.test(V.v)) { faltaPintar = true; return; } const y = scrollY; pinta(); scrollTo(0, y); }
const OJO = 'M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z';
const cclave = at => `<span class="ojo"><input type="password" autocapitalize="none" autocorrect="off" spellcheck="false" ${at}><button type="button" data-ojo aria-label="Mostrar clave" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${OJO}"/><path class="raya" d="M4 4l16 16"/></svg></button></span>`;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ojo]'); if (!b) return; e.preventDefault();
  const i = b.previousElementSibling, ver = i.type === 'password', p = i.selectionStart; i.type = ver ? 'text' : 'password';
  b.setAttribute('aria-pressed', ver); b.setAttribute('aria-label', ver ? 'Ocultar clave' : 'Mostrar clave'); i.focus(); try { i.setSelectionRange(p, p); } catch { }
});
function pintaEntrar() {
  $('app').innerHTML = `<div class="entrar"><img src="logo.svg" alt=""><h1>OviControl</h1><p>Registro y control de borregos</p><form id="ent" style="display:contents" novalidate><label class="c">Usuario<input id="u" name="username" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" value="${H(ses?.usuario || (DEMO ? 'jonathan' : ''))}"></label><label class="c">Clave${cclave('id="p" name="password" autocomplete="current-password"')}</label><div class="err" id="err" role="alert" hidden></div><button class="b y" style="font-size:18px;min-height:52px">Entrar</button></form><p style="margin-top:auto;font-size:15px">${DEMO ? 'Versión de prueba: toca Entrar, sin clave.' : ses?.vencida ? 'Tu sesión venció. Lo que anotaste sigue guardado en este celular.' : 'Cada persona entra con su propio usuario, para saber quién anotó cada cosa.'}</p></div>`;
}
async function calendario(t, f) {
  // El iPhone abre el evento desde el motor; en modo de prueba o sin señal se arma aquí mismo
  if (!DEMO && navigator.onLine !== false) { const a = document.createElement('a'); a.href = window.API_URL + '?a=cal&f=' + f + '&t=' + encodeURIComponent(t); a.target = '_blank'; a.rel = 'noopener'; document.body.append(a); a.click(); a.remove(); return; }
  const l = s => s.replace(/([\\;,])/g, '\\$1'), x = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//OviControl//ES', 'BEGIN:VEVENT', 'UID:' + uid() + '@ovicontrol', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART;VALUE=DATE:' + f.replace(/-/g, ''), 'SUMMARY:OviControl: ' + l(t), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + l(t), 'TRIGGER:PT8H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  entrega(new Blob([x], { type: 'text/calendar' }), 'ovicontrol.ics', 'Recordatorio listo');
}
/** Compartir pide un toque directo de la persona, por eso se entrega con botones. */
async function entrega(blob, nom, t) {
  const f = new File([blob], nom, { type: blob.type }), puede = !!navigator.canShare?.({ files: [f] });
  const q = pide(`<h2>${H(t)}</h2><p>${H(nom)}</p>`, [...(puede ? [['Compartir, guardar o imprimir', 'c']] : []), [puede ? 'Abrir' : 'Abrir o descargar', 'a', puede ? 's' : ''], ['Cerrar', null, 's']]);
  const r = await q;
  if (r === 'c') { try { await navigator.share({ files: [f], title: nom }); } catch (e) { if (e.name !== 'AbortError') aviso('No se pudo compartir. Prueba con Abrir.'); } }
  if (r === 'a') { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = nom; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); if (DEMO && self !== top) aviso('En esta vista de prueba la descarga puede estar bloqueada. En la app instalada sí funciona.', 7000); }
}

/* ---------- Toques ---------- */
document.addEventListener('submit', async e => {
  e.preventDefault(); if (e.target.id === 'fm') return guardaForm();
  if (e.target.id === 'ent') { const b = e.target.querySelector('.b'); b.disabled = true; b.textContent = 'Entrando…'; const r = await entrar($('u').value, $('p').value); if (r) { mal(r); b.disabled = false; b.textContent = 'Entrar'; } else raiz('inicio'); }
});
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b || b.closest('dialog') || b.closest('#ent')) return; const d = b.dataset; if (b.closest('#fm')) e.preventDefault();
  if (d.ir) { if (NOM[d.ir]) return raiz(d.ir); if (d.ir === 'actividad') { const v = ses.visto || ''; ses.visto = new Date().toISOString(); persiste().catch(() => {}); return ir({ v: 'actividad', visto: v }); } return ir({ v: d.ir, id: d.id }); }
  if (d.an) return an(d.an) ? ir({ v: 'animal', id: d.an }) : aviso('Ese registro ya no existe.');
  if (d.form) return abreForm(d.form, d);
  if (d.ev && D.E[d.ev]) return editaEv(D.E[d.ev]);
  if (d.mov) { const m = D.M[d.mov]; F = { k: m.tipo, mov: m, v: { ...m }, n: uid() }; if (m.auto) return an(m.animal) ? ir({ v: 'animal', id: m.animal }) : aviso('Viene de la compra de un animal.'); return ir({ v: 'form' }); }
  if (d.cal) return calendario(d.cal, d.f);
  if (d.pend) { const c = { ok: { resultado: 'ok' }, fallo: { resultado: 'fallo' }, lugar: { lugar: true }, omitida: { vacuna: 'omitida' }, noproxima: { proxima: '' } }[d.pend]; await guarda([['E', d.id, c]]); return alLlegar(); }
  if (d.chip) {
    if (F && V.v === 'form') { const n = d.chip, i = +n.slice(2); if (/^cs\d/.test(n)) F.v.crias[i].sexo = d.v; else if (/^cv\d/.test(n)) F.v.crias[i].viva = d.v; else { F.v[n] = d.v; if (n === 'tipo' && d.v === 'cria' && !F.id) F.v.sinArete = true; } const y = scrollY; pintaForm(); scrollTo(0, y); }
    else { if (d.chip === 'per') V.o.per = d.v; else V[d.chip] = d.v; const y = scrollY; pinta(); scrollTo(0, y); } return;
  }
  if (d.ver) { const D1 = $('dlg'), f = D.E[d.ver]; D1.className = 'ver'; D1.innerHTML = `<img src="${H(f.mini)}" alt="Foto del ${H(fe(f.fecha))}"><button class="b s m">Cerrar</button><button class="b s m" data-borra>Borrar foto</button>`; D1.onclick = z => { if ('borra' in z.target.dataset) borraFoto(f); else if (z.target.tagName === 'BUTTON') D1.close(); }; D1.oncancel = null; D1.showModal(); fotoGrande(d.ver).then(u => { const i = D1.querySelector('img'); if (D1.open && i) i.src = u; }).catch(() => { if (!DEMO) aviso('Sin señal: se ve la foto chica.'); }); return; }
  switch (d.a) {
    case 'volver': if (F && F.toco && !await seguro('Lo que escribiste no se ha guardado. ¿Salir?', 'Salir sin guardar')) return; return volver();
    case 'guardar': return guardaForm(); case 'guardarotro': return guardaForm(true); case 'borrarev': return borraForm();
    case 'mascria': if (F.v.crias.length < 5) F.v.crias.push({ clave: claveCria(an(F.an).arete, F.v.crias.map(x => x.clave)), sexo: '', kg: '', viva: 'si' }); return pintaForm();
    case 'menoscria': F.v.crias.pop(); return pintaForm();
    case 'borraran': { const a = an(F.id), h = crias(a.id).length; if (!await seguro('¿Borrar el registro del arete ' + a.arete + ' con todo su historial? Úsalo solo si se registró por error. Si se vendió o murió, usa Vender o Dar de baja.' + (h ? ' Sus crías se conservan.' : ''), 'Borrar todo')) return; const C = [['A', a.id, { borrado: true }]]; for (const x of evs(a.id)) C.push(['E', x.id, { borrado: true }]); if (D.M['c' + a.id] && !D.M['c' + a.id].borrado) C.push(['M', 'c' + a.id, { borrado: true }]); await guarda(C); aviso('Registro borrado.'); return raiz('inicio'); }
    case 'regresar': { const a = an(V.id); if (porArete(a.arete)) return aviso('Otro animal ya usa el arete ' + a.arete + '. Cámbialo primero.'); const v = vivos(D.M).filter(m => m.tipo === 'venta' && m.animal === a.id), j = evs(a.id, 'baja'); if (!await seguro('¿Regresar el arete ' + a.arete + ' al rebaño?' + (v.length ? ' También se borra su venta.' : ''), 'Regresar')) return; await guarda([['A', a.id, { estado: 'activo', salida: '' }], ...v.map(m => ['M', m.id, { borrado: true }]), ...j.map(x => ['E', x.id, { borrado: true }])]); return pinta(); }
    case 'excel': { const y = V.y || hoy().slice(0, 4), r = await pide('<h2>Descargar en Excel</h2><p>Animales, historial, pesos, gastos y ventas. Es una copia: lo que cambies en el Excel no regresa a la app.</p>', [['Solo ' + y, y], ['Todos los años', 'todo', 's'], ['Cancelar', null, 's']]); if (!r) return; try { const x = excel(r === 'todo' ? '' : r); entrega(x.blob, x.nom, 'Excel listo'); } catch (z) { console.error(z); aviso('No se pudo generar el Excel. Intenta otra vez.'); } return; }
    case 'visto': errSubir = ''; return pintaEstado();
    case 'sinc': return sincroniza(true);
    case 'menu': return menuCuenta();
    case 'guardaaj': {
      const c = {}; for (const i of document.querySelectorAll('[data-aj]')) { const n = num(i.value); if (!Number.isInteger(n) || n < 1 || n > 400) { aviso('Revisa los días: van en números enteros.'); return i.focus(); } c[i.dataset.aj] = n; }
      if (c.destMax < c.destMin) return aviso('El destete "hasta" debe ser mayor que "desde".'); if (c.gestacion < 140 || c.gestacion > 160) return aviso('La preñez debe estar entre 140 y 160 días.'); if (c.vacuna >= c.gestacion || c.lugar >= c.gestacion) return aviso('Los avisos deben caber dentro de la preñez.');
      const o = document.querySelector('[name=comp]:checked'); if (o) c.comprador = o.value;
      await guarda([['J', 'ajustes', { ...c, resumen: 'Ajustes de la app' }]]); aviso('Cambios guardados.'); return volver();
    }
    case 'pdf': case 'pdfres': { b.disabled = true; const t = b.textContent; b.textContent = 'Generando…'; try { const r = d.a === 'pdf' ? await pdfFicha(an(V.id), V.o) : await pdfResumen(V.y || hoy().slice(0, 4)); entrega(r.blob, r.nom, 'PDF listo'); } catch (x) { console.error(x); aviso('No se pudo generar el PDF. Intenta otra vez.'); } b.disabled = false; b.textContent = t; }
  }
});
async function borraFoto(f) {
  if (!await seguro('¿Borrar la foto del ' + fe(f.fecha) + '? Se quita para todos los usuarios.', 'Borrar foto')) return;
  await guarda([['E', f.id, { borrado: true }]]); bd.quita('foto:' + f.id).catch(() => {});
  if (V.v === 'fotos') { V = { v: 'fotos', id: V.id }; const y = scrollY; pinta(); scrollTo(0, y); } aviso('Foto borrada.');
}
async function cambiaClave() {
  if (DEMO) return aviso('En la versión de prueba no hay claves.'); const v = {}; $('dlg').oninput = e => v[e.target.name] = e.target.value;
  const r = await pide('<h2>Cambiar mi clave</h2><label class="c">Clave actual' + cclave('name="a" autocomplete="current-password"') + '</label><label class="c">Clave nueva' + cclave('name="n" autocomplete="new-password"') + '<small>Mínimo 8 caracteres</small></label>', [['Cambiar', true], ['Cancelar', null, 's']]); $('dlg').oninput = null; if (!r) return;
  if ((v.n || '').length < 8) return aviso('La clave nueva debe tener al menos 8 caracteres.');
  try { const x = await api('clave', { actual: v.a, nueva: v.n }); if (!x.ok) return aviso('La clave actual no es correcta.'); ses.token = x.token; await persiste(); aviso('Clave cambiada.'); } catch { aviso('No se pudo conectar. Tu clave no cambió.'); }
}
document.addEventListener('input', e => {
  const t = e.target; if (t.id === 'q') { V.q = t.value; $('lista').innerHTML = listaB(); return; }
  if (t.dataset.aj && $('ejemplo')) { $('ejemplo').innerHTML = ejemplo(Object.fromEntries([...document.querySelectorAll('[data-aj]')].map(i => [i.dataset.aj, i.value]))); return; }
  if (!F || V.v !== 'form' || !t.closest('#fm')) return; F.toco = true;
  if (t.dataset.cria) { F.v.crias[t.dataset.cria].kg = t.value; return; } if (!t.name) return;
  F.v[t.name] = t.type === 'checkbox' ? t.checked : t.value;
  if (F.k === 'venta' && (t.name === 'kilos' || t.name === 'precioKg')) { const a = num(F.v.kilos), b = num(F.v.precioKg, 1); if (a > 0 && b > 0) { F.v.monto = String(Math.round(a * b * 100) / 100); document.querySelector('[name=monto]').value = F.v.monto; } }
});
document.addEventListener('change', async e => {
  const t = e.target, d = t.dataset, re = () => { const y = scrollY; pinta(); scrollTo(0, y); };
  if (/^(tomar|ffoto)c?$/.test(t.id)) { const x = t.files[0]; t.value = ''; if (!x) return; aviso('Preparando la foto…'); try { const f = await achica(x); if (t.id.startsWith('ffoto')) { F.foto = f; F.toco = true; const y = scrollY; pintaForm(); scrollTo(0, y); $('aviso').hidden = true; } else { const a = an(V.id), id = V.id; await guardaFoto(a, hoy(), f); aviso('Foto guardada.'); V = { v: 'fotos', id }; re(); } } catch (z) { console.error(z); aviso('No se pudo leer la foto. Intenta con otra.'); } return; }
  if (F && V.v === 'form') {
    if (t.name === 'fecha' && F.k === 'cruza') $('calc').innerHTML = cajaParto(esF(t.value) && fechasParto(t.value));
    if (t.name === 'animal' && F.k === 'venta') { const p = t.value && avance(t.value); F.v.animal = t.value; F.v.kilos = p ? String(p.u.kg) : ''; F.v.monto = ''; pintaForm(); }
    if (t.name === 'nacimiento' && F.k === 'alta') { const y = scrollY; pintaForm(); scrollTo(0, y); } return;
  }
  if (d.foto) { V[d.foto] = +t.value; re(); } if ('mes' in d) { V.m = t.value; re(); } if ('anio' in d) { V.y = t.value; re(); } if ('peso' in d) { V.a = t.value; re(); }
  if (t.name === 'para') { V.o.para = t.value; re(); } if (d.op) V.o[d.op] = t.checked;
});
document.addEventListener('focusout', () => setTimeout(() => { if (faltaPintar && V.v !== 'form' && !/^aj./.test(V.v) && !$('dlg').open && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName)) alLlegar(); }, 50));

(async () => {
  try { await carga(); } catch (e) { console.error(e); }
  if (DEMO && !Object.keys(D.A).length) siembraDemo();
  try { history.replaceState({ n: 0 }, ''); } catch { }
  pinta(); sincroniza();
  addEventListener('online', () => { enLinea = true; sincroniza(); }); addEventListener('offline', () => { enLinea = false; pintaEstado(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sincroniza(); });
  setInterval(() => { if (!document.hidden && !DEMO) sincroniza(); }, 60000);
  if (!DEMO && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(e => console.warn('sw', e));
})();
