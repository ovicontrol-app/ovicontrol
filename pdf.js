'use strict';
// PDF en hoja carta. Se generan en el celular, también sin señal.
function hoja(tit, sub) {
  const d = new window.jspdf.jsPDF({ unit: 'mm', format: 'letter' }), M = 16, W = 215.9, A = 279.4, an2 = W - 2 * M; let y = 40;
  // Helvetica solo trae letras latinas: se quita lo que no puede dibujar (emojis)
  const L = s => String(s ?? '').normalize('NFC').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/…/g, '...').replace(/[^\n\x20-\x7e\xa1-\xff]/gu, '');
  const banda = () => { d.setFillColor(31, 81, 48); d.rect(0, 0, W, 30, 'F'); d.setTextColor(255); d.setFont('helvetica', 'bold').setFontSize(20).text(L(tit), M, 14); d.setFont('helvetica', 'normal').setFontSize(10.5).text(L(sub), M, 22); d.setFont('helvetica', 'bold').setFontSize(12).text('OviControl', W - M, 14, { align: 'right' }); d.setTextColor(23, 35, 26); };
  banda();
  const cabe = h => { if (y + h > A - 18) { d.addPage(); y = 18; } };
  const o = {
    d, M, an2, get y() { return y; }, set y(v) { y = v; }, cabe, L,
    h2(t, junto = 14) { cabe(12 + junto); y += 3; d.setFont('helvetica', 'bold').setFontSize(13).setTextColor(31, 81, 48).text(L(t), M, y + 5); y += 8; d.setDrawColor(217, 224, 216).setLineWidth(.3).line(M, y, W - M, y); y += 2; d.setTextColor(23, 35, 26); },
    p(t, z = 10.5, b = 0, x = M, w = an2) { d.setFont('helvetica', b ? 'bold' : 'normal').setFontSize(z); for (const l of d.splitTextToSize(L(t), w)) { cabe(z * .46); d.setFont('helvetica', b ? 'bold' : 'normal').setFontSize(z).text(l, x, y + z * .36); y += z * .46; } },
    caja(t, c = [251, 233, 231]) { d.setFont('helvetica', 'bold').setFontSize(10.5); const l = d.splitTextToSize(L(t), an2 - 8), h = l.length * 4.9 + 5; cabe(h + 3); d.setFillColor(...c).roundedRect(M, y, an2, h, 2, 2, 'F'); d.text(l, M + 4, y + 6.2); y += h + 3; },
    /** filas: [[celda…]]; anchos en proporción */
    tabla(enc, filas, an3) {
      const tot = an3.reduce((a, b) => a + b, 0), w = an3.map(x => x / tot * an2), X = w.map((_, i) => M + w.slice(0, i).reduce((a, b) => a + b, 0));
      const cabeza = () => { d.setFillColor(241, 245, 238).rect(M, y, an2, 7, 'F'); d.setFont('helvetica', 'bold').setFontSize(9.5); enc.forEach((t, i) => d.text(L(t), X[i] + 2, y + 4.8)); y += 7; };
      cabe(18); cabeza();
      for (const f of filas) {
        d.setFont('helvetica', 'normal').setFontSize(10); let c = f.map((t, i) => d.splitTextToSize(L(t), w[i] - 4)), n = Math.max(1, ...c.map(x => x.length));
        while (n) { // Una celda muy larga se parte entre hojas
          let caben = Math.floor((A - 18 - y - 3) / 4.5); if (caben < Math.min(n, 3)) { d.addPage(); y = 18; cabeza(); d.setFont('helvetica', 'normal').setFontSize(10); caben = Math.floor((A - 18 - y - 3) / 4.5); }
          const k = Math.min(n, caben); c.forEach((x, i) => { const t = x.slice(0, k); if (t.length) d.text(t, X[i] + 2, y + 4.7, { lineHeightFactor: 1.276 }); }); y += k * 4.5 + 2.6; c = c.map(x => x.slice(k)); n -= k;
        }
        d.setDrawColor(217, 224, 216).setLineWidth(.2).line(M, y, W - M, y);
      }
      y += 3;
    },
    datos(l) { // [[etiqueta, valor]] en mosaicos
      const n = Math.min(4, l.length), w = (an2 - (n - 1) * 4) / n; for (let i = 0; i < l.length; i += n) { cabe(19); l.slice(i, i + n).forEach(([t, v], j) => { const x = M + j * (w + 4); d.setFillColor(241, 245, 238).roundedRect(x, y, w, 16, 2, 2, 'F'); let z = 14; d.setFont('helvetica', 'bold').setFontSize(z); while (d.getTextWidth(L(v)) > w - 6 && z > 8) d.setFontSize(--z); d.text(L(v), x + 3, y + 7); d.setFont('helvetica', 'normal').setFontSize(9).text(L(t), x + 3, y + 12.5); }); y += 19; }
    },
    barras(l) { const mx = Math.max(1, ...l.map(x => x[1])), w = an2 / l.length; cabe(40); l.forEach(([t, v], i) => { const h = v / mx * 24, x = M + i * w; if (v) { d.setFillColor(31, 81, 48).rect(x + 2, y + 30 - h, w - 4, h, 'F'); d.setFont('helvetica', 'bold').setFontSize(7.5).text(v >= 1000 ? (v / 1000).toFixed(1) + 'k' : String(Math.round(v)), x + w / 2, y + 28.5 - h, { align: 'center' }); } d.setFont('helvetica', 'normal').setFontSize(8.5).text(t, x + w / 2, y + 34.5, { align: 'center' }); }); d.setDrawColor(217, 224, 216).line(M, y + 30, W - M, y + 30); y += 40; },
    linea(p) {
      cabe(48); const x0 = n2(p[0].fecha), x1 = Math.max(x0 + 1, n2(p.at(-1).fecha)), k = p.map(e => +e.kg), a = Math.min(...k), b = Math.max(...k), X = f => M + 8 + (n2(f) - x0) / (x1 - x0) * (an2 - 16), Y = v => y + 34 - (b > a ? (v - a) / (b - a) : .5) * 25; let ult = -99;
      d.setDrawColor(217, 224, 216).setLineWidth(.2); [9, 21.5, 34].forEach(z => d.line(M, y + z, W - M, y + z)); d.setDrawColor(31, 81, 48).setLineWidth(.9); for (let i = 1; i < p.length; i++) d.line(X(p[i - 1].fecha), Y(k[i - 1]), X(p[i].fecha), Y(k[i]));
      p.forEach((e, i) => { const x = X(e.fecha); d.setFillColor(255, 210, 31).setDrawColor(23, 35, 26).setLineWidth(.4).circle(x, Y(k[i]), 1.4, 'FD'); if (i === p.length - 1 || (x - ult > 17 && X(p.at(-1).fecha) - x > 17)) { ult = x; d.setFont('helvetica', 'bold').setFontSize(9).text(String(k[i]), x, Y(k[i]) - 3, { align: 'center' }); d.setFont('helvetica', 'normal').setFontSize(8.5).text(fe(e.fecha, 1), x, y + 41, { align: 'center' }); } }); y += 47;
    },
    fin() { const n = d.getNumberOfPages(); for (let i = 1; i <= n; i++) { d.setPage(i); d.setFont('helvetica', 'normal').setFontSize(8.5).setTextColor(77, 90, 80); d.text('Generado el ' + fe(hoy()) + ' con OviControl', M, A - 9); d.text('Hoja ' + i + ' de ' + n, W - M, A - 9, { align: 'right' }); } return d.output('blob'); }
  };
  return o;
}
const medida = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok({ w: i.naturalWidth, h: i.naturalHeight }); i.onerror = no; i.src = u; });
/** Usa la foto grande si se consigue pronto; si no, la miniatura. */
async function fotoPdf(e) {
  let u; try { u = await Promise.race([fotoGrande(e.id), new Promise((_, n) => setTimeout(() => n(new Error('lento')), 12000))]); } catch { u = e.mini; }
  return { u, ...(await medida(u)) };
}
function pon(o, f, x, y, w, h) { const k = Math.min(w / f.w, h / f.h), a = f.w * k, b = f.h * k; o.d.addImage(f.u, 'JPEG', x + (w - a) / 2, y + (h - b) / 2, a, b); }

