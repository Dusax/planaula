/* Dados iniciais do PlanAula. Nomes de alunos são inventados. */
(function () {
  const ESCOLAS = [
    { id: 'e1', nome: 'Escola Estadual Monte Azul', curto: 'Monte Azul', sigla: 'MA', cor: 'e1' },
    { id: 'e2', nome: 'Escola de Referência Rio Claro', curto: 'Rio Claro', sigla: 'RC', cor: 'e2' }
  ];

  const TURMAS = [
    { id: 't1', escolaId: 'e1', nome: '1º ano A', disciplina: 'Computação', nivel: 'Ensino Médio', cor: 'azul',
      horarios: [{ dia: 1, inicio: '07:30', fim: '08:20' }, { dia: 3, inicio: '09:10', fim: '10:00' }] },
    { id: 't2', escolaId: 'e1', nome: '1º ano B', disciplina: 'Computação', nivel: 'Ensino Médio', cor: 'laranja',
      horarios: [{ dia: 1, inicio: '10:20', fim: '11:10' }, { dia: 4, inicio: '07:30', fim: '08:20' }] },
    { id: 't3', escolaId: 'e1', nome: '2º ano A', disciplina: 'Computação', nivel: 'Ensino Médio', cor: 'verde',
      horarios: [{ dia: 2, inicio: '08:20', fim: '09:10' }, { dia: 4, inicio: '10:20', fim: '11:10' }] },
    { id: 't4', escolaId: 'e1', nome: '3º ano A', disciplina: 'Computação', nivel: 'Ensino Médio', cor: 'roxo',
      horarios: [{ dia: 2, inicio: '13:30', fim: '14:20' }, { dia: 5, inicio: '14:20', fim: '15:10' }] },
    { id: 't5', escolaId: 'e2', nome: '1º ano A', disciplina: 'Computação', nivel: 'Ensino Médio', cor: 'teal',
      horarios: [{ dia: 3, inicio: '13:30', fim: '14:20' }, { dia: 5, inicio: '08:20', fim: '09:10' }] },
    { id: 't6', escolaId: 'e2', nome: '2º ano B', disciplina: 'Computação', nivel: 'Ensino Médio', cor: 'rosa',
      horarios: [{ dia: 1, inicio: '15:10', fim: '16:00' }, { dia: 3, inicio: '15:10', fim: '16:00' }] }
  ];

  // Habilidades de Computação para o Ensino Médio (Complemento à BNCC, Parecer CNE/CEB nº 2/2022). Textos resumidos.
  const BNCC = {
    EM13CO01: 'Construir soluções reutilizando partes de soluções existentes.',
    EM13CO02: 'Construir soluções por refinamentos em diferentes níveis de abstração, da especificação à implementação.',
    EM13CO03: 'Compreender como os algoritmos usam recursos como tempo de execução, memória e energia.',
    EM13CO04: 'Compreender a metaprogramação: algoritmos que recebem ou produzem outros algoritmos.',
    EM13CO05: 'Identificar os limites da computação: o que pode e o que não pode ser automatizado.',
    EM13CO06: 'Avaliar software usando diferentes características e métricas.',
    EM13CO07: 'Compreender tecnologias, equipamentos, protocolos e serviços das redes de computadores.',
    EM13CO08: 'Compreender o impacto das mudanças tecnológicas na segurança, protegendo privacidade e dados.',
    EM13CO09: 'Identificar tecnologias digitais e seus usos em diferentes tipos de trabalho.',
    EM13CO10: 'Conhecer os fundamentos da inteligência artificial, compará-la à humana e analisar potencial, riscos e limites.',
    EM13CO11: 'Criar e usar modelos computacionais simples para simular e fazer previsões.',
    EM13CO12: 'Produzir, analisar, gerir e compartilhar informações a partir de dados, com princípios de ciência de dados.',
    EM13CO13: 'Analisar e usar representações digitais de dados e consultas.',
    EM13CO14: 'Avaliar a confiabilidade de informações digitais pela autoria, estrutura e finalidade.',
    EM13CO15: 'Analisar a interação de usuários com artefatos digitais, considerando a experiência de uso.',
    EM13CO16: 'Desenvolver projetos de robótica com artefatos físicos ou simuladores.',
    EM13CO17: 'Construir redes online de interação e colaboração seguras, legais e éticas.',
    EM13CO18: 'Planejar e gerir projetos colaborativos com ferramentas computacionais.',
    EM13CO19: 'Apresentar, defender e negociar propostas, produtos e serviços com mídias digitais.',
    EM13CO20: 'Criar conteúdo para publicação online, avaliando confiabilidade e consequências da divulgação.',
    EM13CO21: 'Comunicar ideias complexas com objetos digitais como mapas conceituais e infográficos.',
    EM13CO22: 'Produzir e publicar conteúdo em texto, imagem, áudio e vídeo.',
    EM13CO23: 'Analisar criticamente experiências em comunidades virtuais e seu impacto na sociedade.',
    EM13CO24: 'Reconhecer efeitos das redes sociais e artefatos digitais na saúde física e mental.',
    EM13CO25: 'Interagir online com segurança e respeito, reconhecendo e denunciando comportamentos abusivos.',
    EM13CO26: 'Aplicar conceitos de direito digital na conduta e na produção e uso de artefatos digitais.'
  };

  const NOMES = ['Alice Barbosa', 'Bruno Cavalcanti', 'Carla Dantas', 'Davi Esteves', 'Elisa Farias', 'Felipe Gouveia',
    'Gabriela Holanda', 'Heitor Ivo', 'Isadora Jucá', 'João Lacerda', 'Kauã Moraes', 'Laura Nóbrega', 'Miguel Orlando',
    'Natália Pires', 'Otávio Queiroz', 'Paula Rangel', 'Rafael Siqueira', 'Sofia Tavares', 'Tiago Uchoa', 'Valentina Viana'];

  function alunosDa(turmaIdx, qtd) {
    const lista = [];
    for (let i = 0; i < qtd; i++) {
      const n = NOMES[(i * 3 + turmaIdx * 5) % NOMES.length];
      if (!lista.includes(n)) lista.push(n);
    }
    return lista.sort((a, b) => a.localeCompare(b, 'pt-BR')).map((nome, i) => ({ id: `a${turmaIdx}-${i}`, nome, matricula: `2026${turmaIdx + 1}${String(i + 1).padStart(3, '0')}` }));
  }
  TURMAS.forEach((t, i) => { t.alunos = alunosDa(i, 12 + i); });

  const TEMAS = [['#1f4e79', '#dbe9f6'], ['#7a3e00', '#fbe8d3'], ['#20603d', '#dcf1e4'], ['#5b2a86', '#ece0f7']];
  const TITULOS = ['Introdução', 'Conceitos-chave', 'Exemplo prático', 'Exercícios', 'Resumo'];
  /* Miniatura fictícia de slide (SVG gerado no navegador). tema 1–4, pagina 1–5. */
  function slideSrc(tema, pagina) {
    const [fg, bg] = TEMAS[(tema - 1) % 4]; const i = (pagina - 1) % 5;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" viewBox="0 0 320 180"><rect width="320" height="180" fill="${bg}"/><rect width="320" height="34" fill="${fg}"/><text x="14" y="23" font-family="Arial" font-size="15" font-weight="bold" fill="#fff">${TITULOS[i]}</text><rect x="14" y="52" width="${180 - i * 12}" height="9" rx="3" fill="${fg}" opacity=".55"/><rect x="14" y="70" width="${150 + i * 8}" height="9" rx="3" fill="${fg}" opacity=".35"/><rect x="14" y="88" width="120" height="9" rx="3" fill="${fg}" opacity=".35"/><rect x="214" y="50" width="92" height="70" rx="6" fill="${fg}" opacity=".18"/><circle cx="260" cy="85" r="${14 + i * 2}" fill="${fg}" opacity=".45"/><text x="300" y="168" font-family="Arial" font-size="11" fill="${fg}" text-anchor="end">${i + 1}/5</text></svg>`;
    return 'data:image/svg+xml,' + encodeURIComponent(svg);
  }

  function slides(tema, n) {
    return Array.from({ length: n }, (_, i) => ({ src: slideSrc(tema, i + 1), titulo: TITULOS[i] }));
  }

  // Apresentações reais, geradas para cada plano: PDF em slides/<id>.pdf e páginas em slides/<id>/<n>.jpg
  const TITULOS_SLIDES = {"p1": ["Capa", "O que é um algoritmo?", "Decompor para resolver", "Três formas de representar", "Atividade em duplas", "Para levar"], "p2": ["Capa", "Programas que tomam decisões", "Operadores", "if, elif, else", "Desafios em dupla"], "p3": ["Capa", "Achar um número em 100 cartas", "Contando passos", "Fechamento"], "p4": ["Capa", "Por que binário?", "Contando com cartões", "E as letras?", "Desafio da mensagem secreta", "Para levar"], "p5": ["Capa", "Antes de compartilhar", "Roteiro de checagem", "Estação de checagem", "Para levar"], "p6": ["Capa", "Uma mensagem em pedaços", "Quem faz o caminho", "Protocolos", "Simulação desplugada", "Para levar"], "p7": ["Capa", "Ameaças comuns", "Proteja suas contas", "Seus dados, seus direitos", "Para levar"], "p8": ["Capa", "Tudo começa com uma pergunta", "O ciclo dos dados", "Medidas e gráficos", "Projeto em grupos", "Para levar"], "p9": ["Capa", "Como uma IA aprende?", "Vamos treinar um classificador", "Vieses e limites", "Debate e produção"]};
  const slidesReais = id => TITULOS_SLIDES[id].map((titulo, i) => ({ src: `slides/${id}/${i + 1}.jpg`, titulo }));

  const P = (id, turmaId, tema, nSlides, titulo, duracao, bncc, objetivo, conteudo, metodologia, recursos, avaliacao, arquivo) =>
    ({ id, turmaId, titulo, duracao, bncc, objetivo, conteudo, metodologia, recursos, avaliacao, arquivo, pdf: `slides/${id}.pdf`, slides: slidesReais(id) });

  const PLANOS = [
    P('p1', 't1', 1, 5, 'Algoritmos e decomposição de problemas', 50, ['EM13CO02'],
      'Descrever um problema do cotidiano como sequência de passos e dividi-lo em subproblemas menores.',
      'Conceito de algoritmo; decomposição; abstração; representação em linguagem natural, fluxograma e pseudocódigo.',
      'Atividade desplugada: em duplas, a turma escreve o algoritmo de uma tarefa da rotina escolar, testa com outra dupla e corrige as ambiguidades. Depois, passa o algoritmo para fluxograma.',
      'Projetor, slides, papel e canetas coloridas.',
      'Fluxograma entregue pela dupla e autoavaliação curta sobre onde o algoritmo falhou no teste.',
      'algoritmos-decomposicao.pdf'),
    P('p2', 't1', 1, 4, 'Lógica e condicionais em Python', 50, ['EM13CO01', 'EM13CO02'],
      'Escrever programas simples que tomam decisões usando if, elif e else.',
      'Operadores relacionais e lógicos (and, or, not); estruturas condicionais; entrada e saída de dados.',
      'Demonstração no editor online, exercícios graduais em duplas (programação em par) e reaproveitamento de um programa-base fornecido.',
      'Laboratório de informática ou celulares com editor Python online, slides.',
      'Três exercícios entregues no editor; correção comentada na aula seguinte.',
      'python-condicionais.pdf'),
    P('p3', 't1', 1, 3, 'Eficiência: busca linear e busca binária', 50, ['EM13CO03'],
      'Comparar quantos passos dois algoritmos de busca levam para encontrar um item.',
      'Busca linear; busca binária em lista ordenada; contagem de passos; noção de tempo de execução.',
      'Jogo com cartas numeradas viradas para baixo: cada grupo conta os passos das duas estratégias e registra numa tabela coletiva.',
      'Baralhos ou cartões numerados, quadro, slides.',
      'Tabela do grupo com os passos e uma frase explicando qual busca é melhor e quando.',
      'busca.pdf'),
    P('p4', 't2', 2, 5, 'Representação de dados: binário e texto', 50, ['EM13CO13'],
      'Explicar como números e letras são representados em bits.',
      'Sistema binário; conversão decimal-binário; bits e bytes; tabela ASCII e Unicode.',
      'Cartões binários (pontos 1, 2, 4, 8, 16) para formar números; desafio de codificar o próprio nome em ASCII.',
      'Cartões binários impressos, tabela ASCII, slides.',
      'Mensagem secreta em binário trocada entre grupos e decodificada.',
      'representacao-dados.pdf'),
    P('p5', 't2', 2, 4, 'Informação confiável e desinformação', 50, ['EM13CO14', 'EM13CO20'],
      'Avaliar se uma informação digital é confiável, observando autoria, fonte e finalidade.',
      'Checagem de fatos; autoria e data; busca reversa de imagens; consequências de compartilhar.',
      'Estação de checagem: cada grupo recebe três postagens e aplica um roteiro de verificação. Discussão final sobre o que compartilhar.',
      'Celulares ou computadores com internet, roteiro de checagem impresso.',
      'Ficha de checagem preenchida pelo grupo.',
      'desinformacao.pdf'),
    P('p6', 't3', 3, 5, 'Redes de computadores: como a internet funciona', 50, ['EM13CO07'],
      'Descrever o caminho de uma mensagem pela internet, dos pacotes aos protocolos.',
      'Pacotes; endereço IP; roteadores; DNS; protocolos HTTP e HTTPS; cliente e servidor.',
      'Simulação desplugada: a turma vira uma rede, com alunos como roteadores, levando "pacotes" de papel. Depois, uso do comando de rastreio de rota no laboratório.',
      'Envelopes de papel, laboratório de informática, slides.',
      'Diagrama do caminho de uma requisição, feito em dupla.',
      'redes.pdf'),
    P('p7', 't3', 3, 4, 'Segurança digital e privacidade', 50, ['EM13CO08', 'EM13CO25'],
      'Identificar ameaças comuns e aplicar práticas para proteger contas e dados pessoais.',
      'Senhas fortes e gerenciadores; verificação em duas etapas; phishing; dados pessoais e LGPD; como denunciar.',
      'Análise de mensagens de phishing reais (anonimizadas) e criação de um guia de segurança para a família.',
      'Slides, exemplos de mensagens impressos, celulares.',
      'Guia de segurança em uma página, entregue em grupo.',
      'seguranca-digital.pdf'),
    P('p8', 't4', 4, 5, 'Ciência de dados com planilhas', 50, ['EM13CO12'],
      'Coletar, organizar e analisar dados para responder a uma pergunta da turma.',
      'Pergunta de pesquisa; coleta; limpeza de dados; média e mediana; gráficos; interpretação.',
      'Projeto em grupos: a turma escolhe uma pergunta sobre a escola, coleta respostas em formulário, analisa em planilha e apresenta um gráfico.',
      'Laboratório de informática, planilha eletrônica, formulário online.',
      'Apresentação de dois minutos com o gráfico e a conclusão do grupo.',
      'ciencia-de-dados.pdf'),
    P('p9', 't4', 4, 4, 'Inteligência artificial: potencial e limites', 50, ['EM13CO10', 'EM13CO05'],
      'Explicar, em linhas gerais, como um sistema de IA aprende com dados e discutir riscos e limites.',
      'Aprendizado de máquina com exemplos; dados de treino; vieses; o que a IA não faz; comparação com a inteligência humana.',
      'Atividade de classificação manual com cartões (a turma "treina" um classificador), seguida de debate sobre vieses em casos reais.',
      'Cartões com imagens, slides, quadro.',
      'Texto curto argumentativo sobre um caso de viés algorítmico.',
      'ia-limites.pdf')
  ];

  // A mesma aula dada ao mesmo ano em outra escola: cópias dos planos do 1º e do 2º ano da Monte Azul
  [['p1', 'p10', 't5'], ['p2', 'p11', 't5'], ['p3', 'p12', 't5'], ['p6', 'p13', 't6'], ['p7', 'p14', 't6']].forEach(([orig, id, turmaId]) => {
    const o = PLANOS.find(p => p.id === orig);
    PLANOS.push({ ...JSON.parse(JSON.stringify(o)), id, turmaId, copiaDe: orig });
  });

  function iso(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }

  function gerarAulas() {
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    const ini = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1);
    const fim = new Date(hoje.getFullYear(), hoje.getMonth() + 2, 0);
    const aulas = [];
    const contador = {};
    for (let d = new Date(ini); d <= fim; d.setDate(d.getDate() + 1)) {
      TURMAS.forEach(t => {
        t.horarios.forEach(h => {
          if (d.getDay() !== h.dia) return;
          if (d.getMonth() === 0 || d.getMonth() === 6) return; // férias escolares de janeiro e julho
          const planos = PLANOS.filter(p => p.turmaId === t.id);
          contador[t.id] = (contador[t.id] || 0) + 1;
          const plano = planos[Math.floor(contador[t.id] / 2) % planos.length];
          const id = `${t.id}-${iso(d)}`;
          const passada = d < hoje;
          const aula = { id, turmaId: t.id, data: iso(d), inicio: h.inicio, fim: h.fim, planoId: plano.id, frequencia: {}, diario: null };
          const feriado = window.PlanAulaFeriados && PlanAulaFeriados.daData(iso(d), 'PE').some(f => PlanAulaFeriados.SEM_AULA.includes(f.tipo));
          if (passada && !feriado) {
            t.alunos.forEach((a, i) => { aula.frequencia[a.id] = ((i + d.getDate()) % 9 === 0) ? 'F' : 'P'; });
            const n = d.getDate() % 3;
            aula.diario = {
              cumprido: ['tudo', 'parte', 'tudo'][n],
              absorveu: ['bem', 'medio', 'bem'][n],
              notas: ['Turma participativa, todas as duplas terminaram os exercícios.', 'O laboratório atrasou para ligar; faltou tempo para a última atividade. Retomar na próxima aula.', 'Boa discussão em grupo. Dois alunos pediram material extra de programação.'][n]
            };
          }
          aulas.push(aula);
        });
      });
    }
    return aulas;
  }

  window.PlanAulaDados = {
    slideSrc,
    BNCC,
    criar() {
      const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
      const mais = n => { const x = new Date(hoje); x.setDate(x.getDate() + n); while (x.getDay() === 0 || x.getDay() === 6) x.setDate(x.getDate() + 1); return iso(x); };
      const folga = mais(9);
      const ferias = mais(16);
      const fimFerias = new Date(ferias + 'T00:00'); fimFerias.setDate(fimFerias.getDate() + 13);
      return {
        versao: 5, config: { uf: 'PE', escola: '' }, escolas: JSON.parse(JSON.stringify(ESCOLAS)),
        ausencias: [
          { id: 'aus1', tipo: 'folga', inicio: folga, fim: folga, descricao: 'Formação de professores' },
          { id: 'aus2', tipo: 'recesso', inicio: ferias, fim: iso(fimFerias), descricao: 'Fim de ano' }
        ],
        turmas: JSON.parse(JSON.stringify(TURMAS)), planos: JSON.parse(JSON.stringify(PLANOS)), aulas: gerarAulas()
      };
    },
    sugestao: {
      objetivo: 'Ao final da aula, a turma deverá explicar o tema com as próprias palavras e resolver um problema simples relacionado a ele.',
      conteudo: 'Retomada do conhecimento prévio (10 min); apresentação do conceito central (15 min); atividade prática (20 min); fechamento (5 min).',
      metodologia: 'Pergunta disparadora, exposição dialogada curta, atividade em duplas e socialização das respostas.',
      recursos: 'Quadro, slides, folha de atividade impressa.',
      avaliacao: 'Observação durante a atividade e uma pergunta de saída respondida individualmente.'
    }
  };
})();
