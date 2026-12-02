// Montagem das folhas de check-list para impressão (A4).
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');

  window.FOLHA_CSS = `
.folha{width:190mm;min-height:270mm;margin:0 auto;padding:0;font:9.5pt/1.25 Arial,Helvetica,sans-serif;color:#111;background:#fff;page-break-after:always;break-after:page;display:flex;flex-direction:column}
.folha:last-child{page-break-after:auto;break-after:auto}
.folha .tt{text-align:center;margin-bottom:3mm}.folha .tt h1{font:700 14pt Arial,sans-serif;margin:0}.folha .tt p{margin:1mm 0 0;font-size:9pt;color:#333}
.folha table{border-collapse:collapse;width:100%}
.folha .cab td{border:1px solid #9aa3ab;padding:1.6mm 2mm;font-size:8.5pt;vertical-align:top}
.folha .cab b{font-weight:700}
.folha .grid{column-count:2;column-gap:3mm;margin-top:3.5mm}
.folha .sec{break-inside:avoid;page-break-inside:avoid;border:1px solid #1f3a5a;margin-bottom:3mm;display:inline-block;width:100%}
.folha .sec h2{background:#1f3a5a;color:#fff;font:700 8pt Arial,sans-serif;margin:0;padding:1.6mm 2mm;text-transform:uppercase}
.folha .sec th{background:#e6eaef;font:700 6.8pt Arial,sans-serif;padding:1mm;border:1px solid #c3cbd3;text-align:center}
.folha .sec td{border:1px solid #c3cbd3;height:7.4mm;padding:0 1.5mm;font-size:8pt}
.folha .sec td:first-child{white-space:nowrap}
.folha .obs{border:1px solid #1f3a5a;margin-top:1mm}.folha .obs h2{background:#1f3a5a;color:#fff;font:700 8pt Arial,sans-serif;margin:0;padding:1.6mm 2mm}.folha .obs div{height:22mm;padding:1.5mm 2mm;font-size:8.5pt}
.folha .ass{display:grid;grid-template-columns:1fr 1fr;gap:20mm;margin-top:14mm;text-align:center;font-size:8.5pt}
.folha .ass .l{border-top:1px solid #333;margin:0 10mm 1.5mm;padding-top:1.2mm}
.folha .ass .d{margin-top:2.5mm}
.folha.se .sec td{height:6.2mm}.folha.se .obs div{height:15mm}.folha.se .ass{margin-top:10mm}
.folha .nota{font-size:7.5pt;color:#555;margin-top:auto;padding-top:3mm;display:flex;justify-content:space-between}
`;

  const tituloTipo = p => p.tipo === 'se' ? 'CHECK-LIST DE SEGURANÇA ELÉTRICA' : 'CHECK-LIST DE CALIBRAÇÃO';

  // p: procedimento; r: dados da OS (ou {} para folha em branco); o: {classe:'I'|'II', secoes:[índices], tecnico, equipamento}
  window.folhaHTML = function (p, r, o) {
    r = r || {}; o = o || {};
    const classe2 = p.tipo === 'se' && o.classe === 'II';
    let secs = p.secoes.map((s, i) => ({ ...s, i }));
    if (o.secoes) secs = secs.filter(s => o.secoes.includes(s.i));
    if (classe2) secs = secs.filter(s => !s.terra).map(s => ({ ...s, pontos: s.pontos.filter(x => !/falha no terra/i.test(x)) }));
    const nomeProc = p.tipo === 'se' ? `${p.codigo} - ${p.nome} (CLASSE ${classe2 ? 'II' : 'I'}) ${p.versao}` : `${p.codigo} - ${p.nome} ${p.versao}`;
    const equip = r.equip || o.equipamento || p.equipamento || '';
    const tipo = p.tipo === 'se' ? 'SEGURANÇA ELÉTRICA' : (r.tipo || 'CALIBRAÇÃO');
    const cel = (l, v) => `<b>${l}:</b> ${esc(v || '')}`;
    const cab = `<table class="cab"><tr><td style="width:42%">${cel('Nº da OS', r.os)}</td><td style="width:30%">${cel('Tipo', tipo)}</td><td>${cel('TAG', r.tag)}</td></tr>
<tr><td>${cel('Equipamento', equip)}</td><td>${cel('Modelo', r.modelo)}</td><td>${cel('Setor', r.setor)}</td></tr>
<tr><td>${cel('Nº de Série', r.serie)}</td><td>${cel('Fabricante', r.fab)}</td><td>${cel('Patrimônio', r.pat)}</td></tr>
<tr><td>${cel(p.instrumento + ' / Nº série', '')}</td><td>${cel('Temp. ambiente (°C)', '')}</td><td>${cel('Umidade (%)', '')}</td></tr></table>`;
    const tab = (s, n) => {
      const num = pad(n + 1);
      if (s.se) return `<div class="sec"><h2>${num} ${esc(s.titulo)}</h2><table><tr><th style="width:46%">PONTO</th><th>VVC (${s.unidade})</th><th>LEITURA 1 (${s.unidade})</th></tr>${s.pontos.map(x => `<tr><td>${esc(x)}</td><td></td><td></td></tr>`).join('')}</table></div>`;
      if (s.leituras === 1) return `<div class="sec"><h2>${num} ${esc(s.titulo)}</h2><table><tr><th style="width:36%">V. NOMINAL</th><th>VVC</th><th>LEITURA 1</th></tr>${s.pontos.map(x => `<tr><td>${esc(x)}</td><td></td><td></td></tr>`).join('')}</table></div>`;
      return `<div class="sec"><h2>${num} ${esc(s.titulo)}</h2><table><tr><th style="width:24%">V. NOMINAL</th><th>VVC</th><th>LEITURA 1</th><th>LEITURA 2</th><th>LEITURA 3</th></tr>${s.pontos.map(x => `<tr><td>${esc(x)}</td><td></td><td></td><td></td><td></td></tr>`).join('')}</table></div>`;
    };
    const nota = classe2 ? 'Classe II: sem ensaios de aterramento de proteção (resistência ao terra, fuga pelo terra e condições de falha no terra).' : '';
    return `<section class="folha${p.tipo === 'se' ? ' se' : ''}"><div class="tt"><h1>UNIMED VITÓRIA — ${tituloTipo(p)}</h1><p>Procedimento: ${esc(nomeProc)}</p></div>
${cab}<div class="grid">${secs.map(tab).join('')}</div>
<div class="obs"><h2>OBSERVAÇÕES</h2><div>${esc(r.obs || '')}</div></div>
<div class="ass"><div><div class="l">Técnico Executor${o.tecnico ? ': ' + esc(o.tecnico) : ''}</div><div class="d">Data: ____/____/______ &nbsp; ____:____ às ____:____</div></div><div><div class="l">Responsável pelo Setor</div><div class="d">Data: ____/____/______</div></div></div>
<div class="nota"><span>${esc(nota)}</span><span></span></div></section>`;
  };

  window.procPara = function (equip) {
    const e = String(equip || '').toUpperCase();
    return (window.PROCEDIMENTOS || []).find(p => p.tipo === 'cal' && p.match.some(m => e.includes(m))) || null;
  };
})();
