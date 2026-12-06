/* Dados fictícios do protótipo PlanAula. Nenhum nome corresponde a pessoa real. */
(function () {
  const TURMAS = [
    { id: 't1', nome: '7º ano A', disciplina: 'Ciências', nivel: 'Ensino Fundamental', cor: 'azul',
      horarios: [{ dia: 1, inicio: '07:30', fim: '08:20' }, { dia: 3, inicio: '09:10', fim: '10:00' }] },
    { id: 't2', nome: '1º ano B', disciplina: 'Matemática', nivel: 'Ensino Médio', cor: 'laranja',
      horarios: [{ dia: 2, inicio: '10:20', fim: '11:10' }, { dia: 4, inicio: '07:30', fim: '08:20' }] },
    { id: 't3', nome: 'Turma 02', disciplina: 'Cálculo I', nivel: 'Ensino Superior', cor: 'verde',
      horarios: [{ dia: 2, inicio: '19:00', fim: '20:40' }, { dia: 5, inicio: '19:00', fim: '20:40' }] },
    { id: 't4', nome: '3º ano C', disciplina: 'Língua Portuguesa', nivel: 'Ensino Fundamental', cor: 'roxo',
      horarios: [{ dia: 1, inicio: '13:30', fim: '14:20' }, { dia: 4, inicio: '14:20', fim: '15:10' }] }
  ];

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

  const PLANOS = [
    { id: 'p1', turmaId: 't1', titulo: 'Células: a unidade da vida', duracao: 50,
      objetivo: 'Identificar a célula como unidade básica dos seres vivos e diferenciar célula animal de vegetal.',
      conteudo: 'Teoria celular; organelas principais (membrana, citoplasma, núcleo); parede celular e cloroplastos.',
      metodologia: 'Aula dialogada com slides, observação de imagens de microscópio e montagem de modelo em grupo.',
      recursos: 'Projetor, slides, massinha de modelar, cartolina.',
      avaliacao: 'Modelo celular em grupo e três perguntas de saída no caderno.',
      arquivo: 'celulas-7A.pdf', slides: slides(3, 5) },
    { id: 'p2', turmaId: 't1', titulo: 'Fotossíntese', duracao: 50,
      objetivo: 'Explicar como as plantas produzem o próprio alimento.',
      conteudo: 'Luz, água, gás carbônico, glicose e oxigênio; importância para a cadeia alimentar.',
      metodologia: 'Experimento simples com folhas em água sob a luz e discussão dos resultados.',
      recursos: 'Folhas, copos transparentes, lanterna, slides.',
      avaliacao: 'Relatório curto do experimento.',
      arquivo: 'fotossintese.pdf', slides: slides(3, 4) },
    { id: 'p3', turmaId: 't2', titulo: 'Função afim: conceito e gráfico', duracao: 50,
      objetivo: 'Reconhecer a função afim e construir seu gráfico a partir de uma tabela.',
      conteudo: 'Lei de formação f(x) = ax + b; coeficiente angular e linear; gráfico no plano cartesiano.',
      metodologia: 'Situação-problema da corrida de táxi, construção coletiva da tabela e do gráfico.',
      recursos: 'Quadro, papel quadriculado, slides.',
      avaliacao: 'Lista de exercícios em dupla.',
      arquivo: 'funcao-afim.pdf', slides: slides(2, 5) },
    { id: 'p4', turmaId: 't2', titulo: 'Função afim: crescimento e zero', duracao: 50,
      objetivo: 'Determinar se a função é crescente ou decrescente e calcular sua raiz.',
      conteudo: 'Sinal de a; zero da função; estudo do sinal.',
      metodologia: 'Exploração com software de gráficos e exercícios guiados.',
      recursos: 'Laboratório de informática ou celulares, slides.',
      avaliacao: 'Quiz rápido de cinco questões.',
      arquivo: 'funcao-afim-2.pdf', slides: slides(2, 3) },
    { id: 'p5', turmaId: 't3', titulo: 'Limites: noção intuitiva', duracao: 100,
      objetivo: 'Compreender a ideia de limite por aproximação numérica e gráfica.',
      conteudo: 'Limites laterais; limite em um ponto; tabelas de aproximação.',
      metodologia: 'Exposição dialogada, exemplos numéricos e resolução em pequenos grupos.',
      recursos: 'Slides, calculadora, lista de exercícios.',
      avaliacao: 'Exercícios entregues ao final da aula.',
      arquivo: 'limites.pdf', slides: slides(1, 5) },
    { id: 'p6', turmaId: 't3', titulo: 'Derivada: taxa de variação', duracao: 100,
      objetivo: 'Interpretar a derivada como taxa de variação instantânea.',
      conteudo: 'Reta secante e tangente; definição por limite; regras básicas.',
      metodologia: 'Problema motivador de velocidade, demonstração gráfica e exercícios.',
      recursos: 'Slides, software de geometria dinâmica.',
      avaliacao: 'Lista para casa e discussão na aula seguinte.',
      arquivo: 'derivada.pdf', slides: slides(1, 4) },
    { id: 'p7', turmaId: 't4', titulo: 'Leitura de fábulas', duracao: 50,
      objetivo: 'Ler fábulas e identificar a moral da história.',
      conteudo: 'Gênero fábula; personagens animais; moral.',
      metodologia: 'Leitura compartilhada, roda de conversa e ilustração da fábula preferida.',
      recursos: 'Livro de fábulas, lápis de cor, slides com ilustrações.',
      avaliacao: 'Desenho com a moral escrita pela criança.',
      arquivo: 'fabulas.pdf', slides: slides(4, 5) }
  ];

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
          const planos = PLANOS.filter(p => p.turmaId === t.id);
          contador[t.id] = (contador[t.id] || 0) + 1;
          const plano = planos[Math.floor(contador[t.id] / 2) % planos.length];
          const id = `${t.id}-${iso(d)}`;
          const passada = d < hoje;
          const aula = { id, turmaId: t.id, data: iso(d), inicio: h.inicio, fim: h.fim, planoId: plano.id, frequencia: {}, diario: null };
          if (passada) {
            t.alunos.forEach((a, i) => { aula.frequencia[a.id] = ((i + d.getDate()) % 9 === 0) ? 'F' : 'P'; });
            const n = d.getDate() % 3;
            aula.diario = {
              cumprido: ['tudo', 'parte', 'tudo'][n],
              absorveu: ['bem', 'medio', 'bem'][n],
              notas: ['Turma participativa, terminamos as atividades no tempo.', 'Faltou tempo para os exercícios; retomar na próxima aula.', 'Boa discussão em grupo. Dois alunos pediram material extra.'][n]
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
    criar() {
      return { versao: 1, turmas: JSON.parse(JSON.stringify(TURMAS)), planos: JSON.parse(JSON.stringify(PLANOS)), aulas: gerarAulas() };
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
