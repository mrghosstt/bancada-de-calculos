// Bancada de Cálculos: fórmulas e formulários de cada calculadora
const PI = Math.PI;
const fmt = (x, d = 2) => x.toLocaleString('pt-BR', { maximumFractionDigits: d });
const F = (k, l, v) => ({ k, l, v });
const S = (k, l, opts, v) => ({ k, l, opts, v: v || opts[0] });

const VC = { 'Aço baixo carbono': [28, 180], 'Aço inox': [15, 110], 'Alumínio': [90, 400], 'Latão': [60, 250], 'Ferro fundido': [20, 120] };
const RHO = { 'Aço carbono': 7.85, 'Aço inox': 8.0, 'Alumínio': 2.7, 'Latão': 8.5, 'Cobre': 8.96, 'Ferro fundido': 7.2 };
const ROSCAS = { M3: 0.5, M4: 0.7, M5: 0.8, M6: 1, M8: 1.25, M10: 1.5, M12: 1.75, M14: 2, M16: 2, M18: 2.5, M20: 2.5, M24: 3 };
const CONV = {
  'mm → polegada': x => [x / 25.4, 'pol'],
  'polegada → mm': x => [x * 25.4, 'mm'],
  'kgf·m → N·m': x => [x * 9.80665, 'N·m'],
  'N·m → kgf·m': x => [x / 9.80665, 'kgf·m'],
  'psi → bar': x => [x * 0.0689476, 'bar'],
  'bar → psi': x => [x / 0.0689476, 'psi'],
  'cv → kW': x => [x * 0.73549875, 'kW'],
  'kW → cv': x => [x / 0.73549875, 'cv'],
  'HP → cv': x => [x * 1.01387, 'cv'],
  'kg → lb': x => [x * 2.2046226, 'lb'],
  'hectare → m²': x => [x * 10000, 'm²']
};

const CALCS = {
  polias: {
    fields: [F('n1', 'Rotação do motor (rpm)', 1750), F('d1', 'Polia motora (mm)', 100), F('d2', 'Polia movida (mm)', 200), F('c', 'Distância entre centros (mm)', 500)],
    calc: v => {
      if (v.c <= (v.d1 + v.d2) / 2) return 'A distância entre centros precisa ser maior que a soma dos raios das polias.';
      return [
        ['Rotação da polia movida', fmt(v.n1 * v.d1 / v.d2, 1) + ' rpm'],
        ['Comprimento da correia', fmt(2 * v.c + PI * (v.d1 + v.d2) / 2 + (v.d2 - v.d1) ** 2 / (4 * v.c), 0) + ' mm'],
        ['Velocidade da correia', fmt(PI * v.d1 * v.n1 / 60000) + ' m/s']
      ];
    }
  },
  engrenagens: {
    fields: [F('z1', 'Dentes da motora', 20), F('z2', 'Dentes da movida', 60), F('n1', 'Rotação de entrada (rpm)', 1750), F('t1', 'Torque de entrada (N·m)', 10), F('e', 'Rendimento (%)', 95), F('m', 'Módulo (mm)', 2)],
    calc: v => {
      if (!Number.isInteger(v.z1) || !Number.isInteger(v.z2)) return 'O número de dentes precisa ser inteiro.';
      if (v.e > 100) return 'O rendimento não pode passar de 100%.';
      const i = v.z2 / v.z1;
      return [
        ['Relação de transmissão', fmt(i, 3) + ' : 1'],
        ['Rotação de saída', fmt(v.n1 / i, 1) + ' rpm'],
        ['Torque de saída', fmt(v.t1 * i * v.e / 100) + ' N·m'],
        ['Distância entre centros', fmt(v.m * (v.z1 + v.z2) / 2) + ' mm']
      ];
    }
  },
  potencia: {
    fields: [F('p', 'Potência (cv)', 5), F('n', 'Rotação (rpm)', 1750)],
    calc: v => {
      const w = v.p * 735.49875, t = w / (2 * PI * v.n / 60);
      return [
        ['Torque', fmt(t) + ' N·m'],
        ['Torque', fmt(t / 9.80665) + ' kgf·m'],
        ['Potência', fmt(w / 1000) + ' kW']
      ];
    }
  },
  corte: {
    fields: [S('mat', 'Material', Object.keys(VC)), S('fer', 'Ferramenta', ['Aço rápido (HSS)', 'Metal duro']), F('d', 'Diâmetro da peça ou broca (mm)', 20), F('av', 'Avanço (mm/volta)', 0.1)],
    calc: v => {
      const vc = VC[v.mat][v.fer === 'Metal duro' ? 1 : 0];
      const r = vc * 1000 / (PI * v.d);
      return [
        ['Velocidade de corte sugerida', fmt(vc) + ' m/min'],
        ['Rotação', fmt(r, 0) + ' rpm'],
        ['Velocidade de avanço', fmt(r * v.av, 0) + ' mm/min']
      ];
    }
  },
  rosca: {
    fields: [S('r', 'Rosca métrica grossa', Object.keys(ROSCAS), 'M8')],
    calc: v => {
      const d = +v.r.slice(1), p = ROSCAS[v.r];
      return [
        ['Passo', fmt(p) + ' mm'],
        ['Broca antes do macho', fmt(d - p) + ' mm']
      ];
    }
  },
  peso: {
    fields: [S('mat', 'Material', Object.keys(RHO)), S('fo', 'Formato', ['Barra redonda', 'Barra quadrada', 'Chapa', 'Tubo redondo']), F('a', 'Diâmetro, lado ou largura (mm)', 50), F('b', 'Espessura (chapa ou tubo, mm)', 3), F('l', 'Comprimento (mm)', 1000), F('q', 'Quantidade', 1)],
    calc: v => {
      if (!Number.isInteger(v.q)) return 'A quantidade precisa ser um número inteiro.';
      let s;
      if (v.fo === 'Barra redonda') s = PI * v.a ** 2 / 4;
      else if (v.fo === 'Barra quadrada') s = v.a ** 2;
      else if (v.fo === 'Chapa') s = v.a * v.b;
      else {
        if (2 * v.b >= v.a) return 'A espessura do tubo precisa ser menor que metade do diâmetro.';
        s = PI * (v.a ** 2 - (v.a - 2 * v.b) ** 2) / 4;
      }
      const kg = s * v.l * RHO[v.mat] / 1e6;
      return [
        ['Peso por peça', fmt(kg, 3) + ' kg'],
        ['Peso total', fmt(kg * v.q, 3) + ' kg']
      ];
    }
  },
  cilindro: {
    fields: [F('d', 'Diâmetro do êmbolo (mm)', 63), F('h', 'Diâmetro da haste (mm)', 36), F('p', 'Pressão (bar)', 150), F('q', 'Vazão da bomba (L/min)', 20)],
    calc: v => {
      if (v.h >= v.d) return 'A haste precisa ser menor que o êmbolo.';
      const a = PI * v.d ** 2 / 4, b = a - PI * v.h ** 2 / 4, k = v.p * 0.1, s = v.q * 1e6 / 60;
      return [
        ['Força no avanço', fmt(a * k / 9806.65) + ' tf'],
        ['Força no retorno', fmt(b * k / 9806.65) + ' tf'],
        ['Velocidade de avanço', fmt(s / a, 0) + ' mm/s'],
        ['Velocidade de retorno', fmt(s / b, 0) + ' mm/s']
      ];
    }
  },
  conversor: {
    anyNumber: true,
    fields: [S('c', 'Conversão', Object.keys(CONV)), F('x', 'Valor', 1)],
    calc: v => {
      const [y, u] = CONV[v.c](v.x);
      return [['Resultado', fmt(y, 4) + ' ' + u]];
    }
  }
};

