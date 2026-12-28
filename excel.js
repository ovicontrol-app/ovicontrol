'use strict';
// Excel de salida, hecho en el celular y sin librerías. Un .xlsx es un zip con archivos XML.
const CRC = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return b => { let c = ~0; for (const x of b) c = t[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; }; })();
function zip(arch) {
  const T = new TextEncoder(), partes = [], indice = []; let pos = 0;
  const cab = (firma, extra) => { const b = new Uint8Array(extra.reduce((s, x) => s + x[1], 4)), v = new DataView(b.buffer); v.setUint32(0, firma, true); let p = 4; for (const [n, l] of extra) { l === 4 ? v.setUint32(p, n, true) : v.setUint16(p, n, true); p += l; } return b; };
  for (const [nom, txt] of arch) {
    const n = T.encode(nom), d = T.encode(txt), c = [[20, 2], [0x800, 2], [0, 2], [0, 2], [33, 2], [CRC(d), 4], [d.length, 4], [d.length, 4], [n.length, 2], [0, 2]], l = cab(0x04034b50, c);
    partes.push(l, n, d); indice.push(cab(0x02014b50, [[20, 2], ...c, [0, 2], [0, 2], [0, 2], [0, 4], [pos, 4]]), n); pos += l.length + n.length + d.length;
  }
  const t = indice.reduce((s, x) => s + x.length, 0);
  return new Blob([...partes, ...indice, cab(0x06054b50, [[0, 2], [0, 2], [arch.length, 2], [arch.length, 2], [t, 4], [pos, 4], [0, 2]])], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
const XS = { t: 0, n: 1, k: 2, d: 3, m: 4, tit: 5, nota: 6, enc: 7, tot: 8, totk: 9, totm: 10 };   // estilos
/** hoja: {nom, tit, cols: [[título, ancho, clase, sumar]], filas} clase: t texto, a arete, n número, k kilos, d fecha, m dinero */
function hojaXml(h) {
  const X = s => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';'), L = i => String.fromCharCode(65 + i), fin = Math.max(5, h.filas.length + 4);
  const txt = (r, v, s) => `<c r="${r}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`, nu = (r, v, s) => `<c r="${r}" s="${s}"><v>${v}</v></c>`;
  const celda = (r, v, k) => {
    if (v === null || v === undefined || v === '') return `<c r="${r}" s="${XS[k] ?? 0}"/>`;
    if (k === 'd') return esF(v) ? nu(r, n2(v) + 25569, XS.d) : txt(r, v, 0);
    if (k === 'a') return /^(0|[1-9]\d{0,9})$/.test(v) ? nu(r, v, 0) : txt(r, v, 0);
    return k !== 't' && Number.isFinite(Number(v)) ? nu(r, Number(v), XS[k]) : txt(r, v, 0);
  };
  const sumas = h.cols.map((c, i) => c[3] ? `<c r="${L(i)}3" s="${c[2] === 'm' ? XS.totm : XS.totk}"><f>SUBTOTAL(109,${L(i)}5:${L(i)}${fin})</f><v>${suma(h.filas.map(f => f[i]))}</v></c>` : i === 0 && h.cols.some(c => c[3]) ? txt('A3', 'Total', XS.tot) : '').join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0" showGridLines="0"><pane ySplit="4" topLeftCell="A5" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${h.cols.map((c, i) => `<col min="${i + 1}" max="${i + 1}" width="${Math.max(c[1], ...c[0].split(' ').map(p => p.length + 5))}" customWidth="1"/>`).join('')}</cols><sheetData><row r="1" ht="24" customHeight="1">${txt('A1', h.tit, XS.tit)}</row><row r="2">${txt('A2', 'Copia de consulta del ' + fe(hoy()) + '. Lo que cambies aquí no regresa a la app.', XS.nota)}</row><row r="3">${sumas}</row><row r="4" ht="34" customHeight="1">${h.cols.map((c, i) => txt(L(i) + 4, c[0], XS.enc)).join('')}</row>${h.filas.map((f, j) => `<row r="${j + 5}">${f.map((v, i) => celda(L(i) + (j + 5), v, h.cols[i][2])).join('')}</row>`).join('')}</sheetData><autoFilter ref="A4:${L(h.cols.length - 1)}${fin}"/><pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup orientation="landscape" fitToHeight="0"/></worksheet>`;
}
function libro(H1) {
  const x = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', M = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P1 = 'http://schemas.openxmlformats.org/package/2006/', CT = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
  const f = (z, b, c) => `<font>${b ? '<b/>' : ''}<sz val="${z}"/><color rgb="FF${c}"/><name val="Calibri"/></font>`, r = c => `<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/></patternFill></fill>`, s = (n, fo, fi, w) => `<xf numFmtId="${n}" fontId="${fo}" fillId="${fi}" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="${w === 1 ? 'top' : 'center'}"${w ? ' wrapText="1"' : ''}${w && (n === 0 || n === 164) ? ' horizontal="left" indent="1"' : ''}/></xf>`;
  const estilos = `${x}<styleSheet xmlns="${M}"><numFmts count="3"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/><numFmt numFmtId="165" formatCode="&quot;$&quot;#,##0.00"/><numFmt numFmtId="166" formatCode="#,##0.0#"/></numFmts><fonts count="5">${f(11, 0, '17231A')}${f(16, 1, '1F5130')}${f(10, 0, '4D5A50')}${f(11, 1, 'FFFFFF')}${f(11, 1, '17231A')}</fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${r('1F5130')}${r('FFD21F')}</fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="11">${s(0, 0, 0, 1)}${s(1, 0, 0, 1)}${s(166, 0, 0, 1)}${s(164, 0, 0, 1)}${s(165, 0, 0, 1)}${s(0, 1, 0)}${s(0, 2, 0)}${s(0, 3, 2, 2)}${s(0, 4, 3)}${s(166, 4, 3)}${s(165, 4, 3)}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  return zip([['[Content_Types].xml', `${x}<Types xmlns="${P1}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${CT}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${CT}styles+xml"/>${H1.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${CT}worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `${x}<Relationships xmlns="${P1}relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${x}<workbook xmlns="${M}" xmlns:r="${R}"><sheets>${H1.map((h, i) => `<sheet name="${h.nom}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><definedNames>${H1.map((h, i) => `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">${h.nom}!$A$4:$${String.fromCharCode(64 + h.cols.length)}$${Math.max(5, h.filas.length + 4)}</definedName>`).join('')}</definedNames></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${x}<Relationships xmlns="${P1}relationships">${H1.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId99" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', estilos], ...H1.map((h, i) => [`xl/worksheets/sheet${i + 1}.xml`, hojaXml(h)])]);
}
/** y: año, o '' para todo. La hoja Animales siempre lleva todo el rebaño, con vendidos y bajas. */
function excel(y) {
  const per = y ? ', ' + y : ', todo', T = ix().todos, en = f => (f || '').startsWith(y), sx = s => s === 'macho' ? 'Macho' : s === 'hembra' ? 'Hembra' : '', por = (a, b) => (a || '').localeCompare(b || '');
  const animales = T.map(a => { const v = avance(a.id), b = a.tipo === 'borrega' ? partos(a) : null; return [a.arete, TIPO[a.tipo], sx(a.sexo), a.raza, a.nacimiento, a.aprox ? 'Sí' : '', D.A[a.madre]?.arete || a.madreTxt, v?.u.kg, v?.u.fecha, b?.n, b?.crias, { vendido: 'Vendido', baja: 'Baja' }[a.estado] || 'Activo', a.salida, a.origen === 'compra' ? 'Comprado' : 'Nació aquí', a.notas]; });
  const E = T.flatMap(a => evs(a.id).filter(e => en(e.fecha)).map(e => [a, e])).sort((p, q) => por(p[1].fecha, q[1].fecha) || por(p[1].creado, q[1].creado));
  const que = e => ({ cruza: e.resultado === 'fallo' ? 'No quedó' : '', parto: pl((e.crias || []).length, 'cría', 'crías'), enfermedad: e.que, medicina: e.que, vacuna: e.que, destete: e.kg ? kg(e.kg) : '', arete: e.nuevo, baja: e.causa })[e.tipo] || '';
  const hist = E.filter(([, e]) => e.tipo !== 'peso' && e.tipo !== 'foto').map(([a, e]) => [e.fecha, a.arete, TIPO[a.tipo], EV[e.tipo] || e.tipo, que(e), detalle({ ...e, nota: '' }), e.nota, e.por]);
  const pe = T.flatMap(a => pesos(a.id).map((e, i, l) => { const p = l.slice(0, i).filter(x => x.fecha < e.fecha).at(-1); return [a, e, p]; })).filter(x => en(x[1].fecha)).map(([a, e, p]) => [a.arete, TIPO[a.tipo], e.fecha, e.kg, p ? Math.round((e.kg - p.kg) * 100) / 100 : '', p ? Math.round((e.kg - p.kg) / dias(p.fecha, e.fecha) * 1000) : '', e.nac ? 'Al nacer' : e.tipo === 'destete' ? 'Al destete' : '', e.por]);
  const mo = l => [...l].reverse();
  const H1 = [
    { nom: 'Animales', tit: 'Animales', cols: [['Arete', 9, 'a'], ['Tipo', 11, 't'], ['Sexo', 10, 't'], ['Raza', 14, 't'], ['Nacimiento', 12, 'd'], ['Fecha aproximada', 13, 't'], ['Mamá', 9, 'a'], ['Último peso (kg)', 12, 'k'], ['Fecha del peso', 12, 'd'], ['Partos', 9, 'n'], ['Crías anotadas', 11, 'n'], ['Estado', 11, 't'], ['Fecha de salida', 12, 'd'], ['Origen', 12, 't'], ['Notas', 34, 't']], filas: animales },
    { nom: 'Historial', tit: 'Historial' + per, cols: [['Fecha', 12, 'd'], ['Arete', 9, 'a'], ['Tipo de animal', 12, 't'], ['Registro', 13, 't'], ['Qué', 24, 't'], ['Detalle', 38, 't'], ['Notas', 34, 't'], ['Anotó', 13, 't']], filas: hist },
    { nom: 'Pesos', tit: 'Pesos' + per, cols: [['Arete', 9, 'a'], ['Tipo de animal', 12, 't'], ['Fecha', 12, 'd'], ['Peso (kg)', 11, 'k'], ['Cambio (kg)', 11, 'k'], ['Gramos por día', 11, 'n'], ['Momento', 12, 't'], ['Anotó', 13, 't']], filas: pe },
    { nom: 'Gastos', tit: 'Gastos' + per, cols: [['Fecha', 12, 'd'], ['Tipo de gasto', 21, 't'], ['Qué se compró', 30, 't'], ['Cantidad', 16, 't'], ['Costo', 14, 'm', 1], ['Anotó', 13, 't']], filas: mo(gastos(y)).map(m => [m.fecha, m.categoria, m.concepto, m.cantidad, m.monto, m.por]) },
    { nom: 'Ventas', tit: 'Ventas' + per, cols: [['Fecha', 12, 'd'], ['Arete', 9, 'a'], ['Kilos', 11, 'k', 1], ['Precio por kilo', 13, 'm'], ['Total', 14, 'm', 1], ['Comprador', 26, 't'], ['Notas', 30, 't'], ['Anotó', 13, 't']], filas: mo(ventas(y)).map(m => [m.fecha, m.arete, m.kilos, m.precioKg, m.monto, m.comprador, m.nota, m.por]) }
  ];
  return { blob: libro(H1), nom: 'OviControl ' + (y || 'completo') + '.xlsx' };
}
