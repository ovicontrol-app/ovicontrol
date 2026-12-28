'use strict';
// Modo de prueba: datos de ejemplo guardados solo en este celular. No se usa cuando config.js tiene la dirección del motor.
async function demoApi(a, p) {
  await new Promise(r => setTimeout(r, 120));
  if (a === 'entrar') return { ok: true, token: 'demo', usuario: p.usuario || 'jonathan', nombre: (p.usuario || 'jonathan').replace(/^./, m => m.toUpperCase()), rol: 'ADMIN' };
  if (a === 'lote') return { ok: true, rev: 1, malos: [], cambios: {} };
  if (a === 'foto') return { ok: true, archivo: 'demo' };
  if (a === 'clave') return { ok: true, token: 'demo' };
  return { ok: false, error: 'demo' };
}
function siembraDemo() {
  const h = hoy(), f = n => mas(h, -n); let k = 0;
  const cre = n => new Date(Date.now() - n * 864e5 - (++k) * 6e4).toISOString();
  const A = (arete, tipo, sexo, edadD, x = {}) => { const id = 'a' + arete.replace('-', ''); D.A[id] = { id, arete, tipo, sexo, nacimiento: f(edadD), raza: 'Pelibuey', estado: 'activo', origen: 'nacio', creado: cre(200), por: 'Jonathan', auto: true, ...x }; return id; };
  const E = (animal, tipo, n, x = {}, por = 'Jonathan') => { const id = 'e' + (++k); D.E[id] = { id, animal, arete: D.A[animal].arete, tipo, fecha: f(n), creado: cre(n), por, ...x }; };
  const M = (n, x, por = 'Haziel') => { const id = 'm' + (++k); D.M[id] = { id, fecha: f(n), creado: cre(n), por, ...x }; };
  const sem = A('1', 'semental', 'macho', 1100);
  const b = {}; for (const [n, e, pp] of [[3, 1010, 1], [5, 900, 0], [7, 980, 1], [8, 760, 1], [11, 700, 1], [12, 1200, 2], [14, 690, 0], [15, 1300, 3], [16, 420, 0]]) b[n] = A(String(n), 'borrega', 'hembra', e, { partosPrevios: pp });
  E(b[3], 'cruza', 196, { semental: '1' }); E(b[3], 'parto', 46, { crias: [{ clave: '3-A', sexo: 'hembra', kg: 3.4, viva: true }, { clave: '3-B', sexo: 'macho', kg: 3.8, viva: true }] });
  E(b[3], 'enfermedad', 30, { que: 'Mastitis', atendida: true, nota: 'Ubre inflamada del lado derecho' }, 'Haziel'); E(b[3], 'medicina', 29, { que: 'Antibiótico (ejemplo)', para: 'Mastitis', dosis: 'La que indicó el veterinario', dias: 3, retiro: 20 }, 'Haziel');
  E(b[3], 'peso', 75, { kg: 50.5 }); E(b[3], 'peso', 16, { kg: 52 });
  A('3-A', 'cria', 'hembra', 46, { madre: b[3], sinArete: true }); A('3-B', 'cria', 'macho', 46, { madre: b[3], sinArete: true });
  E('a3A', 'peso', 46, { kg: 3.4, nac: true, auto: true }); E('a3B', 'peso', 46, { kg: 3.8, nac: true, auto: true });
  E(b[5], 'parto', 82, { crias: [{ clave: '41', sexo: 'macho', kg: 3.6, viva: true }] }); A('41', 'cria', 'macho', 82, { madre: b[5] }); E('a41', 'peso', 82, { kg: 3.6, nac: true, auto: true }); E('a41', 'peso', 4, { kg: 17.2 });
  E(b[12], 'cruza', 147, { semental: '1', resultado: 'ok', lugar: true, vacuna: 'omitida' }); E(b[7], 'cruza', 133, { semental: '1', resultado: 'ok' }); E(b[14], 'cruza', 17, { semental: '1' }, 'Haziel');
  E(b[8], 'parto', 210, { crias: [{ sexo: 'macho', kg: 3.5, viva: true }, { sexo: 'hembra', kg: 3.1, viva: true }] }); E(b[15], 'parto', 240, { crias: [{ sexo: 'macho', kg: 3.9, viva: true }, { sexo: 'macho', kg: 3.2, viva: false }] });
  for (const [n, p] of [[21, [24, 30, 34.2, 38]], [24, [22.5, 28, 32, 35.5]], [26, [22, 26.9, 30.5, 34]], [29, [23, 26, 27.6, 29]], [30, [21, 26, 29.7, 33]]]) { const id = A(String(n), 'engorda', 'macho', 230); p.forEach((w, i) => E(id, 'peso', 86 - i * 23 - (i === 3 ? 1 : 0), { kg: w }, i % 2 ? 'Haziel' : 'Jonathan')); E(id, 'destete', 130, { kg: w0(p[0]), destino: 'engorda' }); }
  function w0(x) { return +(x - 7).toFixed(1); }
  const v = A('18', 'engorda', 'macho', 260, { estado: 'vendido', salida: f(18) }); M(18, { tipo: 'venta', animal: v, arete: '18', kilos: 42, precioKg: 80, monto: 3360, comprador: 'Comprador de ejemplo' }, 'Jonathan');
  for (let i = 0; i < 6; i++) { M(3 + i * 30, { tipo: 'gasto', categoria: 'Comida', concepto: 'Pacas y grano', cantidad: '8 pacas', monto: 1850 + (i * 137) % 400 }); if (i % 2 === 0) M(9 + i * 30, { tipo: 'gasto', categoria: 'Medicinas', concepto: 'Medicamento', monto: 420 }); }
  M(12, { tipo: 'gasto', categoria: 'Material y corral', concepto: 'Malla', monto: 260 }, 'Jonathan');
  version++;
}
