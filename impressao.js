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

  // ---------- Etiquetas (modelo TECSAÚDE) ----------
  // Periodicidade em meses até a próxima. Segurança elétrica Classe II (geralmente 5 anos): campo fica em branco para preencher à mão.
  window.PERIODO = { cal: 12, prev: 12, se: 12, se2: null };
  const TIT = { cal: 'CALIBRAÇÃO', prev: 'PREVENTIVA', se: 'SEGURANÇA<br>ELÉTRICA' };
  const FUNDO = { cal: '#ffffff', prev: '#dde9f6', se: '#f7f1cf' };
  window.ETIQ_CSS = `
.etqs{width:190mm;margin:0 auto;display:grid;grid-template-columns:repeat(2,78mm);grid-auto-rows:37mm;gap:4mm 10mm;justify-content:center;page-break-after:always;break-after:page}
.etqs:last-child{page-break-after:auto;break-after:auto}
.etq{border:0.3mm dashed #999;border-radius:3mm;padding:2mm 2.6mm 1.4mm;display:flex;flex-direction:column;font-family:Arial,Helvetica,sans-serif;color:#0d2e4a;-webkit-print-color-adjust:exact;print-color-adjust:exact;overflow:hidden}
.etq .top{display:flex;justify-content:space-between;align-items:center;height:9.5mm}
.etq .lg img{height:6.2mm;display:block}.etq .lg small{display:block;font-size:6.4pt;color:#1f4f6b;margin-top:.3mm;padding-left:7.4mm}
.etq .ti{font:800 10.4pt/1 Arial Narrow,Arial,sans-serif;text-align:right;letter-spacing:0;white-space:nowrap}.etq .ti.se{font-size:9.4pt}
.etq .bx{border:0.45mm solid #0d2e4a;border-radius:.6mm;padding:.5mm 1.2mm;position:relative}
.etq .bx i{font-style:normal;font:700 5.6pt Arial,sans-serif;display:block}
.etq .bx b{display:block;font:700 11pt/1.05 Arial,sans-serif;text-align:center;color:#111}
.etq .cert{height:9.5mm;margin-top:1mm}.etq .cert b{font-size:12.5pt}
.etq .row{display:grid;grid-template-columns:1fr 1fr;gap:1.6mm;margin-top:1.2mm}.etq .row .bx{height:8.4mm}
.etq .fone{text-align:center;font:700 5.8pt Arial,sans-serif;margin-top:auto}
`;
  const mesAno = iso => iso ? iso.slice(5, 7) + '/' + iso.slice(0, 4) : '';
  window.proximaData = function (iso, tipo, classe) {
    if (!iso) return '';
    const m = tipo === 'se' && classe === 'II' ? PERIODO.se2 : (PERIODO[tipo] || 12);
    if (!m) return '';
    const [y, mo] = iso.split('-').map(Number); const d = new Date(y, mo - 1 + m, 1);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-01';
  };
  // e: {tipo:'cal'|'prev'|'se', os, exec(yyyy-mm-dd), classe}
  window.etiquetaHTML = function (e, logo) {
    const t = e.tipo || 'cal', prox = proximaData(e.exec, t, e.classe);
    return `<div class="etq" style="background:${FUNDO[t]}"><div class="top"><div class="lg"><img src="${logo || 'logo-etq.png'}" alt="TECSAÚDE"><small>Engenharia Hospitalar</small></div><div class="ti${t === 'se' ? ' se' : ''}">${TIT[t]}</div></div>
<div class="bx cert"><i>Certificado</i><b>${e.os ? 'UV1-' + esc(e.os) : ''}</b></div>
<div class="row"><div class="bx"><i>Execução (MM/AAAA)</i><b>${esc(mesAno(e.exec))}</b></div><div class="bx"><i>Próxima (MM/AAAA)</i><b>${esc(mesAno(prox))}</b></div></div>
<div class="fone">Fone (81) 3127.9150</div></div>`;
  };
  window.etiquetasHTML = function (lista, logo) {
    let h = ''; for (let i = 0; i < lista.length; i += 14) h += `<div class="etqs">${lista.slice(i, i + 14).map(e => etiquetaHTML(e, logo)).join('')}</div>`; return h;
  };

  // ---------- Termo de ocorrência (equipamento não localizado / não liberado) ----------
  window.TERMO_CSS = `
.termo{width:190mm;min-height:270mm;margin:0 auto;font:9.5pt/1.35 Arial,Helvetica,sans-serif;color:#111;background:#fff;page-break-after:always;break-after:page;display:flex;flex-direction:column}
.termo:last-child{page-break-after:auto;break-after:auto}
.termo .hd{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #1f3a5a;padding-bottom:2mm;margin-bottom:3mm}
.termo .hd img{height:9mm}.termo .hd div{text-align:right;font-size:8.5pt;color:#333}
.termo h1{font:700 13pt Arial,sans-serif;text-align:center;margin:1mm 0 .5mm}.termo .sub{text-align:center;font-size:9pt;margin-bottom:3mm}
.termo table{border-collapse:collapse;width:100%}
.termo .cab td{border:1px solid #9aa3ab;padding:1.5mm 2mm;font-size:8.8pt}
.termo .it{margin-top:3mm}.termo .it th{background:#1f3a5a;color:#fff;font:700 7.4pt Arial,sans-serif;padding:1.4mm 1.2mm;border:1px solid #1f3a5a;text-align:left}
.termo .it td{border:1px solid #b9c2ca;padding:1.3mm 1.2mm;font-size:8pt;vertical-align:top}
.termo .it td.c{white-space:nowrap}
.termo .dec{margin-top:4mm;text-align:justify;font-size:9.2pt}
.termo .ass{display:grid;grid-template-columns:1fr 1fr;gap:14mm;margin-top:16mm;font-size:8.8pt}
.termo .ass .l{border-top:1px solid #333;padding-top:1.2mm;text-align:center}
.termo .ass p{margin:2.4mm 0 0}
.termo .rod{margin-top:auto;padding-top:4mm;font-size:7.4pt;color:#555;display:flex;justify-content:space-between}
`;
  const brD = s => s ? s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4) : '';
  const hm = s => s && s.length > 11 ? s.slice(11, 16) : '';
  // t: {numero, setor, data(yyyy-mm-dd), tecnico, itens:[{os,tipo,tag,equip,modelo,serie,pat,motivo,tentativas:[{em,contato,obs,quem}]}]}
  window.termoHTML = function (t, logo) {
    const linhas = t.itens.map((x, i) => `<tr><td class="c">${i + 1}</td><td class="c">${esc(x.os)}<br><small>${esc(x.tipo || '')}</small></td><td class="c"><b>${esc(x.tag || '—')}</b></td><td>${esc(x.equip || '')}${x.modelo ? '<br><small>' + esc(x.modelo) + '</small>' : ''}</td><td class="c">${esc(x.serie || '—')}${x.pat ? '<br><small>Pat. ' + esc(x.pat) + '</small>' : ''}</td><td>${esc(x.motivo || '')}</td><td>${(x.tentativas || []).map(a => `${esc(brD(a.em))} ${esc(hm(a.em))}${a.contato ? ' — informado por ' + esc(a.contato) : ''}${a.obs ? ' (' + esc(a.obs) + ')' : ''}`).join('<br>')}</td></tr>`).join('');
    return `<section class="termo"><div class="hd"><img src="${logo || 'logo.png'}" alt="TECSAÚDE"><div><b>Termo nº ${esc(t.numero)}</b><br>Emitido em ${esc(brD(t.data))}</div></div>
<h1>TERMO DE OCORRÊNCIA — MANUTENÇÃO PLANEJADA NÃO REALIZADA</h1>
<div class="sub">UNIMED VITÓRIA · Engenharia Clínica (TECSAÚDE)</div>
<table class="cab"><tr><td style="width:55%"><b>Setor:</b> ${esc(t.setor)}</td><td><b>Técnico responsável:</b> ${esc(t.tecnico || '')}</td></tr></table>
<table class="it"><tr><th style="width:5%">#</th><th style="width:12%">OS / Tipo</th><th style="width:10%">TAG</th><th>Equipamento / Modelo</th><th style="width:13%">Nº série / Patrimônio</th><th style="width:15%">Motivo</th><th style="width:24%">Tentativas registradas</th></tr>${linhas}</table>
<div class="dec">Declaro estar ciente de que a equipe de Engenharia Clínica compareceu ao setor acima nas datas registradas para executar a manutenção planejada (calibração, preventiva e/ou segurança elétrica) dos equipamentos listados, e que ela <b>não pôde ser realizada</b> pelos motivos indicados. Os equipamentos permanecem com a manutenção pendente. O setor se compromete a disponibilizá-los ou a informar sua localização à Engenharia Clínica assim que possível, para a regularização.</div>
${(() => {
  const A = t.ass || {}, st = A.setor, tc = A.tec;
  const blk = (a, titulo, vazio) => a && a.img ? `<div><img src="${a.img}" style="height:20mm;max-width:100%;display:block;margin:0 auto -1mm"><div class="l">${titulo}</div><p><b>${esc(a.nome || '')}</b>${a.cargo ? ' — ' + esc(a.cargo) : ''}</p><p>Assinado digitalmente em ${esc(brD(a.em))} ${esc(hm(a.em))}</p></div>` : vazio;
  return `<div class="ass">${blk(st, 'Responsável pelo setor', `<div><div class="l">Responsável pelo setor (assinatura)</div><p>Nome: ________________________________</p><p>Cargo / matrícula: _______________________</p><p>Data: ____/____/______ &nbsp; Hora: ____:____</p></div>`)}
${blk(tc, 'Técnico da Engenharia Clínica', `<div><div class="l">Técnico da Engenharia Clínica (assinatura)</div><p>Nome: ${t.tecnico ? esc(t.tecnico) : '________________________________'}</p><p>&nbsp;</p><p>Data: ____/____/______ &nbsp; Hora: ____:____</p></div>`)}</div>`;
})()}
<div class="rod"><span>${t.ass && t.ass.setor && t.ass.setor.img ? "Documento assinado eletronicamente no sistema de controle interno da Engenharia Clínica" : "Via 1: Engenharia Clínica · Via 2: Setor"}</span><span>${t.itens.length} equipamento${t.itens.length > 1 ? 's' : ''}</span></div></section>`;
  };

  // ---------- Planilha de recolhimento (3 tentativas no mês) ----------
  window.PLAN_CSS = `.pl td.st .mt{font-size:5.3pt;line-height:1.15;margin-top:.4mm;color:#333}.pl td.sg.rec{font-size:5.6pt;line-height:1.2}.pl td.sg.rec img{max-height:6mm}.pl td.sg.rec .rc{display:block;color:#b42318;font-size:6pt}
.pl{width:277mm;height:190mm;margin:0 auto;font:8pt/1.2 Arial,Helvetica,sans-serif;color:#111;background:#fff;display:flex;flex-direction:column;page-break-after:always;break-after:page;overflow:hidden}
.pl:last-child{page-break-after:auto;break-after:auto}
.pl .hd{display:grid;grid-template-columns:52mm 1fr 52mm;border:1px solid #333;align-items:stretch}
.pl .hd>div{padding:1.5mm 2mm;border-right:1px solid #333;display:flex;align-items:center}.pl .hd>div:last-child{border-right:0}
.pl .hd>div.lgd{display:block;font-size:7.5pt;line-height:1.55}.pl .hd img{height:10mm}.pl .hd .tt{justify-content:center;text-align:center;font:700 10pt Arial,sans-serif}
.pl .hd .lg{flex-direction:column;align-items:flex-start;justify-content:center;font-size:7.5pt;gap:.5mm}
.pl .meta{display:grid;grid-template-columns:52mm 1fr 52mm;border:1px solid #333;border-top:0}
.pl .meta>div{padding:1mm 2mm;border-right:1px solid #333}.pl .meta>div:last-child{border-right:0}.pl .meta small{display:block;font-size:6.5pt;color:#444}.pl .meta b{font-size:9.5pt}
.pl small.cont{font-size:6pt;font-weight:700;color:#5b2d91}.pl .ins{font-size:7.5pt;margin:1.5mm 0}
.pl table{border-collapse:collapse;width:100%;table-layout:fixed}
.pl th{border:1px solid #333;background:#e9edf1;font:700 6.8pt Arial,sans-serif;padding:1mm;text-align:center}
.pl td{border:1px solid #333;padding:.8mm 1mm;vertical-align:middle;font-size:7.3pt;height:16.5mm;overflow:hidden}
.pl td.tag{font-weight:700;text-align:center}.pl td.c{text-align:center}
.pl .st{font-size:6.8pt}.pl .st .dt{margin-bottom:.8mm}.pl .st .bx{display:inline-flex;gap:.8mm}
.pl .st .bx span{display:inline-block;border:1px solid #333;width:5.6mm;text-align:center;font:700 6pt Arial,sans-serif;line-height:3.6mm}
.pl .st .bx span.x{background:#111;color:#fff}
.pl .sg{text-align:center;font-size:6pt;line-height:1.15}.pl .sg img{height:8.5mm;max-width:100%;display:block;margin:0 auto}
.pl .rod{margin-top:auto;padding-top:1.5mm;display:flex;justify-content:space-between;font-size:6.6pt;color:#333;border-top:1px solid #999}
.pl.aud td{height:auto;font-size:6.8pt;padding:.9mm 1mm}.pl.aud h2{font:700 10pt Arial,sans-serif;margin:2mm 0 1mm}.pl.aud p{font-size:7.2pt;margin:.8mm 0}
.pl .bad{color:#c00;font-weight:700}
`;
  const mesLabel = m => { const n = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez']; return m ? n[+m.slice(5, 7) - 1] + '/' + m.slice(2, 4) : ''; };
  window.mesLabel = mesLabel;
  const dCurta = s => s ? s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(2, 4) : '';
  const cabPlan = (o, logo) => `<div class="hd"><div class="lg"><img src="${logo || 'logo.png'}" alt="TECSAÚDE"><span>Engenharia Clínica</span></div><div class="tt">PLANILHA DE RECOLHIMENTO DE EQUIPAMENTOS PARA<br>REALIZAÇÃO DE MANUTENÇÃO PREVENTIVA/CALIBRAÇÃO</div><div class="lgd"><b>NL:</b>&nbsp;NÃO LOCALIZADO<br><b>ND:</b>&nbsp;NÃO DISPONÍVEL<br><b>OK:</b>&nbsp;DISPONIBILIZADO</div></div>
<div class="meta"><div><small>Unidade</small><b>UNIMED VITÓRIA</b></div><div><small>Setor</small><b>${esc(o.setor)}</b></div><div><small>Mês/Ano</small><b>${esc(mesLabel(o.mes))}</b></div></div>`;
  const rodPlan = (o, p, t) => `<div class="rod"><span>Documento ${esc(o.docId)} · Código de verificação <b>${esc(o.codigo)}</b></span><span>Gerado em ${esc(o.geradoEm)} por ${esc(o.geradoPor || '')}</span><span>Página ${p} de ${t}</span></div>`;
  // o: {setor, mes, docId, codigo, geradoEm, geradoPor, linhas:[{tag,pat,serie,desc,os,tent:[{n,st,em,nome,reg,tec,img}]}]}
  window.planilhaPaginas = function (o, logo, pIni, pTot) {
    const POR = 7, pags = [];
    // equipamentos com mais de 3 tentativas ganham linhas de continuação (4–6, 7–9…), sem perder nenhum registro
    const LS = o.linhas.flatMap(l => { const mx = Math.max(3, ...(l.tent || []).map(a => a.n)); const out = []; for (let b = 0; b < mx; b += 3) out.push({ ...l, b }); return out; });
    for (let i = 0; i < Math.max(1, LS.length); i += POR) {
      const ls = LS.slice(i, i + POR);
      const cel = a => {
        if (!a) return `<td class="st"><div class="dt">Data: ___/___/___</div><div class="bx"><span>NL</span><span>ND</span><span>OK</span></div></td><td></td>`;
        return `<td class="st">${a.n > 3 ? `<div class="dt"><b>Tentativa ${a.n}</b></div>` : ''}<div class="dt">Data: <b>${esc(dCurta(a.em))}</b> ${esc(a.em.slice(11, 16))}</div><div class="bx">${['NL', 'ND', 'OK'].map(k => `<span class="${a.st === k ? 'x' : ''}">${k}</span>`).join('')}</div>${a.st === 'ND' && a.mot ? `<div class="mt">${esc(a.mot === 'Outro motivo' ? (a.det || '') : a.mot)}</div>` : a.st === 'NL' && a.locais && a.locais.length ? `<div class="mt">Procurado: ${esc(a.locais.join(', '))}</div>` : ''}</td>${a.recusa ? `<td class="sg rec"><b class="rc">SETOR SE RECUSOU A ASSINAR</b>${esc(a.nome || '')}${a.cargo ? ' · ' + esc(a.cargo) : ''}${a.img ? `<img src="${a.img}">` : ''}Declarado por: <b>${esc(a.tec || '')}</b>${a.test ? `${a.imgT ? `<img src="${a.imgT}">` : ''}Testemunha: <b>${esc(a.test)}</b>` : '<br><i>sem testemunha</i>'}</td>` : `<td class="sg">${a.img ? `<img src="${a.img}">` : '<i>sem assinatura</i>'}<b>${esc(a.nome || '')}</b>${a.cargo ? '<br>' + esc(a.cargo) : ''}${a.reg ? '<br>' + esc(a.reg) : ''}${a.tec ? '<br>Téc.: ' + esc(a.tec) : ''}</td>`}`;
      };
      const rows = ls.map(l => { const t = [l.b + 1, l.b + 2, l.b + 3].map(n => (l.tent || []).find(a => a.n === n)); return `<tr><td class="tag">${esc(l.tag || '—')}<br><small style="font-weight:400">OS ${esc(l.os)}</small>${l.b ? `<br><small class="cont">continuação · tentativas ${l.b + 1}–${l.b + 3}</small>` : ''}</td><td class="c">${esc(l.pat || '')}</td><td class="c">${esc(l.serie || '')}</td><td>${esc(l.desc || '')}</td>${cel(t[0])}${cel(t[1])}${cel(t[2])}</tr>`; }).join('');
      pags.push(`<section class="pl">${cabPlan(o, logo)}<div class="ins">Durante a utilização da planilha, caso o equipamento seja disponibilizado, o técnico/executor deve preencher "OK" no campo STATUS e assinar no campo ASSINATURA. Em NL/ND, assina o responsável do setor.</div>
<table><colgroup><col style="width:18mm"><col style="width:16mm"><col style="width:23mm"><col style="width:37mm"><col style="width:22mm"><col><col style="width:22mm"><col><col style="width:22mm"><col></colgroup>
<tr><th>IDEC</th><th>Patrimônio</th><th>Nº de série</th><th>Descrição do equipamento</th><th>STATUS 1</th><th>ASSINATURA</th><th>STATUS 2</th><th>ASSINATURA</th><th>STATUS 3</th><th>ASSINATURA</th></tr>${rows}</table>
${rodPlan(o, (pIni || 1) + pags.length, pTot || '?')}</section>`);
    }
    return pags;
  };
  // registro de auditoria: a = [{tag,os,n,st,em,nome,reg,tec,hash,ok,ua}]
  window.auditoriaPaginas = function (o, regs, logo, pIni, pTot) {
    const POR = 20, pags = [];
    for (let i = 0; i < Math.max(1, regs.length); i += POR) {
      const ls = regs.slice(i, i + POR);
      pags.push(`<section class="pl aud">${cabPlan(o, logo)}<h2>REGISTRO DE AUDITORIA DAS ASSINATURAS</h2>
${i === 0 ? `<p>Cada assinatura foi colhida na tela do dispositivo no momento da tentativa e gravada com data/hora, nome e registro do assinante, técnico responsável e uma impressão digital criptográfica (SHA-256) dos dados + imagem da assinatura. Na geração deste documento as impressões foram recalculadas: <b>${regs.every(r => r.ok) ? 'todas conferem (nenhuma alteração após a assinatura)' : '<span class="bad">há registros que NÃO conferem — ver coluna Integridade</span>'}</b>. O código de verificação abaixo identifica esta versão do documento no sistema.</p>` : ''}
<table><colgroup><col style="width:17mm"><col style="width:19mm"><col style="width:9mm"><col style="width:9mm"><col style="width:24mm"><col><col style="width:30mm"><col style="width:30mm"><col style="width:36mm"><col style="width:17mm"></colgroup>
<tr><th>IDEC</th><th>OS</th><th>Tent.</th><th>Status</th><th>Data / hora</th><th>Assinante (nome · cargo · registro) / nível de prova</th><th>Técnico</th><th>Dispositivo</th><th>Impressão SHA-256</th><th>Integridade</th></tr>
${ls.map(r => `<tr><td>${esc(r.tag || '')}</td><td>${esc(r.os)}</td><td class="c">${r.n <= 3 ? r.n + '/3' : r.n + 'ª'}</td><td class="c">${esc(r.st)}</td><td>${esc(dCurta(r.em))} ${esc(r.em.slice(11, 16))}</td><td>${r.recusa ? '<b>RECUSA</b> — ' : ''}${esc(r.nome || '')}${r.cargo ? ' · ' + esc(r.cargo) : ''}${r.reg ? ' · ' + esc(r.reg) : ''}${r.test ? ' · testemunha ' + esc(r.test) : ''}<br><span style="font-size:6pt;color:#555">${esc(r.prova || '')}${r.st === 'ND' && r.mot ? ' · motivo: ' + esc(r.mot === 'Outro motivo' ? (r.det || '') : r.mot) : ''}${r.st === 'NL' && r.locais && r.locais.length ? ' · procurado: ' + esc(r.locais.join(', ')) : ''}</span></td><td>${esc(r.tec || '')}</td><td style="font-size:6pt">${esc(r.ua || '—')}</td><td style="font:6pt monospace;word-break:break-all">${esc((r.hash || 'sem registro').slice(0, 32))}</td><td class="c ${r.ok ? '' : 'bad'}">${r.ok ? 'Confere' : (r.hash ? 'NÃO CONFERE' : 'Sem assinatura')}</td></tr>`).join('')}</table>
${rodPlan(o, (pIni || 1) + pags.length, pTot || '?')}</section>`);
    }
    return pags;
  };
  // capa / resumo para a Qualidade
  window.resumoPagina = function (o, setores, logo, pTot) {
    const tot = k => setores.reduce((s, x) => s + x[k], 0);
    const tres = setores.flatMap(x => x.tres.map(t => ({ ...t, setor: x.setor }))), apos = setores.flatMap(x => (x.apos || []).map(t => ({ ...t, setor: x.setor })));
    return `<section class="pl aud">${cabPlan({ ...o, setor: 'TODOS OS SETORES' }, logo)}<h2>RELATÓRIO MENSAL — EQUIPAMENTOS NÃO DISPONIBILIZADOS PARA MANUTENÇÃO PLANEJADA</h2>
<p>Mês de referência: <b>${esc(mesLabel(o.mes))}</b>. Equipamentos com tentativas registradas: <b>${tot('eq')}</b> · com 3 ou mais tentativas sem disponibilização (NL/ND): <b>${tot('nTres')}</b> · disponibilizados após tentativa (OK): <b>${tot('ok')}</b>${apos.length ? ` (dos quais <b>${apos.length}</b> localizados só depois do respaldo de 3 tentativas)` : ''}. As planilhas de cada setor e o registro de auditoria seguem nas próximas páginas.</p>
<table><tr><th style="text-align:left">Setor</th><th>Equipamentos</th><th>1 tentativa</th><th>2 tentativas</th><th>3+ tentativas NL/ND</th><th>Disponibilizados (OK)</th></tr>${setores.map(x => `<tr><td style="height:auto">${esc(x.setor)}</td><td class="c" style="height:auto">${x.eq}</td><td class="c" style="height:auto">${x.t1}</td><td class="c" style="height:auto">${x.t2}</td><td class="c" style="height:auto"><b>${x.tres.length}</b></td><td class="c" style="height:auto">${x.ok}</td></tr>`).join('')}</table>
${tres.length ? `<h2>Equipamentos com 3 ou mais tentativas sem disponibilização</h2><table><tr><th>IDEC</th><th>OS</th><th style="text-align:left">Equipamento</th><th style="text-align:left">Setor</th><th>Tentativas (data · status)</th></tr>${tres.slice(0, 14).map(t => `<tr><td style="height:auto" class="c">${esc(t.tag || '')}</td><td style="height:auto" class="c">${esc(t.os)}</td><td style="height:auto">${esc(t.desc)}</td><td style="height:auto">${esc(t.setor)}</td><td style="height:auto">${t.tent.map(a => esc(dCurta(a.em)) + ' ' + a.st).join(' · ')}</td></tr>`).join('')}</table>${tres.length > 14 ? `<p>+ ${tres.length - 14} equipamentos — ver planilhas por setor.</p>` : ''}` : ''}
${apos.length ? `<h2>Localizados / disponibilizados após o respaldo (3+ tentativas)</h2><table><tr><th>IDEC</th><th>OS</th><th style="text-align:left">Equipamento</th><th style="text-align:left">Setor</th><th>Tentativas (data · status)</th></tr>${apos.slice(0, 8).map(t => `<tr><td style="height:auto" class="c">${esc(t.tag || '')}</td><td style="height:auto" class="c">${esc(t.os)}</td><td style="height:auto">${esc(t.desc)}</td><td style="height:auto">${esc(t.setor)}</td><td style="height:auto">${t.tent.map(a => esc(dCurta(a.em)) + ' ' + a.st).join(' · ')}</td></tr>`).join('')}</table>${apos.length > 8 ? `<p>+ ${apos.length - 8} equipamentos — ver planilhas por setor.</p>` : ''}` : ''}
${rodPlan(o, 1, pTot)}</section>`;
  };

  // ---------- fechamento mensal (levantamento + plano de ação) ----------
  window.FECH_CSS = `.pl.fe td{height:auto;padding:.9mm 1.2mm;font-size:7pt;vertical-align:top}.pl.fe h2{font:700 9.5pt Arial,sans-serif;margin:2.2mm 0 1mm}.pl.fe p{font-size:7.3pt;margin:.8mm 0}
.pl.fe .kp{display:grid;grid-template-columns:repeat(6,1fr);gap:1.5mm;margin:1.5mm 0}.pl.fe .kp div{border:1px solid #333;padding:1mm 1.5mm}.pl.fe .kp small{display:block;font-size:6.3pt;color:#444}.pl.fe .kp b{font-size:12pt}
.pl.fe .ass{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8mm;margin-top:6mm;font-size:7pt;text-align:center}.pl.fe .ass div{border-top:1px solid #333;padding-top:1mm}`;
  const cabFech = (o, logo) => `<div class="hd"><div class="lg"><img src="${logo || 'logo.png'}" alt="TECSAÚDE"><span>Engenharia Clínica</span></div><div class="tt">FECHAMENTO MENSAL — LEVANTAMENTO DE PENDÊNCIAS<br>E PLANO DE AÇÃO PARA O PRÓXIMO MÊS</div><div class="lgd"><b>Referência:</b>&nbsp;${esc(mesLabel(o.mes))}<br><b>Plano para:</b>&nbsp;${esc(mesLabel(o.prox))}<br><b>Escopo:</b>&nbsp;${esc(o.man)}</div></div>
<div class="meta"><div><small>Unidade</small><b>UNIMED VITÓRIA</b></div><div><small>Situação do levantamento</small><b style="font-size:8pt">${esc(o.fechado)}</b></div><div><small>Pendências</small><b>${o.tot.n}</b></div></div>`;
  const rodFech = (o, p) => `<div class="rod"><span>Fechamento ${esc(mesLabel(o.mes))} · TECSAÚDE Engenharia Clínica</span><span>Gerado em ${esc(o.geradoEm)} por ${esc(o.geradoPor || '')}</span><span>Página ${p} de ?</span></div>`;
  const dBr = s => s ? s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4) : '';
  window.fechamentoPaginas = function (o, logo) {
    const pags = [], linha = x => `<tr><td><b>${esc(x.nome)}</b></td><td class="c">${x.n}</td><td>${esc(x.acao || '')}</td><td>${esc(x.resp || '')}</td><td class="c">${esc(dBr(x.prazo))}</td><td class="c">${esc(x.st || '')}</td></tr>`;
    const thp = '<colgroup><col style="width:46mm"><col style="width:15mm"><col><col style="width:32mm"><col style="width:19mm"><col style="width:22mm"></colgroup><tr><th>MOTIVO / SETOR</th><th>QTD.</th><th>AÇÃO</th><th>RESPONSÁVEL</th><th>PRAZO</th><th>STATUS</th></tr>';
    const t = o.tot;
    pags.push(`<section class="pl fe">${cabFech(o, logo)}
<div class="kp"><div><small>Pendentes</small><b>${t.n}</b></div><div><small>Não localizados (NL)</small><b>${t.nl}</b></div><div><small>Não disponibilizados (ND)</small><b>${t.nd}</b></div><div><small>3+ tentativas sem sucesso</small><b>${t.tres}</b></div><div><small>Sem nenhuma tentativa</small><b>${t.sem}</b></div><div><small>Setores com pendência</small><b>${t.setores}</b></div></div>
<h2>PLANO DE AÇÃO POR MOTIVO DA PENDÊNCIA</h2><table>${thp}${o.mot.map(linha).join('') || '<tr><td colspan="6" class="c">Nenhuma pendência.</td></tr>'}</table>
${o.set.length ? `<h2>SETORES PRIORITÁRIOS</h2><table>${thp}${o.set.slice(0, 6).map(x => linha({ ...x, nome: x.nome + (x.nl || x.nd ? ` (${[x.nl ? x.nl + ' NL' : '', x.nd ? x.nd + ' ND' : ''].filter(Boolean).join(' · ')})` : '') })).join('')}</table>` : ''}
${o.meta || o.obs ? `<h2>META E AÇÕES GERAIS</h2>${o.meta ? `<p><b>Meta para ${esc(mesLabel(o.prox))}:</b> ${esc(o.meta)}</p>` : ''}${o.obs ? `<p>${esc(o.obs).replace(/\n/g, '<br>')}</p>` : ''}` : ''}
<div class="ass"><div>Elaborado por (Engenharia Clínica)</div><div>Responsável técnico</div><div>Ciente — Qualidade</div></div>
${rodFech(o, 1)}</section>`);
    const POR = 14, I = o.itens.slice().sort((a, b) => a.setor.localeCompare(b.setor, 'pt') || a.tag.localeCompare(b.tag));
    for (let i = 0; i < I.length; i += POR) {
      pags.push(`<section class="pl fe">${cabFech(o, logo)}<h2>LEVANTAMENTO DAS PENDÊNCIAS${I.length > POR ? ` (${i + 1}–${Math.min(i + POR, I.length)} de ${I.length})` : ''}</h2>
<table><colgroup><col style="width:30mm"><col style="width:17mm"><col style="width:17mm"><col style="width:44mm"><col style="width:17mm"><col style="width:20mm"><col style="width:27mm"><col style="width:34mm"><col></colgroup>
<tr><th>SETOR</th><th>IDEC</th><th>OS</th><th>EQUIPAMENTO</th><th>TIPO</th><th>ETAPA</th><th>MOTIVO</th><th>TENTATIVAS NO MÊS</th><th>AÇÃO PLANEJADA</th></tr>
${I.slice(i, i + POR).map(x => `<tr><td>${esc(x.setor)}</td><td class="c"><b>${esc(x.tag)}</b></td><td class="c">${esc(x.os)}</td><td>${esc(x.equip)}${x.serie ? `<br><span style="color:#555">série ${esc(x.serie)}</span>` : ''}</td><td class="c">${esc(x.tipoNome)}</td><td class="c">${esc(x.etapaNome)}</td><td>${esc(x.motNome)}</td><td style="font-size:6.4pt">${esc(x.tent || 'Nenhuma')}</td><td style="font-size:6.4pt">${esc(x.acao || '')}</td></tr>`).join('')}</table>
${rodFech(o, pags.length + 1)}</section>`);
    }
    return pags;
  };

  // ---------- levantamento de pendentes disponíveis (para imprimir e levar a campo) ----------
  window.dispoPaginas = function (o, logo) {
    const POR = o.por || 13, pags = [], I = o.itens, tot = Math.max(1, Math.ceil(I.length / POR));
    const cab = `<div class="hd"><div class="lg"><img src="${logo || 'logo.png'}" alt="TECSAÚDE"><span>Engenharia Clínica</span></div><div class="tt">${o.titulo || 'EQUIPAMENTOS PENDENTES DISPONÍVEIS<br>PARA EXECUÇÃO'}</div><div class="lgd"><b>Gerado em:</b>&nbsp;${esc(o.geradoEm)}<br><b>Por:</b>&nbsp;${esc(o.geradoPor || '')}<br><b>Total:</b>&nbsp;${I.length} equipamentos</div></div>
<div class="meta"><div><small>Unidade</small><b>UNIMED VITÓRIA</b></div><div><small>Filtros</small><b style="font-size:7.5pt">${esc(o.filtros)}</b></div><div><small>${esc(o.lblExcl || 'Não entram')}</small><b style="font-size:7pt">${esc(o.excluidos)}</b></div></div>`;
    for (let i = 0; i < Math.max(1, I.length); i += POR) {
      const ls = I.slice(i, i + POR);
      pags.push(`<section class="pl fe dp">${cab}
<table><colgroup><col style="width:7mm"><col style="width:32mm"><col style="width:17mm"><col style="width:17mm"><col style="width:12mm"><col style="width:44mm"><col style="width:24mm"><col style="width:15mm"><col style="width:48mm"><col style="width:16mm"><col style="width:22mm"><col></colgroup>
<tr><th>✓</th><th>SETOR</th><th>IDEC</th><th>OS</th><th>TIPO</th><th>EQUIPAMENTO / MODELO</th><th>Nº SÉRIE</th><th>PATRIM.</th><th>OBSERVAÇÃO DO SISTEMA</th><th>DATA EXEC.</th><th>TÉCNICO</th><th>ANOTAÇÕES</th></tr>
${ls.map(x => `<tr><td class="c"><span class="cb"></span></td><td>${esc(x.setor)}</td><td class="c"><b>${esc(x.tag)}</b></td><td class="c">${esc(x.os)}</td><td class="c">${esc(x.tipo)}</td><td><b>${esc(x.equip)}</b>${x.modelo ? `<br><span style="color:#555">${esc(x.modelo)}</span>` : ''}</td><td class="c">${esc(x.serie)}</td><td class="c">${esc(x.pat)}</td><td style="font-size:6.2pt">${esc(x.info)}</td><td></td><td></td><td></td></tr>`).join('') || '<tr><td colspan="12" class="c">Nenhum equipamento pendente disponível com esses filtros.</td></tr>'}</table>
<div class="rod"><span>${esc(o.rodape || 'Levantamento de pendentes disponíveis')} · TECSAÚDE Engenharia Clínica</span><span>Marque ✓ ao executar e lance no sistema</span><span>Página ${pags.length + 1} de ${tot}</span></div></section>`);
    }
    return pags;
  };
  window.DISPO_CSS = `.pl.dp td{height:10.2mm;vertical-align:middle}.pl.dp .cb{display:inline-block;width:3.6mm;height:3.6mm;border:1px solid #333}`;

  window.procPara = function (equip) {
    const e = String(equip || '').toUpperCase();
    return (window.PROCEDIMENTOS || []).find(p => p.tipo === 'cal' && p.match.some(m => e.includes(m))) || null;
  };
})();
