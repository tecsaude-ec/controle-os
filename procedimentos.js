// Biblioteca de procedimentos de calibração e segurança elétrica — TECSAÚDE / Engenharia Clínica Unimed Vitória
// Cada seção: titulo, leituras (1 ou 3), pontos (valores nominais).
// "match": palavras do nome do equipamento no Neovero que indicam este procedimento.
window.PROCEDIMENTOS = [
  {
    id: 'PTCA1625', tipo: 'cal', codigo: 'PTCA1625', nome: 'MONITOR MULTIPARAMÉTRICO', versao: 'v7.2',
    equipamento: 'MONITOR MULTIPARAMÉTRICO', instrumento: 'Simulador',
    match: ['MONITOR MULTIPARAM'],
    secoes: [
      { titulo: 'CALIBRAÇÃO DA FREQUÊNCIA CARDÍACA (SMPS)', leituras: 3, pontos: ['60 BPM', '120 BPM', '240 BPM'] },
      { titulo: 'CALIBRAÇÃO DA FREQ. RESPIRATÓRIA (PROSIM 2-4-8, SMP100, BIOSIM, PS420)', leituras: 3, pontos: ['20 RESPPM', '30 RESPPM', '60 RESPPM'] },
      { titulo: 'CALIBRAÇÃO DA SATURAÇÃO DE OXIGÊNIO (INDX)', leituras: 3, pontos: ['80 SpO2 (%)', '90 SpO2 (%)', '100 SpO2 (%)'] },
      { titulo: 'OXIMETRIA - FREQUÊNCIA DE PULSO (INDX)', leituras: 3, pontos: ['60 BPM', '120 BPM', '240 BPM'] },
      { titulo: 'CALIBRAÇÃO DA TEMPERATURA (CANAL 1) (MINISIM)', leituras: 3, pontos: ['25 °C', '37 °C'] },
      { titulo: 'PNI - SISTÓLICA (SPNI)', leituras: 3, pontos: ['60 mmHg', '120 mmHg', '150 mmHg', '200 mmHg'] },
      { titulo: 'PNI - DIASTÓLICA (SPNI)', leituras: 3, pontos: ['30 mmHg', '80 mmHg', '100 mmHg', '150 mmHg'] },
      { titulo: 'CAPNOGRAFIA - CO2 CALIBRADO A 5%', leituras: 3, pontos: ['5 % CO2'] }
    ]
  },
  {
    id: 'PTCA1855', tipo: 'cal', codigo: 'PTCA1855', nome: 'MMP - B125 (GE) (MINISIM + INDEX + SPNI + MAND)', versao: 'v1.3',
    equipamento: 'MÓDULO MULTIPARAMÉTRICO', instrumento: 'Simulador',
    match: ['MÓDULO MULTIPARAM', 'MODULO MULTIPARAM'],
    secoes: [
      { titulo: 'CALIBRAÇÃO DA SATURAÇÃO DE OXIGÊNIO (INDX)', leituras: 3, pontos: ['80 SpO2 (%)', '90 SpO2 (%)', '100 SpO2 (%)'] },
      { titulo: 'CALIBRAÇÃO DA FREQUÊNCIA DE PULSO PELA OXIMETRIA (INDX)', leituras: 3, pontos: ['60 BPM', '80 BPM', '120 BPM', '180 BPM'] },
      { titulo: 'CALIBRAÇÃO DA FREQUÊNCIA CARDÍACA (SMPS)', leituras: 3, pontos: ['30 BPM', '60 BPM', '80 BPM', '120 BPM', '240 BPM'] },
      { titulo: 'TEMPERATURA - CALIBRAÇÃO DA LEITURA (CANAL 1) (MINISIM)', leituras: 3, pontos: ['25 °C', '37 °C'] },
      { titulo: 'PNI - SISTÓLICA (SPNI)', leituras: 3, pontos: ['60 mmHg', '120 mmHg', '150 mmHg', '200 mmHg'] },
      { titulo: 'PNI - DIASTÓLICA (SPNI)', leituras: 3, pontos: ['30 mmHg', '80 mmHg', '100 mmHg', '150 mmHg'] }
    ]
  },
  {
    id: 'PTCA586', tipo: 'cal', codigo: 'PTCA586', nome: 'CARDIOVERSOR HEARTSTART XL (PHILIPS)', versao: 'v1.10',
    equipamento: 'CARDIOVERSOR / DESFIBRILADOR', instrumento: 'Analisador',
    match: ['CARDIOVERSOR', 'DESFIBRILADOR'],
    secoes: [
      { titulo: 'ECG - CALIBRAÇÃO DA LEITURA DE FREQUÊNCIA CARDÍACA', leituras: 3, pontos: ['60 BPM', '120 BPM', '240 BPM'] },
      { titulo: 'CALIBRAÇÃO DOS NÍVEIS DE ENERGIA COM PÁS EXTERNAS', leituras: 3, pontos: ['20 J', '50 J', '100 J', '150 J', '200 J'] },
      { titulo: 'CALIBRAÇÃO DOS NÍVEIS DE ENERGIA COM PÁS INTERNAS', leituras: 3, pontos: ['10 J', '30 J', '50 J'] },
      { titulo: 'TEMPO DE SINCRONISMO A 200 J — PÁS EXTERNAS', leituras: 1, pontos: ['ms', 'ms', 'ms'] },
      { titulo: 'TEMPO DE SINCRONISMO A 50 J — PÁS EXTERNAS', leituras: 1, pontos: ['ms', 'ms', 'ms'] },
      { titulo: 'MARCAPASSO - AMPLITUDE DE CORRENTE (QED)', leituras: 3, pontos: ['50 mA', '100 mA', '150 mA'] }
    ]
  },
  {
    id: 'PTSE001', tipo: 'se', codigo: 'PTSE001', nome: 'SEGURANÇA ELÉTRICA GERAL', versao: 'v2.2',
    equipamento: '', instrumento: 'Analisador', match: [],
    // terra: true = só se aplica a equipamentos Classe I (com aterramento de proteção)
    secoes: [
      { titulo: 'RESISTÊNCIA DA CARCAÇA AO TERRA', se: true, unidade: 'mΩ', terra: true, pontos: ['Resistência'] },
      { titulo: 'CORRENTE DE FUGA PELO TERRA GERAL', se: true, unidade: 'µA', terra: true, pontos: ['Normal', 'Normal – falha no neutro', 'Reverso', 'Reverso – falha no neutro'] },
      { titulo: 'CORRENTE DE FUGA PELO GABINETE', se: true, unidade: 'µA', pontos: ['Normal', 'Normal – falha no terra', 'Normal – falha no neutro', 'Reverso', 'Reverso – falha no terra', 'Reverso – falha no neutro'] },
      { titulo: 'CORRENTE DE FUGA PELOS ELETRODOS (EQUIP TIPO CF)', se: true, unidade: 'µA', pontos: ['Normal', 'Normal – falha no terra', 'Normal – falha no neutro', 'Reverso', 'Reverso – falha no terra', 'Reverso – falha no neutro'] },
      { titulo: 'CORRENTE DE FUGA PELA PARTE APLICADA 1 (EQUIP TIPO B E BF)', se: true, unidade: 'µA', pontos: ['Normal', 'Normal – falha no terra', 'Normal – falha no neutro', 'Reverso', 'Reverso – falha no terra', 'Reverso – falha no neutro'] },
      { titulo: 'CORRENTE DE FUGA PELA PARTE APLICADA 2 (EQUIP TIPO B E BF)', se: true, unidade: 'µA', pontos: ['Normal', 'Normal – falha no terra', 'Normal – falha no neutro', 'Reverso', 'Reverso – falha no terra', 'Reverso – falha no neutro'] }
    ]
  }
];