async function pdfFicha(a, op) {
  const para = op.para, comp = para === 'comprador', vet = para === 'veterinario', notas = para === 'completa' || (vet && op.notas), enf = !comp || aj().comprador === 'siempre' || op.enf;
  const des = op.per === 'anio' ? mas(hoy(), -365) : op.per === 'mes' ? mas(hoy(), -30) : '', E = evs(a.id).filter(e => (e.fecha || '') >= des), act = (a.estado || 'activo') === 'activo';
  const o = hoja(nombre(a), (comp ? 'Ficha para el comprador' : vet ? 'Ficha para el veterinario' : 'Ficha completa') + (des ? ', del ' + fe(des) + ' al ' + fe(hoy()) : '')), F2 = evs(a.id, 'foto').filter(e => e.mini).reverse(), nor = F2.filter(e => !e.lesion);
  const w = espera(a.id); if (w) o.caja('NO VENDER PARA CONSUMO hasta el ' + fe(mas(w.hasta, 1)) + '. Animal en días de espera por ' + w.e.que + '.');
  const s = partos(a), v = avance(a.id), y0 = o.y, ul = nor.at(-1), ma = D.A[a.madre]?.arete || a.madreTxt; let x = o.M;
  if (ul) { try { pon(o, await fotoPdf(ul), o.M, y0, 62, 48); x += 68; } catch { } }
  o.p([['Arete', a.arete + (a.sinArete ? ' (clave provisional)' : '')], ['Tipo', TIPO[a.tipo]], ['Sexo', a.sexo === 'macho' ? 'Macho' : a.sexo === 'hembra' ? 'Hembra' : ''], ['Raza', a.raza], ['Nacimiento', esF(a.nacimiento) ? (a.aprox ? 'cerca del ' : '') + fe(a.nacimiento) + (act ? ' (' + edad(a.nacimiento) + ')' : '') : ''], ['Su mamá', ma], ['Origen', a.origen === 'compra' ? 'Comprado' : 'Nació aquí'], ['Estado', act ? '' : (a.estado === 'vendido' ? 'Vendido el ' : 'Baja el ') + fe(a.salida)]].filter(z => z[1]).map(z => z[0] + ': ' + z[1]).join('\n'), 11.5, 0, x, o.an2 - (x - o.M));
  o.y = Math.max(o.y + 4, x > o.M ? y0 + 53 : 0);
  o.datos([...(a.tipo === 'borrega' ? [['Partos', String(s.n)], ['Crías anotadas', String(s.crias)]] : []), ['Último peso' + (v ? ', ' + fe(v.u.fecha, 1) : ''), v ? kg(v.u.kg) : 'Sin peso'], ...(v?.gdia !== undefined ? [['Avance por día', Math.round(v.gdia) + ' g']] : [])]);
  const pr = act && prenez(a); if (pr) o.caja('Cargada. Parto probable: ' + fe(pr.parto) + ' (entre el ' + fe(pr.de, 1) + ' y el ' + fe(pr.a, 1) + ').', [255, 226, 110]);
  const n = e => notas && e.nota ? e.nota : '', T = t => E.filter(e => e.tipo === t), sec = (t, enc, L, an3) => { if (L.length) { o.h2(t, 16); o.tabla(enc, L, an3); } }, nn = notas ? ['Notas'] : [], na = notas ? [4] : [];
  if (enf) { sec('Enfermedades', ['Fecha', 'Qué tuvo', 'Estado', ...nn], T('enfermedad').map(e => [fe(e.fecha), e.que, e.atendida ? 'Atendida' : 'En tratamiento', ...(notas ? [n(e)] : [])]), [2.2, 4, 2.6, ...na]); if (!T('enfermedad').length) { o.h2('Enfermedades', 6); o.p('Sin enfermedades anotadas' + (des ? ' en este periodo.' : '.')); } }
  else { o.h2('Enfermedades', 6); o.p('Historial médico no incluido; solicítelo al vendedor.'); }
  if (enf) sec('Medicinas', ['Fecha', 'Medicamento', 'Para', 'Dosis', 'Días', 'Espera'], T('medicina').map(e => [fe(e.fecha), e.que, e.para, e.dosis, e.dias || '', Number(e.retiro) > 0 ? pl(+e.retiro, 'día', 'días') : '']), [2.2, 3.4, 2.6, 3, 1.1, 1.6]);
  sec('Vacunas', ['Fecha', 'Vacuna', 'Dosis', 'Próxima'], T('vacuna').map(e => [fe(e.fecha), e.que, e.dosis, e.proxima ? fe(e.proxima) : '']), [2.2, 4, 3, 2.2]);
  sec('Partos', ['Fecha', 'Crías', ...nn], T('parto').map(e => [fe(e.fecha), (e.crias || []).map(criaTxt).join('\n'), ...(notas ? [n(e)] : [])]), [2.2, 5, ...na]);
  if (!comp) sec('Cruzas', ['Fecha', 'Semental', 'Resultado', ...nn], T('cruza').map(e => [fe(e.fecha), e.semental, e.resultado === 'fallo' ? 'No quedó' : e.resultado === 'ok' ? 'No volvió a calor' : '', ...(notas ? [n(e)] : [])]), [2.2, 2, 3, ...na]);
  const ps = pesos(a.id).filter(e => e.fecha >= des); if (ps.length) { o.h2('Pesos', 50); if (ps.length > 1) o.linea(ps); o.tabla(['Fecha', 'Peso', 'Cambio'], ps.map((e, i) => { const k = i ? Math.round((e.kg - ps[i - 1].kg) * 100) / 100 : 0; return [fe(e.fecha) + (e.nac ? ' (al nacer)' : ''), kg(e.kg), i ? (k >= 0 ? '+' : '-') + kg(Math.abs(k)) : '']; }).reverse(), [3, 2, 2]); }
  if (para === 'completa') {
    sec('Otros registros', ['Fecha', 'Qué pasó', 'Notas'], E.filter(e => ['destete', 'arete', 'nota', 'baja'].includes(e.tipo)).map(e => [fe(e.fecha), titulo(e) + (e.destino ? ', pasó a ' + (e.destino === 'borrega' ? 'borregas' : e.destino) : ''), e.nota]), [2.2, 4, 4]);
    const m = ix().movs.filter(z => z.animal === a.id && z.fecha >= des); sec('Compra y venta', ['Fecha', 'Concepto', 'Monto'], m.map(z => [fe(z.fecha), z.tipo === 'venta' ? 'Venta' + (z.kilos ? ', ' + kg(z.kilos) : '') + (z.comprador ? ', ' + z.comprador : '') : z.concepto, $$(z.monto)]), [2.2, 5, 2]);
    if (a.notas) { o.h2('Señas o notas'); o.p(a.notas); }
  }
  const les = vet || para === 'completa' ? F2.filter(e => e.lesion && e.fecha >= des).slice(-6) : [], av = op.fotos ? nor.filter(e => e.fecha >= des) : [], cu = av.length > 6 ? [0, 1, 2, 3, 4, 5].map(i => av[Math.round(i * (av.length - 1) / 5)]) : av;
  for (const [t, G] of [['Fotos de la lesión', les], ['Avance en fotos', cu]]) if (G.length) {
    o.h2(t, 58); const W3 = (o.an2 - 8) / 3; for (let i = 0; i < G.length; i += 3) { o.cabe(56); const y = o.y + 1; for (const [j, e] of G.slice(i, i + 3).entries()) { const X = o.M + j * (W3 + 4); try { pon(o, await fotoPdf(e), X, y, W3, 44); } catch { } const k = pesoCerca(a.id, e.fecha); o.d.setFont('helvetica', 'normal').setFontSize(9.5).text(fe(e.fecha) + (k ? ', ' + kg(k) : ''), X + W3 / 2, y + 49, { align: 'center' }); } o.y = y + 54; }
  }
  return { blob: o.fin(), nom: 'Ficha arete ' + a.arete.replace(/[^\p{L}\d-]+/gu, ' ') + (comp ? ' comprador' : vet ? ' veterinario' : '') + '.pdf' };
}
async function pdfResumen(y) {
  const o = hoja('Resumen ' + y, 'Dinero, pesos, partos y destetes'), r = resumen(y), E = vivos(D.E).filter(e => (e.fecha || '').startsWith(y)), Pa = E.filter(e => e.tipo === 'parto'), C = Pa.flatMap(e => e.crias || []), De = E.filter(e => e.tipo === 'destete'), por = L => MES.map((m, i) => [m, L.filter(e => +e.fecha.slice(5, 7) === i + 1).length]);
  o.datos([['Invertido', $$(r.g)], ['Vendido', $$(r.v)], [r.v >= r.g ? 'Ganancia' : 'Falta por recuperar', $$(Math.abs(r.v - r.g))], ['Animales vendidos', String(r.nv)], ['Partos', String(Pa.length)], ['Crías nacidas', String(C.length)], ['Vivas al nacer', C.length ? Math.round(C.filter(c => c.viva !== false).length / C.length * 100) + '%' : 'Sin partos'], ['Destetes', String(De.length)]]);
  o.h2('Rebaño de hoy'); o.tabla(['Borregas', 'Engorda', 'Sementales', 'Crías', 'Total'], [[activos('borrega').length, activos('engorda').length, activos('semental').length, activos('cria').length, activos().length]], [1, 1, 1, 1, 1]);
  const G = porCat(gastos(y)); if (G.length) { o.h2('En qué se gastó'); o.tabla(['Tipo de gasto', 'Total', 'Parte'], G.map(([k, v]) => [k, $$(v), Math.round(v / r.g * 100) + '%']), [4, 2, 1]); o.h2('Gasto por mes', 40); o.barras(MES.map((m, i) => [m, r.gm[i]])); }
  const V2 = ventas(y); if (V2.length) { o.h2('Ventas'); o.tabla(['Fecha', 'Arete', 'Kilos', 'Total', 'Comprador'], V2.map(v => [fe(v.fecha), v.arete, v.kilos ? kg(v.kilos) : '', $$(v.monto), v.comprador]), [2, 1.4, 1.6, 2, 3]); }
  if (Pa.length) { o.h2('Partos por mes', 40); o.barras(por(Pa)); } if (De.length) { o.h2('Destetes por mes', 40); o.barras(por(De)); }
  const le = lentos(), en = activos('engorda').map(a => [a, avance(a.id)]).filter(x => x[1]); if (en.length) { o.h2('Engorda'); o.tabla(['Arete', 'Último peso', 'Fecha', 'Gramos por día', 'Avance'], en.map(([a, v]) => [a.arete, kg(v.u.kg), fe(v.u.fecha), v.gdia === undefined ? 'Falta otro peso' : Math.round(v.gdia), v.gdia === undefined ? '' : le.has(a.id) ? 'Va lento' : 'Va bien']), [1.4, 2, 2.2, 2.2, 1.8]); }
  return { blob: o.fin(), nom: 'OviControl resumen ' + y + '.pdf' };
}