function num(s) {
  s = String(s).trim();
  if (s.includes(',') || /^-?[1-9]\d{0,2}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
  return s === '' ? NaN : Number(s);
}

function renderField(f) {
  const id = 'i_' + f.k;
  const ctrl = f.opts
    ? `<select id="${id}" name="${f.k}">${f.opts.map(o => `<option${o === f.v ? ' selected' : ''}>${o}</option>`).join('')}</select>`
    : `<input id="${id}" name="${f.k}" inputmode="decimal" autocomplete="off" value="${String(f.v).replace('.', ',')}">`;
  return `<label class="field" for="${id}"><span>${f.l}</span>${ctrl}</label>`;
}

function update(form, calc, out) {
  const v = {};
  let ok = true;
  for (const f of calc.fields) {
    const el = form.querySelector(`[name="${f.k}"]`);
    if (f.opts) { v[f.k] = el.value; continue; }
    const x = num(el.value);
    v[f.k] = x;
    if (calc.anyNumber ? !Number.isFinite(x) : !(x > 0)) ok = false;
  }
  const res = ok ? calc.calc(v) : 'Preencha todos os campos com números maiores que zero.';
  if (typeof res === 'string') { out.innerHTML = `<p class="msg">${res}</p>`; return; }
  out.innerHTML = res.map(([a, b]) => `<div class="row"><span>${a}</span><strong>${b}</strong></div>`).join('');
}

if (typeof document !== 'undefined') {
  const key = document.body && document.body.dataset.calc;
  const form = document.getElementById('form');
  if (key && CALCS[key] && form) {
    const calc = CALCS[key];
    const out = document.getElementById('out');
    form.innerHTML = calc.fields.map(renderField).join('');
    form.addEventListener('input', () => update(form, calc, out));
    form.addEventListener('submit', e => e.preventDefault());
    update(form, calc, out);
  }
}
if (typeof module !== 'undefined') module.exports = { CALCS, num };
