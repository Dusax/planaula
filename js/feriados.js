/* Feriados e datas escolares (dados fixos, sem API).
   Tipos: nacional, facultativo (ponto facultativo), escolar, comemorativa, estadual.
   Fonte de referência: calendário oficial do governo federal e leis estaduais; confira antes de usar em produção. */
(function () {
  const UFS = {
    AC: 'Acre', AL: 'Alagoas', AP: 'Amapá', AM: 'Amazonas', BA: 'Bahia', CE: 'Ceará', DF: 'Distrito Federal',
    ES: 'Espírito Santo', GO: 'Goiás', MA: 'Maranhão', MT: 'Mato Grosso', MS: 'Mato Grosso do Sul', MG: 'Minas Gerais',
    PA: 'Pará', PB: 'Paraíba', PR: 'Paraná', PE: 'Pernambuco', PI: 'Piauí', RJ: 'Rio de Janeiro', RN: 'Rio Grande do Norte',
    RS: 'Rio Grande do Sul', RO: 'Rondônia', RR: 'Roraima', SC: 'Santa Catarina', SP: 'São Paulo', SE: 'Sergipe', TO: 'Tocantins'
  };

  const NACIONAIS = [
    ['01-01', 'Confraternização Universal', 'nacional'],
    ['04-21', 'Tiradentes', 'nacional'],
    ['05-01', 'Dia do Trabalho', 'nacional'],
    ['09-07', 'Independência do Brasil', 'nacional'],
    ['10-12', 'Nossa Senhora Aparecida', 'nacional'],
    ['11-02', 'Finados', 'nacional'],
    ['11-15', 'Proclamação da República', 'nacional'],
    ['11-20', 'Dia Nacional de Zumbi e da Consciência Negra', 'nacional'],
    ['12-25', 'Natal', 'nacional'],
    ['10-28', 'Dia do Servidor Público', 'facultativo'],
    ['12-24', 'Véspera de Natal (após 13h)', 'facultativo'],
    ['12-31', 'Véspera de Ano Novo (após 13h)', 'facultativo'],
    // datas ligadas a professores e à educação
    ['10-15', 'Dia do Professor (feriado escolar)', 'escolar'],
    ['04-28', 'Dia Nacional da Educação', 'comemorativa'],
    ['11-14', 'Dia Nacional da Alfabetização', 'comemorativa']
  ];

  // [mm-dd, nome] ou [função(ano) => Date, nome]
  const ESTADUAIS = {
    AC: [['01-22', 'Dia do Católico'], ['01-23', 'Dia do Evangélico'], ['03-08', 'Dia Internacional da Mulher'], ['06-15', 'Aniversário do Acre'], ['08-06', 'Início da Revolução Acreana'], ['09-05', 'Dia da Amazônia'], ['11-17', 'Tratado de Petrópolis']],
    AL: [['06-24', 'São João'], ['06-29', 'São Pedro'], ['09-16', 'Emancipação Política de Alagoas'], ['11-30', 'Dia do Evangélico']],
    AP: [['03-19', 'Dia de São José'], ['05-15', 'Dia de Cabralzinho'], ['09-13', 'Criação do Território Federal do Amapá']],
    AM: [['09-05', 'Elevação do Amazonas à categoria de província'], ['12-08', 'Nossa Senhora da Conceição']],
    BA: [['07-02', 'Independência da Bahia']],
    CE: [['03-19', 'Dia de São José'], ['03-25', 'Data Magna do Ceará']],
    DF: [['04-21', 'Fundação de Brasília'], ['11-30', 'Dia do Evangélico']],
    ES: [[ano => somaDias(pascoa(ano), 8), 'Nossa Senhora da Penha']],
    GO: [],
    MA: [['07-28', 'Adesão do Maranhão à Independência']],
    MT: [],
    MS: [['10-11', 'Criação do Estado de Mato Grosso do Sul']],
    MG: [['04-21', 'Data Magna de Minas Gerais']],
    PA: [['08-15', 'Adesão do Grão-Pará à Independência']],
    PB: [['08-05', 'Fundação do Estado da Paraíba']],
    PR: [['12-19', 'Emancipação Política do Paraná']],
    PE: [['03-06', 'Data Magna: Revolução Pernambucana de 1817']],
    PI: [['03-13', 'Batalha do Jenipapo'], ['10-19', 'Dia do Piauí']],
    RJ: [['04-23', 'Dia de São Jorge']],
    RN: [['10-03', 'Mártires de Cunhaú e Uruaçu']],
    RS: [['09-20', 'Revolução Farroupilha']],
    RO: [['01-04', 'Criação do Estado de Rondônia'], ['06-18', 'Dia do Evangélico']],
    RR: [['10-05', 'Criação do Estado de Roraima']],
    SC: [['08-11', 'Criação da Capitania de Santa Catarina'], ['11-25', 'Santa Catarina de Alexandria']],
    SP: [['07-09', 'Revolução Constitucionalista']],
    SE: [['07-08', 'Emancipação Política de Sergipe']],
    TO: [['03-18', 'Autonomia do Tocantins'], ['09-08', 'Nossa Senhora da Natividade'], ['10-05', 'Criação do Estado do Tocantins']]
  };

  // Domingo de Páscoa (algoritmo de Meeus/Jones/Butcher)
  function pascoa(ano) {
    const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100, d = Math.floor(b / 4), e = b % 4;
    const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(ano, mes - 1, dia);
  }
  function somaDias(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  const cache = {};
  function doAno(ano, uf) {
    const chave = ano + uf;
    if (cache[chave]) return cache[chave];
    const p = pascoa(ano);
    const lista = NACIONAIS.map(([md, nome, tipo]) => ({ data: `${ano}-${md}`, nome, tipo }));
    lista.push(
      { data: iso(somaDias(p, -48)), nome: 'Carnaval (segunda-feira)', tipo: 'facultativo' },
      { data: iso(somaDias(p, -47)), nome: 'Carnaval (terça-feira)', tipo: 'facultativo' },
      { data: iso(somaDias(p, -46)), nome: 'Quarta-feira de Cinzas (até 14h)', tipo: 'facultativo' },
      { data: iso(somaDias(p, -2)), nome: 'Sexta-feira Santa', tipo: 'nacional' },
      { data: iso(somaDias(p, 60)), nome: 'Corpus Christi', tipo: 'facultativo' }
    );
    (ESTADUAIS[uf] || []).forEach(([q, nome]) => {
      lista.push({ data: typeof q === 'function' ? iso(q(ano)) : `${ano}-${q}`, nome, tipo: 'estadual', uf });
    });
    lista.sort((a, b) => a.data.localeCompare(b.data));
    return (cache[chave] = lista);
  }

  window.PlanAulaFeriados = {
    UFS,
    TIPOS: {
      nacional: 'Feriado nacional', estadual: 'Feriado estadual', escolar: 'Feriado escolar',
      facultativo: 'Ponto facultativo', comemorativa: 'Data comemorativa'
    },
    // tipos que cancelam aula por padrão
    SEM_AULA: ['nacional', 'estadual', 'escolar'],
    doAno,
    daData(dataIso, uf) { return doAno(Number(dataIso.slice(0, 4)), uf).filter(f => f.data === dataIso); }
  };
})();
