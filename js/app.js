/* PlanAula — site estático. Estado salvo no localStorage. */
(function () {
  'use strict';
  const CHAVE = 'planaula-v6';
  const main = document.getElementById('conteudo');
  const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const DIAS_CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const CUMPRIDO = { tudo: 'Tudo', parte: 'Parte', nada: 'Nada' };
  const ABSORVEU = { bem: 'Bem', medio: 'Médio', mal: 'Mal' };

  let db = carregar();

  function carregar() {
    try {
      const s = JSON.parse(localStorage.getItem(CHAVE));
      if (s && s.versao === 5) return s;
    } catch (e) { /* ignora */ }
    const novo = PlanAulaDados.criar();
    try { localStorage.setItem(CHAVE, JSON.stringify(novo)); } catch (e) { /* sem armazenamento: segue só em memória */ }
    return novo;
  }
  function salvar() {
    try { localStorage.setItem(CHAVE, JSON.stringify(db)); return true; }
    catch (e) { toast('Sem espaço no navegador para salvar. Tente um arquivo menor ou remova anexos antigos.'); return false; }
  }

  /* ---------- arquivos anexados (IndexedDB, só neste navegador) ---------- */
  const IDB = {
    abrir() {
      return new Promise((ok, erro) => {
        const r = indexedDB.open('planaula-arquivos', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('arquivos');
        r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error);
      });
    },
    async guardar(chave, blob) {
      const db_ = await IDB.abrir();
      return new Promise((ok, erro) => { const t = db_.transaction('arquivos', 'readwrite'); t.objectStore('arquivos').put(blob, chave); t.oncomplete = ok; t.onerror = () => erro(t.error); });
    },
    async ler(chave) {
      const db_ = await IDB.abrir();
      return new Promise((ok, erro) => { const r = db_.transaction('arquivos').objectStore('arquivos').get(chave); r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error); });
    }
  };
  async function abrirPdf(p) {
    if (!p.pdf) return;
    if (!p.pdf.startsWith('idb:')) { window.open(p.pdf, '_blank', 'noopener'); return; }
    const janela = window.open('', '_blank'); // abre já no clique para não ser bloqueada no celular
    const blob = await IDB.ler(p.pdf.slice(4));
    if (!blob) { if (janela) janela.close(); toast('O arquivo não está mais disponível neste navegador.'); return; }
    const url = URL.createObjectURL(blob);
    if (janela) { janela.opener = null; janela.location.href = url; } else { location.href = url; }
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  let pdfjsPromessa = null;
  function carregarPdfjs() {
    if (!pdfjsPromessa) {
      pdfjsPromessa = new Promise((ok, erro) => {
        const s = document.createElement('script');
        s.src = 'js/vendor/pdfjs/pdf.min.js';
        s.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'js/vendor/pdfjs/pdf.worker.min.js'; ok(window.pdfjsLib); };
        s.onerror = () => { pdfjsPromessa = null; erro(new Error('pdf.js')); };
        document.head.appendChild(s);
      });
    }
    return pdfjsPromessa;
  }
  // Renderiza as páginas de um PDF como imagens JPEG (miniaturas reais)
  async function paginasDoPdf(arquivo, max = 20) {
    const pdfjs = await carregarPdfjs();
    const doc = await pdfjs.getDocument({ data: await arquivo.arrayBuffer() }).promise;
    const out = [];
    for (let n = 1; n <= Math.min(doc.numPages, max); n++) {
      const pg = await doc.getPage(n);
      const v1 = pg.getViewport({ scale: 1 });
      const vp = pg.getViewport({ scale: 640 / v1.width });
      const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
      await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
      out.push(c.toDataURL('image/jpeg', 0.6));
    }
    return { paginas: out, total: doc.numPages };
  }
  function imagemReduzida(arquivo, largura = 960) {
    return new Promise((ok, erro) => {
      const img = new Image(); const url = URL.createObjectURL(arquivo);
      img.onload = () => {
        const esc_ = Math.min(1, largura / img.width);
        const c = document.createElement('canvas'); c.width = img.width * esc_; c.height = img.height * esc_;
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        ok(c.toDataURL('image/jpeg', 0.75));
      };
      img.onerror = erro; img.src = url;
    });
  }

  /* ---------- utilidades ---------- */
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const deIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const hojeIso = () => iso(new Date());
  const dataLonga = s => { const d = deIso(s); return `${DIAS[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`; };
  const dataCurta = s => { const d = deIso(s); return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`; };
  const turma = id => db.turmas.find(t => t.id === id);
  const plano = id => db.planos.find(p => p.id === id);
  const aula = id => db.aulas.find(a => a.id === id);
  const escola = id => db.escolas.find(e => e.id === id);
  const escolaAtual = () => db.config.escola || '';
  const turmasVis = () => db.turmas.filter(t => !escolaAtual() || t.escolaId === escolaAtual());
  const turmaVisivel = id => turmasVis().some(t => t.id === id);
  const nomeTurma = t => `${t.disciplina} · ${t.nome} · ${escola(t.escolaId).curto}`;
  const tagEscola = t => { const e = escola(t.escolaId); return `<span class="esc-tag esc-${e.cor}" title="${esc(e.nome)}"><span class="sr-only">${esc(e.nome)}</span><span aria-hidden="true">${esc(e.sigla)}</span></span>`; };
  const aulasOrdenadas = () => [...db.aulas].sort((a, b) => (a.data + a.inicio).localeCompare(b.data + b.inicio));

  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('visivel');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => el.classList.remove('visivel'), 3500);
  }

  function rota() {
    const h = location.hash.replace(/^#\/?/, '') || 'calendario';
    const [caminho, qs] = h.split('?');
    return { partes: caminho.split('/'), q: new URLSearchParams(qs || '') };
  }
  function ir(h) { location.hash = h; }

  function render(titulo, html, foco = true) {
    document.title = `${titulo} — PlanAula`;
    main.innerHTML = html;
    window.scrollTo(0, 0);
    if (foco) main.focus({ preventScroll: true });
  }

  function marcarNav(nome) {
    document.querySelectorAll('.nav a').forEach(a => {
      if (a.dataset.rota === nome) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  // Lista de turmas agrupada por escola; por padrão respeita a escola escolhida no topo
  function optsTurma(sel, comTodas, todasEscolas = false) {
    const ts = todasEscolas ? db.turmas : turmasVis();
    const grupos = db.escolas.map(e => [e, ts.filter(t => t.escolaId === e.id)]).filter(([, l]) => l.length);
    return (comTodas ? `<option value="">Todas as turmas</option>` : '') +
      grupos.map(([e, l]) => `<optgroup label="${esc(e.nome)}">${l.map(t => `<option value="${t.id}" ${t.id === sel ? 'selected' : ''}>${esc(t.disciplina)} · ${esc(t.nome)} · ${esc(e.curto)}</option>`).join('')}</optgroup>`).join('');
  }

  const F = window.PlanAulaFeriados;
  const TIPOS_AUSENCIA = { folga: 'Folga', ferias: 'Férias', licenca: 'Licença', recesso: 'Recesso escolar' };
  const ufAtual = () => db.config.uf;
  const feriadosDia = di => F.daData(di, ufAtual());
  // Férias escolares fixas: janeiro e julho inteiros, todo ano
  const MESES_FERIAS = ['01', '07'];
  const feriasEscolares = di => MESES_FERIAS.includes(di.slice(5, 7)) ? { id: 'ferias-' + di.slice(0, 7), tipo: 'ferias', descricao: 'Férias escolares', fixa: true } : null;
  const ausenciaDia = di => db.ausencias.find(x => di >= x.inicio && di <= x.fim) || feriasEscolares(di);
  function motivoSemAula(a) {
    const f = feriadosDia(a.data).find(x => F.SEM_AULA.includes(x.tipo));
    if (f) return `${F.TIPOS[f.tipo]}: ${f.nome}`;
    const au = ausenciaDia(a.data);
    if (au) return `${TIPOS_AUSENCIA[au.tipo]}${au.descricao ? `: ${au.descricao}` : ''}`;
    return null;
  }
  const aulasAfetadas = () => aulasOrdenadas().filter(a => a.data >= hojeIso() && !a.diario && motivoSemAula(a));

  // Reorganiza o cronograma: os planos seguem na mesma ordem, pulando as aulas que não vão acontecer.
  function reorganizar(turmaId, aPartirDe) {
    const lista = aulasOrdenadas().filter(a => a.turmaId === turmaId && a.data >= aPartirDe && !a.diario);
    const planos = lista.map(a => a.planoId).filter(Boolean);
    const validas = lista.filter(a => !motivoSemAula(a));
    lista.forEach(a => { if (motivoSemAula(a)) a.planoId = null; });
    validas.forEach((a, i) => { a.planoId = planos[i] || null; });
    salvar();
    return Math.max(0, planos.length - validas.length);
  }

  function marcadoresDia(di, compacto) {
    const fs = feriadosDia(di); const au = ausenciaDia(di);
    return fs.map(f => `<span class="marca-dia m-${f.tipo}" title="${esc(F.TIPOS[f.tipo])}">${compacto ? '' : `<span class="sr-only">${esc(F.TIPOS[f.tipo])}: </span>`}${esc(f.nome)}</span>`).join('') +
      (au ? `<span class="marca-dia m-ausencia" title="${esc(TIPOS_AUSENCIA[au.tipo])}">${esc(TIPOS_AUSENCIA[au.tipo])}${au.descricao && !compacto ? `: ${esc(au.descricao)}` : ''}</span>` : '');
  }

  function chipAula(a, curto) {
    const t = turma(a.turmaId); const p = plano(a.planoId); const motivo = motivoSemAula(a);
    return `<a class="chip cor-${t.cor} ${motivo ? 'afetada' : ''}" href="#/aula/${a.id}">
      <span class="chip-hora">${a.inicio}</span> <span class="chip-txt">${tagEscola(t)} ${esc(t.nome)}${motivo ? ' <span class="sr-only">(sem aula, remarcar)</span>' : ''}${curto ? '' : `<br><small>${motivo ? `Remarcar · ${esc(motivo)}` : esc(p ? p.titulo : 'Sem plano')}</small>`}</span></a>`;
  }

  /* ---------- calendário ---------- */
  function viewCalendario(q) {
    marcarNav('calendario');
    const modo = ['semana', 'dia'].includes(q.get('modo')) ? q.get('modo') : 'mes';
    const refQ = /^\d{4}-\d{2}-\d{2}$/.test(q.get('data') || '') ? deIso(q.get('data')) : null;
    const ref = refQ && !isNaN(refQ) ? refQ : new Date();
    const filtro = q.get('turma') || '';
    const aulas = db.aulas.filter(a => (!filtro || a.turmaId === filtro) && turmaVisivel(a.turmaId));
    const porDia = {};
    aulas.forEach(a => (porDia[a.data] = porDia[a.data] || []).push(a));
    Object.values(porDia).forEach(l => l.sort((x, y) => x.inicio.localeCompare(y.inicio)));
    const hoje = hojeIso();
    const link = (m, d) => `#/calendario?modo=${m}&data=${iso(d)}${filtro ? `&turma=${filtro}` : ''}`;
    const NOMES_MODO = { mes: ['Mês anterior', 'Próximo mês'], semana: ['Semana anterior', 'Próxima semana'], dia: ['Dia anterior', 'Próximo dia'] };

    let titulo, anterior, proximo, corpo;
    if (modo === 'mes') {
      const ini = new Date(ref.getFullYear(), ref.getMonth(), 1);
      titulo = `${MESES[ini.getMonth()][0].toUpperCase() + MESES[ini.getMonth()].slice(1)} de ${ini.getFullYear()}`;
      anterior = new Date(ini.getFullYear(), ini.getMonth() - 1, 1);
      proximo = new Date(ini.getFullYear(), ini.getMonth() + 1, 1);
      const inicioGrade = new Date(ini); inicioGrade.setDate(1 - ini.getDay());
      let celulas = '';
      for (let i = 0; i < 42; i++) {
        const d = new Date(inicioGrade); d.setDate(inicioGrade.getDate() + i);
        const di = iso(d); const lista = porDia[di] || [];
        const fora = d.getMonth() !== ini.getMonth();
        const fs = feriadosDia(di); const au = ausenciaDia(di);
        const folga = fs.some(f => F.SEM_AULA.includes(f.tipo));
        if (i % 7 === 0) celulas += '<tr>';
        celulas += `<td class="${fora ? 'fora' : ''} ${di === hoje ? 'hoje' : ''} ${folga ? 'dia-feriado' : ''} ${au ? 'dia-ausencia' : ''}">
          <div class="dia-num"><a href="${link('dia', d)}" aria-label="${dataLonga(di)}${fs.length ? `, ${fs.map(f => f.nome).join(', ')}` : ''}${au ? `, ${TIPOS_AUSENCIA[au.tipo]}` : ''}${lista.length ? `, ${lista.length} aula(s)` : ''}. Ver dia">${d.getDate()}</a></div>
          <div class="marcas">${marcadoresDia(di, true)}</div>
          ${lista.map(a => chipAula(a, true)).join('')}</td>`;
        if (i % 7 === 6) celulas += '</tr>';
      }
      corpo = `<div class="tabela-rolagem"><table class="cal-mes">
        <caption class="sr-only">Aulas de ${titulo}</caption>
        <thead><tr>${DIAS_CURTOS.map((d, i) => `<th scope="col"><abbr title="${DIAS[i]}">${d}</abbr></th>`).join('')}</tr></thead>
        <tbody>${celulas}</tbody></table></div>`;
    } else if (modo === 'semana') {
      const ini = new Date(ref); ini.setDate(ref.getDate() - ref.getDay());
      const fim = new Date(ini); fim.setDate(ini.getDate() + 6);
      titulo = `Semana de ${dataCurta(iso(ini))} a ${dataCurta(iso(fim))} de ${fim.getFullYear()}`;
      anterior = new Date(ini); anterior.setDate(ini.getDate() - 7);
      proximo = new Date(ini); proximo.setDate(ini.getDate() + 7);
      let cols = '';
      for (let i = 0; i < 7; i++) {
        const d = new Date(ini); d.setDate(ini.getDate() + i);
        const di = iso(d); const lista = porDia[di] || [];
        cols += `<section class="sem-dia ${di === hoje ? 'hoje' : ''} ${ausenciaDia(di) ? 'dia-ausencia' : ''}" aria-labelledby="sd-${i}">
          <h3 id="sd-${i}"><a href="${link('dia', d)}">${DIAS_CURTOS[i]} <span>${dataCurta(di)}</span></a>${di === hoje ? ' <em class="tag">hoje</em>' : ''}</h3>
          <div class="marcas">${marcadoresDia(di, false)}</div>
          ${lista.length ? lista.map(a => chipAula(a, false)).join('') : '<p class="vazio">Sem aulas</p>'}</section>`;
      }
      corpo = `<div class="cal-semana">${cols}</div>`;
    } else {
      const di = iso(ref); const lista = porDia[di] || [];
      titulo = dataLonga(di)[0].toUpperCase() + dataLonga(di).slice(1);
      anterior = new Date(ref); anterior.setDate(ref.getDate() - 1);
      proximo = new Date(ref); proximo.setDate(ref.getDate() + 1);
      const marcas = marcadoresDia(di, false);
      corpo = `<div class="cal-dia ${di === hoje ? 'hoje' : ''}">
        ${marcas ? `<div class="marcas marcas-grandes">${marcas}</div>` : ''}
        ${lista.length ? `<ol class="agenda-dia">${lista.map(a => {
          const t = turma(a.turmaId); const p = plano(a.planoId); const motivo = motivoSemAula(a);
          const pres = Object.values(a.frequencia).length;
          return `<li class="cartao item-dia cor-${t.cor} ${motivo ? 'afetada' : ''}">
            <div class="item-hora"><strong>${a.inicio}</strong><span>${a.fim}</span></div>
            <div class="item-corpo">
              <p class="sobretitulo"><span class="bolinha cor-${t.cor}" aria-hidden="true"></span>${esc(nomeTurma(t))} · ${esc(t.nivel)}</p>
              <h2><a href="#/aula/${a.id}">${esc(p ? p.titulo : 'Sem plano vinculado')}</a></h2>
              ${motivo ? `<p class="alerta-inline">Sem aula neste dia (${esc(motivo)}). Precisa remarcar.</p>` : ''}
              <div class="acoes">
                <a class="btn sec" href="#/frequencia?aula=${a.id}">${pres ? 'Frequência registrada' : 'Fazer chamada'}</a>
                <a class="btn sec" href="#/diario?aula=${a.id}">${a.diario ? 'Ver diário' : 'Preencher diário'}</a>
              </div>
            </div></li>`;
        }).join('')}</ol>` : '<p class="cartao vazio">Nenhuma aula neste dia.</p>'}
        <p><a class="btn ghost" href="#/agenda?inicio=${di}">+ Cadastrar folga ou férias neste dia</a></p>
      </div>`;
    }

    const proximas = aulasOrdenadas().filter(a => a.data >= hoje && (!filtro || a.turmaId === filtro) && turmaVisivel(a.turmaId) && !motivoSemAula(a)).slice(0, 4);
    const afetadas = aulasAfetadas().filter(a => (!filtro || a.turmaId === filtro) && turmaVisivel(a.turmaId));

    render('Calendário', `
      <div class="cab-pagina">
        <h1>Calendário</h1>
        <div class="acoes">
          <div class="segmentado" role="group" aria-label="Visualização">
            ${[['dia', 'Dia'], ['semana', 'Semana'], ['mes', 'Mês']].map(([m, r]) => `<a href="${link(m, ref)}" class="${modo === m ? 'ativo' : ''}" ${modo === m ? 'aria-current="true"' : ''}>${r}</a>`).join('')}
          </div>
          <label class="campo-inline">Turma
            <select id="filtro-turma">${optsTurma(filtro, true)}</select></label>
        </div>
      </div>
      ${afetadas.length ? `<div class="alerta" role="status"><strong>${afetadas.length} aula(s) caem em feriado, folga ou férias.</strong> <a href="#/agenda?ver=afetadas">Ver e remarcar</a></div>` : ''}
      <div class="cal-nav">
        <a class="btn sec" href="${link(modo, anterior)}" aria-label="${NOMES_MODO[modo][0]}">‹ Anterior</a>
        <h2 class="cal-titulo" aria-live="polite">${titulo}</h2>
        <a class="btn sec" href="${link(modo, proximo)}" aria-label="${NOMES_MODO[modo][1]}">Próximo ›</a>
        <a class="btn ghost" href="${link(modo, new Date())}">Hoje</a>
      </div>
      ${corpo}
      <p class="legenda" aria-hidden="true"><span class="marca-dia m-nacional">Feriado nacional</span><span class="marca-dia m-estadual">Feriado estadual (${ufAtual()})</span><span class="marca-dia m-escolar">Feriado escolar</span><span class="marca-dia m-facultativo">Ponto facultativo</span><span class="marca-dia m-comemorativa">Data comemorativa</span><span class="marca-dia m-ausencia">Folga ou férias</span> ${db.escolas.map(e => `<span><span class="esc-tag esc-${e.cor}">${esc(e.sigla)}</span> ${esc(e.nome)}</span>`).join(' ')} <a href="#/agenda">Alterar estado</a></p>
      <section class="cartao" aria-labelledby="prox-tit">
        <h2 id="prox-tit">Próximas aulas</h2>
        ${proximas.length ? `<ul class="lista-aulas">${proximas.map(a => {
          const t = turma(a.turmaId); const p = plano(a.planoId);
          return `<li><a href="#/aula/${a.id}"><span class="bolinha cor-${t.cor}" aria-hidden="true"></span>
            <strong>${dataLonga(a.data)}, ${a.inicio}</strong><span>${esc(nomeTurma(t))} · ${esc(p ? p.titulo : 'Sem plano')}</span></a></li>`;
        }).join('')}</ul>` : '<p>Nenhuma aula futura.</p>'}
      </section>`);

    document.getElementById('filtro-turma').addEventListener('change', e => {
      ir(`#/calendario?modo=${modo}&data=${iso(ref)}${e.target.value ? `&turma=${e.target.value}` : ''}`);
    });
  }

  /* ---------- aula ---------- */
  function formRemarcar(a) {
    return `<form class="form-remarcar" data-aula="${a.id}">
      <label class="campo-inline">Nova data <input type="date" name="data" required value="${a.data}"></label>
      <label class="campo-inline">Início <input type="time" name="inicio" required value="${a.inicio}"></label>
      <label class="campo-inline">Fim <input type="time" name="fim" required value="${a.fim}"></label>
      <button class="btn" type="submit">Remarcar</button>
    </form>`;
  }
  function ligarRemarcar(depois) {
    main.querySelectorAll('.form-remarcar').forEach(f => f.addEventListener('submit', e => {
      e.preventDefault();
      const a = aula(f.dataset.aula);
      if (!f.data.value || !f.inicio.value || !f.fim.value) { toast('Preencha data, início e fim.'); return; }
      if (f.fim.value <= f.inicio.value) { toast('O horário de fim precisa ser depois do início.'); f.fim.focus(); return; }
      if (f.data.value < hojeIso()) { toast('Escolha uma data a partir de hoje.'); f.data.focus(); return; }
      const choque = db.aulas.find(x => x.id !== a.id && x.turmaId === a.turmaId && x.data === f.data.value && x.inicio < f.fim.value && f.inicio.value < x.fim);
      if (choque) { toast(`Essa turma já tem aula das ${choque.inicio} às ${choque.fim} nesse dia.`); return; }
      if (!a.remarcadaDe) a.remarcadaDe = a.data;
      a.data = f.data.value; a.inicio = f.inicio.value; a.fim = f.fim.value;
      salvar();
      const m = motivoSemAula(a);
      toast(m ? `Aula remarcada, mas a nova data também cai em: ${m}.` : `Aula remarcada para ${dataLonga(a.data)}, ${a.inicio}.`);
      depois(a);
    }));
  }
  function ligarReorganizar(depois) {
    main.querySelectorAll('.btn-reorg').forEach(b => b.addEventListener('click', () => {
      const sobra = reorganizar(b.dataset.turma, b.dataset.data);
      toast(sobra ? `Cronograma reorganizado. ${sobra} plano(s) ficaram sem aula no período do calendário; vincule-os depois pela tela da aula.` : 'Cronograma reorganizado: os planos seguem na ordem, pulando os dias sem aula.');
      depois();
    }));
  }

  function viewAula(id) {
    marcarNav('calendario');
    const a = aula(id);
    if (!a) return naoEncontrado();
    const t = turma(a.turmaId); const p = plano(a.planoId);
    const pres = t.alunos.filter(al => a.frequencia[al.id] === 'P').length;
    const faltas = t.alunos.filter(al => a.frequencia[al.id] === 'F').length;
    const motivo = motivoSemAula(a);
    render('Aula', `
      <nav aria-label="Trilha" class="trilha"><a href="#/calendario?modo=dia&data=${a.data}">Calendário</a> › Aula</nav>
      <div class="cab-pagina"><div>
        <p class="sobretitulo"><span class="bolinha cor-${t.cor}" aria-hidden="true"></span>${esc(nomeTurma(t))} · ${esc(t.nivel)}</p>
        <h1>${dataLonga(a.data)}</h1>
        <p class="meta">${a.inicio} às ${a.fim}${a.remarcadaDe ? ` · remarcada (era ${dataCurta(a.remarcadaDe)})` : ''}</p></div>
      </div>
      ${motivo ? `<section class="alerta" aria-labelledby="al-tit">
        <h2 id="al-tit">Esta aula cai em dia sem aula</h2>
        <p>${esc(motivo)}. Remarque a aula ou reorganize o cronograma da turma: os planos seguintes avançam para as próximas aulas válidas.</p>
        ${formRemarcar(a)}
        <button class="btn sec btn-reorg" type="button" data-turma="${t.id}" data-data="${a.data}">Reorganizar cronograma da turma a partir daqui</button>
      </section>` : `<details class="cartao"><summary>Remarcar esta aula</summary>${formRemarcar(a)}</details>`}
      <div class="grade-2">
        <section class="cartao" aria-labelledby="ap">
          <h2 id="ap">Plano de aula</h2>
          <label class="campo">Plano vinculado
            <select id="sel-plano"><option value="">Sem plano</option>
              ${db.planos.filter(x => x.turmaId === t.id).map(x => `<option value="${x.id}" ${x.id === a.planoId ? 'selected' : ''}>${esc(x.titulo)}</option>`).join('')}
            </select></label>
          ${p ? `<p><strong>Objetivo:</strong> ${esc(p.objetivo)}</p>
            <div class="miniaturas pequenas">${p.slides.slice(0, 3).map(s => `<img src="${s.src}" alt="Miniatura do slide: ${esc(s.titulo)}">`).join('')}</div>
            <a class="btn" href="#/plano/${p.id}">Abrir plano completo</a>` : '<p>Nenhum plano vinculado.</p>'}
        </section>
        <section class="cartao" aria-labelledby="af">
          <h2 id="af">Frequência</h2>
          <p>${pres + faltas ? `${pres} presentes e ${faltas} faltas de ${t.alunos.length} alunos.` : 'Chamada ainda não registrada.'}</p>
          <a class="btn" href="#/frequencia?aula=${a.id}">${pres + faltas ? 'Ver ou editar chamada' : 'Fazer chamada'}</a>
        </section>
        <section class="cartao" aria-labelledby="ad">
          <h2 id="ad">Diário de aula</h2>
          ${a.diario ? `<p><strong>Conteúdo cumprido:</strong> ${CUMPRIDO[a.diario.cumprido]} · <strong>Turma absorveu:</strong> ${ABSORVEU[a.diario.absorveu]}</p>
            <p>${esc(a.diario.notas) || '<em>Sem anotações.</em>'}</p>` : '<p>Diário ainda não preenchido.</p>'}
          <a class="btn" href="#/diario?aula=${a.id}">${a.diario ? 'Editar diário' : 'Preencher diário'}</a>
        </section>
      </div>`);
    document.getElementById('sel-plano').addEventListener('change', e => {
      a.planoId = e.target.value || null; salvar(); toast('Plano da aula atualizado.'); viewAula(id);
    });
    ligarRemarcar(x => viewAula(x.id));
    ligarReorganizar(() => viewAula(id));
  }

  /* ---------- folgas, férias e feriados ---------- */
  function viewAgenda(q) {
    marcarNav('agenda');
    const hoje = hojeIso();
    const ano = Number(q.get('ano')) || new Date().getFullYear();
    const inicio = q.get('inicio') || '';
    const ausencias = [...db.ausencias].sort((x, y) => x.inicio.localeCompare(y.inicio));
    const afetadas = aulasAfetadas().filter(a => turmaVisivel(a.turmaId));
    const feriados = F.doAno(ano, ufAtual());
    const turmasAfetadas = [...new Set(afetadas.map(a => a.turmaId))];
    render('Folgas e feriados', `
      <div class="cab-pagina"><h1>Folgas, férias e feriados</h1></div>
      <div class="grade-2">
        <form id="f-ausencia" class="cartao" aria-labelledby="fa-tit">
          <h2 id="fa-tit">Cadastrar folga ou férias</h2>
          <label class="campo">Tipo <select name="tipo">${Object.entries(TIPOS_AUSENCIA).map(([k, r]) => `<option value="${k}">${r}</option>`).join('')}</select></label>
          <div class="linha">
            <label class="campo">Início <input type="date" name="inicio" required value="${inicio}"></label>
            <label class="campo">Fim <input type="date" name="fim" required value="${inicio}"></label>
          </div>
          <label class="campo">Descrição (opcional) <input name="descricao" placeholder="Ex.: consulta médica, férias de julho"></label>
          <p class="erro" id="erro-aus" role="alert"></p>
          <button class="btn" type="submit">Adicionar à agenda</button>
        </form>
        <section class="cartao" aria-labelledby="la-tit">
          <h2 id="la-tit">Folgas e férias cadastradas</h2>
          <p class="fixas"><strong>Férias escolares</strong> · janeiro e julho inteiros, todo ano<br><span class="meta">Sem aulas nesses meses. Aulas que caírem neles entram na lista para remarcar.</span></p>
          ${ausencias.length ? `<ul class="lista-ausencias">${ausencias.map(x => {
            const n = db.aulas.filter(a => a.data >= x.inicio && a.data <= x.fim).length;
            return `<li><div><strong>${TIPOS_AUSENCIA[x.tipo]}</strong>${x.descricao ? ` · ${esc(x.descricao)}` : ''}<br>
              <span class="meta">${x.inicio === x.fim ? dataLonga(x.inicio) : `${dataCurta(x.inicio)}/${x.inicio.slice(0, 4)} a ${dataCurta(x.fim)}/${x.fim.slice(0, 4)}`} · ${n} aula(s) no período</span></div>
              <button class="btn ghost rem-aus" type="button" data-id="${x.id}" aria-label="Remover ${TIPOS_AUSENCIA[x.tipo]} de ${dataCurta(x.inicio)}">Remover</button></li>`;
          }).join('')}</ul>` : '<p>Nenhuma folga ou férias cadastrada.</p>'}
        </section>
      </div>

      <section class="cartao" id="afetadas" aria-labelledby="af-tit">
        <h2 id="af-tit">Aulas para remarcar</h2>
        ${afetadas.length ? `<p>Estas aulas futuras caem em feriado, folga ou férias. Remarque cada uma ou reorganize o cronograma da turma, e os planos avançam para as próximas aulas válidas.</p>
          <div class="acoes">${turmasAfetadas.map(tid => `<button class="btn sec btn-reorg" type="button" data-turma="${tid}" data-data="${hoje}">Reorganizar ${esc(turma(tid).nome)} · ${esc(escola(turma(tid).escolaId).curto)}</button>`).join('')}</div>
          <ul class="lista-afetadas">${afetadas.map(a => {
            const t = turma(a.turmaId);
            return `<li><div><span class="bolinha cor-${t.cor}" aria-hidden="true"></span> <a href="#/aula/${a.id}"><strong>${dataLonga(a.data)}, ${a.inicio}</strong></a> · ${esc(nomeTurma(t))}<br>
              <span class="meta">${esc(motivoSemAula(a))}</span></div>
              <details><summary>Remarcar</summary>${formRemarcar(a)}</details></li>`;
          }).join('')}</ul>` : '<p>Nenhuma aula futura cai em feriado, folga ou férias.</p>'}
      </section>

      <section class="cartao" aria-labelledby="fer-tit">
        <div class="cab-pagina"><h2 id="fer-tit">Feriados de ${ano}</h2>
          <div class="acoes">
            <label class="campo-inline">Estado <select id="sel-uf">${Object.entries(F.UFS).map(([s, n]) => `<option value="${s}" ${s === ufAtual() ? 'selected' : ''}>${n} (${s})</option>`).join('')}</select></label>
            <a class="btn ghost" href="#/agenda?ano=${ano - 1}" aria-label="Ano anterior">‹ ${ano - 1}</a>
            <a class="btn ghost" href="#/agenda?ano=${ano + 1}" aria-label="Próximo ano">${ano + 1} ›</a>
          </div></div>
        <p class="dica">Feriados nacionais e datas da educação aparecem sempre. Os estaduais seguem o estado escolhido, que fica salvo. Feriados nacionais, estaduais e escolares contam como dia sem aula; pontos facultativos e datas comemorativas só aparecem no calendário.</p>
        <table class="tabela-feriados">
          <caption class="sr-only">Feriados de ${ano} para ${F.UFS[ufAtual()]}</caption>
          <thead><tr><th scope="col">Data</th><th scope="col">Nome</th><th scope="col">Tipo</th></tr></thead>
          <tbody>${feriados.map(f => `<tr class="${f.data < hoje ? 'passado' : ''}"><td>${dataCurta(f.data)} <small>${DIAS_CURTOS[deIso(f.data).getDay()]}</small></td><th scope="row">${esc(f.nome)}</th><td><span class="marca-dia m-${f.tipo}">${F.TIPOS[f.tipo]}</span></td></tr>`).join('')}</tbody>
        </table>
      </section>`);

    document.getElementById('sel-uf').addEventListener('change', e => {
      db.config.uf = e.target.value; salvar(); toast(`Feriados estaduais de ${F.UFS[e.target.value]} aplicados.`); viewAgenda(q);
    });
    document.getElementById('f-ausencia').addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target; const err = document.getElementById('erro-aus');
      if (!f.inicio.value || !f.fim.value) { err.textContent = 'Informe a data de início e a de fim.'; return; }
      if (f.fim.value < f.inicio.value) { err.textContent = 'A data de fim precisa ser igual ou depois do início.'; f.fim.focus(); return; }
      db.ausencias.push({ id: 'aus' + Date.now(), tipo: f.tipo.value, inicio: f.inicio.value, fim: f.fim.value, descricao: f.descricao.value.trim() });
      salvar();
      const n = db.aulas.filter(a => a.data >= f.inicio.value && a.data <= f.fim.value && !a.diario).length;
      toast(n ? `${TIPOS_AUSENCIA[f.tipo.value]} cadastrada. ${n} aula(s) no período ficaram para remarcar.` : `${TIPOS_AUSENCIA[f.tipo.value]} cadastrada.`);
      ir('#/agenda');
      viewAgenda(new URLSearchParams());
    });
    main.querySelectorAll('.rem-aus').forEach(b => b.addEventListener('click', () => {
      db.ausencias = db.ausencias.filter(x => x.id !== b.dataset.id); salvar(); toast('Removida da agenda.'); viewAgenda(q);
    }));
    ligarRemarcar(() => viewAgenda(q));
    ligarReorganizar(() => viewAgenda(q));
    if (q.get('ver') === 'afetadas') { const s = document.getElementById('afetadas'); s.setAttribute('tabindex', '-1'); s.scrollIntoView(); s.focus({ preventScroll: true }); }
  }

  /* ---------- planos ---------- */
  function viewPlanos(q) {
    marcarNav('planos');
    const filtro = q.get('turma') || '';
    const busca = (q.get('busca') || '').toLowerCase();
    const lista = db.planos.filter(p => (!filtro || p.turmaId === filtro) && turmaVisivel(p.turmaId) && (!busca || (p.titulo + p.conteudo + (p.bncc || []).join(' ')).toLowerCase().includes(busca)));
    render('Planos de aula', `
      <div class="cab-pagina">
        <h1>Planos de aula</h1>
        <a class="btn" href="#/plano/novo${filtro ? `?turma=${filtro}` : ''}">+ Novo plano</a>
      </div>
      <form class="filtros" id="f-planos" role="search">
        <label class="campo-inline">Turma <select name="turma">${optsTurma(filtro, true)}</select></label>
        <label class="campo-inline">Buscar <input type="search" name="busca" value="${esc(q.get('busca') || '')}" placeholder="título, conteúdo ou código BNCC"></label>
        <button class="btn sec" type="submit">Filtrar</button>
      </form>
      <p class="sr-only" aria-live="polite">${lista.length} plano(s) encontrado(s)</p>
      <ul class="grade-cartoes">
        ${lista.map(p => {
          const t = turma(p.turmaId);
          const usos = db.aulas.filter(a => a.planoId === p.id).length;
          return `<li class="cartao plano-card">
            <img class="capa" src="${p.slides[0] ? p.slides[0].src : PlanAulaDados.slideSrc(1, 1)}" alt="">
            <p class="sobretitulo"><span class="bolinha cor-${t.cor}" aria-hidden="true"></span>${esc(nomeTurma(t))}</p>
            <h2><a href="#/plano/${p.id}">${esc(p.titulo)}</a></h2>
            <p class="meta">${p.duracao} min · ${p.slides.length} slides · usado em ${usos} aula(s)</p>
            ${(p.bncc || []).length ? `<p class="codigos">${p.bncc.join(' · ')}</p>` : ''}
          </li>`;
        }).join('') || '<li><p>Nenhum plano encontrado.</p></li>'}
      </ul>`);
    document.getElementById('f-planos').addEventListener('submit', e => {
      e.preventDefault();
      const f = new FormData(e.target); const p = new URLSearchParams();
      if (f.get('turma')) p.set('turma', f.get('turma'));
      if (f.get('busca')) p.set('busca', f.get('busca'));
      ir(`#/planos?${p}`);
    });
  }

  const CAMPOS = [
    ['objetivo', 'Objetivo'], ['conteudo', 'Conteúdo'], ['metodologia', 'Metodologia'],
    ['recursos', 'Recursos'], ['avaliacao', 'Avaliação']
  ];

  function viewPlano(id) {
    marcarNav('planos');
    const p = plano(id);
    if (!p) return naoEncontrado();
    const t = turma(p.turmaId);
    const proximas = aulasOrdenadas().filter(a => a.planoId === p.id && a.data >= hojeIso()).slice(0, 3);
    render(p.titulo, `
      <nav aria-label="Trilha" class="trilha"><a href="#/planos">Planos de aula</a> › ${esc(p.titulo)}</nav>
      <div class="cab-pagina"><div>
        <p class="sobretitulo"><span class="bolinha cor-${t.cor}" aria-hidden="true"></span>${esc(nomeTurma(t))} · ${esc(t.nivel)}</p>
        <h1>${esc(p.titulo)}</h1>
        <p class="meta">Duração: ${p.duracao} minutos${(() => { const irmaos = db.planos.filter(x => x.id !== p.id && (x.copiaDe === p.id || x.id === p.copiaDe || (p.copiaDe && x.copiaDe === p.copiaDe))); return irmaos.length ? ` · também usado em ${irmaos.map(x => `<a href="#/plano/${x.id}">${esc(turma(x.turmaId).nome)} · ${esc(escola(turma(x.turmaId).escolaId).curto)}</a>`).join(', ')}` : ''; })()}</p></div>
        <div class="acoes"><a class="btn" href="#/plano/${p.id}/editar">Editar plano</a>
        <button class="btn sec" type="button" id="duplicar">Duplicar</button></div>
      </div>
      <details class="cartao copiar"><summary>Copiar este plano para outra turma ou escola</summary>
        <form id="f-copiar" class="form-remarcar">
          <label class="campo-inline">Destino <select name="turma">${optsTurma((db.turmas.find(x => x.escolaId !== t.escolaId && x.nome.slice(0, 2) === t.nome.slice(0, 2)) || db.turmas.find(x => x.id !== p.turmaId))?.id || '', false, true).replace(`value="${p.turmaId}"`, `value="${p.turmaId}" disabled`)}</select></label>
          <label class="lembrar"><input type="checkbox" name="vincular" checked> Usar nas próximas aulas sem plano da turma de destino</label>
          <button class="btn" type="submit">Copiar plano</button>
        </form>
      </details>
      <div class="grade-plano">
        <div>
          ${(p.bncc || []).length ? `<section class="cartao campo-plano"><h2>Habilidades da BNCC</h2><ul class="lista-bncc">${p.bncc.map(c => `<li><strong>${c}</strong> ${esc(PlanAulaDados.BNCC[c] || '')}</li>`).join('')}</ul></section>` : ''}
          ${CAMPOS.map(([k, r]) => `<section class="cartao campo-plano"><h2>${r}</h2><p>${esc(p[k]) || '<em>Não preenchido.</em>'}</p></section>`).join('')}
        </div>
        <aside>
          <section class="cartao" aria-labelledby="sl">
            <h2 id="sl">Slides anexados</h2>
            ${p.pdf ? `<p class="acoes"><button type="button" class="btn sec" id="abrir-pdf">Abrir apresentação (PDF)</button>${p.pdf.startsWith('idb:') ? '' : `<a class="btn ghost" href="${p.pdf}" download>Baixar</a>`}</p>` : ''}
            ${p.arquivo ? `<p class="meta">Arquivo: ${esc(p.arquivo)}</p>` : ''}
            ${p.slides.length ? `<ul class="miniaturas">${p.slides.map((s, i) => `<li><button type="button" class="mini" data-i="${i}" aria-label="Ampliar slide ${i + 1}: ${esc(s.titulo)}">
              <img src="${s.src}" alt=""><span>${i + 1}. ${esc(s.titulo)}</span></button></li>`).join('')}</ul>` : '<p>Nenhum slide anexado.</p>'}
          </section>
          <section class="cartao" aria-labelledby="pa">
            <h2 id="pa">Próximas aulas com este plano</h2>
            ${proximas.length ? `<ul class="lista-simples">${proximas.map(a => `<li><a href="#/aula/${a.id}">${dataLonga(a.data)}, ${a.inicio}</a></li>`).join('')}</ul>` : '<p>Nenhuma aula futura.</p>'}
          </section>
        </aside>
      </div>
      <dialog id="visor" aria-labelledby="visor-tit">
        <div class="visor-cab"><h2 id="visor-tit"></h2><button type="button" class="btn ghost" id="visor-fechar">Fechar</button></div>
        <img id="visor-img" alt="">
        <div class="visor-nav"><button type="button" class="btn sec" id="visor-ant">‹ Anterior</button><button type="button" class="btn sec" id="visor-prox">Próximo ›</button></div>
      </dialog>`);

    const bPdf = document.getElementById('abrir-pdf'); if (bPdf) bPdf.onclick = () => abrirPdf(p);
    const visor = document.getElementById('visor'); let atual = 0;
    const mostrar = i => {
      atual = (i + p.slides.length) % p.slides.length; const s = p.slides[atual];
      document.getElementById('visor-tit').textContent = `Slide ${atual + 1} de ${p.slides.length}: ${s.titulo}`;
      const img = document.getElementById('visor-img'); img.src = s.src; img.alt = `Slide ${atual + 1}: ${s.titulo}`;
    };
    main.querySelectorAll('.mini').forEach(b => b.addEventListener('click', () => { mostrar(+b.dataset.i); visor.showModal(); }));
    document.getElementById('visor-fechar').onclick = () => visor.close();
    document.getElementById('visor-ant').onclick = () => mostrar(atual - 1);
    document.getElementById('visor-prox').onclick = () => mostrar(atual + 1);
    visor.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') mostrar(atual - 1); if (e.key === 'ArrowRight') mostrar(atual + 1); });
    document.getElementById('f-copiar').addEventListener('submit', e => {
      e.preventDefault();
      const destino = turma(e.target.turma.value);
      const novo = { ...JSON.parse(JSON.stringify(p)), id: 'p' + Date.now(), turmaId: destino.id, copiaDe: p.id };
      db.planos.push(novo);
      let n = 0; let vinculada = null;
      if (e.target.vincular.checked) {
        aulasOrdenadas().filter(a => a.turmaId === destino.id && a.data >= hojeIso() && !a.planoId && !motivoSemAula(a)).slice(0, 1).forEach(a => { a.planoId = novo.id; vinculada = a; n++; });
      }
      if (!salvar()) { db.planos.pop(); if (vinculada) vinculada.planoId = null; return; }
      if (true) { toast(`Plano copiado para ${destino.nome} · ${escola(destino.escolaId).curto}${n ? ' e vinculado à próxima aula sem plano' : ''}.`); ir(`#/plano/${novo.id}`); }
    });
    document.getElementById('duplicar').onclick = () => {
      const novo = JSON.parse(JSON.stringify(p)); novo.id = 'p' + Date.now(); novo.titulo += ' (cópia)';
      db.planos.push(novo); if (!salvar()) { db.planos.pop(); return; } toast('Plano duplicado.'); ir(`#/plano/${novo.id}/editar`);
    };
  }

  function viewEditarPlano(id, q) {
    marcarNav('planos');
    const novo = id === 'novo';
    const base = novo ? { id: 'p' + Date.now(), turmaId: q.get('turma') || turmasVis()[0].id, titulo: '', duracao: 50, bncc: [], objetivo: '', conteudo: '', metodologia: '', recursos: '', avaliacao: '', arquivo: '', pdf: '', slides: [] } : plano(id);
    if (!base) return naoEncontrado();
    const p = JSON.parse(JSON.stringify(base));
    render(novo ? 'Novo plano' : 'Editar plano', `
      <nav aria-label="Trilha" class="trilha"><a href="#/planos">Planos de aula</a> › ${novo ? 'Novo plano' : `<a href="#/plano/${p.id}">${esc(p.titulo)}</a> › Editar`}</nav>
      <div class="cab-pagina"><h1>${novo ? 'Novo plano de aula' : 'Editar plano de aula'}</h1>
        <button type="button" class="btn ia-btn" id="sugerir" aria-describedby="sug-desc"><span aria-hidden="true">✦</span> Sugerir com IA</button>
      </div>
      <p id="sug-desc" class="dica">Opcional. O assistente sugere objetivo, conteúdo, metodologia, recursos, avaliação e habilidades da BNCC a partir do título; você revisa antes de salvar.</p>
      <form id="f-plano" class="form-plano" novalidate>
        <div class="linha">
          <label class="campo cresce"><span>Título <span class="obrig" aria-hidden="true">*</span></span>
            <input name="titulo" required aria-required="true" value="${esc(p.titulo)}" aria-describedby="erro-titulo">
            <span class="erro" id="erro-titulo"></span></label>
          <label class="campo">Escola e turma <select name="turmaId">${optsTurma(p.turmaId, false, true)}</select></label>
          <label class="campo curto">Duração (min) <input name="duracao" type="number" min="10" max="300" step="5" value="${p.duracao}"></label>
        </div>
        <details class="campo bncc-sel">
          <summary>Habilidades da BNCC (<span id="n-bncc">${(p.bncc || []).length}</span> selecionadas)</summary>
          <fieldset><legend class="sr-only">Habilidades de Computação do Ensino Médio</legend>
          ${Object.entries(PlanAulaDados.BNCC).map(([c, txt]) => `<label class="op-bncc"><input type="checkbox" name="bncc" value="${c}" ${(p.bncc || []).includes(c) ? 'checked' : ''}> <span><strong>${c}</strong> ${esc(txt)}</span></label>`).join('')}
          </fieldset>
        </details>
        ${CAMPOS.map(([k, r]) => `<label class="campo">${r}<textarea name="${k}" rows="3">${esc(p[k])}</textarea></label>`).join('')}
        <fieldset class="campo anexos">
          <legend>Slides</legend>
          <p class="dica">Anexe o PDF da apresentação ou imagens dos slides. Cada página vira uma miniatura no plano. Para PowerPoint, exporte como PDF.</p>
          <label class="btn sec arquivo">Anexar arquivo (PDF ou imagens)
            <input type="file" id="arq" accept=".pdf,image/*" multiple class="sr-only"></label>
          <p class="meta" id="status-anexo" role="status" aria-live="polite"></p>
          <ul class="miniaturas editaveis" id="lista-slides"></ul>
          <button type="button" class="btn ghost" id="limpar-slides">Remover todos os slides</button>
        </fieldset>
        <div class="acoes-form">
          <button class="btn" type="submit">Salvar plano</button>
          <a class="btn ghost" href="${novo ? '#/planos' : `#/plano/${p.id}`}">Cancelar</a>
          ${novo ? '' : '<button class="btn perigo" type="button" id="excluir">Excluir plano</button>'}
        </div>
      </form>`);

    main.querySelector('.bncc-sel').addEventListener('change', () => {
      document.getElementById('n-bncc').textContent = main.querySelectorAll('input[name="bncc"]:checked').length;
    });
    const lista = document.getElementById('lista-slides');
    const desenharSlides = () => {
      lista.innerHTML = p.slides.map((s, i) => `<li><img src="${s.src}" alt=""><span>${i + 1}. ${esc(s.titulo)}</span>
        <button type="button" class="btn ghost mini-rem" data-i="${i}" aria-label="Remover slide ${i + 1}: ${esc(s.titulo)}">Remover</button></li>`).join('') ||
        '<li class="vazio">Nenhum slide anexado.</li>';
      lista.querySelectorAll('.mini-rem').forEach(b => b.onclick = () => { p.slides.splice(+b.dataset.i, 1); desenharSlides(); toast('Slide removido.'); });
    };
    desenharSlides();
    document.getElementById('limpar-slides').onclick = () => { p.slides = []; p.pdf = ''; p.arquivo = ''; desenharSlides(); toast('Slides removidos.'); };

    document.getElementById('arq').addEventListener('change', async e => {
      const files = [...e.target.files]; e.target.value = '';
      const status = document.getElementById('status-anexo');
      for (const f of files) {
        try {
          if (f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')) {
            status.textContent = `Lendo ${f.name}…`;
            const { paginas, total } = await paginasDoPdf(f);
            const chave = `${p.id}-${Date.now()}`;
            await IDB.guardar(chave, f);
            p.pdf = 'idb:' + chave; p.arquivo = f.name;
            paginas.forEach((src, i) => p.slides.push({ src, titulo: `${f.name}, página ${i + 1}` }));
            status.textContent = total > paginas.length ? `${f.name}: mostrando as ${paginas.length} primeiras de ${total} páginas.` : `${f.name}: ${total} página(s) anexada(s).`;
          } else if (f.type.startsWith('image/')) {
            p.slides.push({ src: await imagemReduzida(f), titulo: f.name });
            status.textContent = `${f.name} anexada.`;
          } else {
            status.textContent = `${f.name}: formato não aceito. Use PDF ou imagem (para PowerPoint, exporte como PDF).`;
          }
        } catch (err) {
          status.textContent = `Não foi possível ler ${f.name}. O arquivo pode estar protegido ou corrompido.`;
        }
      }
      desenharSlides();
    });

    document.getElementById('sugerir').addEventListener('click', () => {
      const f = document.getElementById('f-plano');
      abrirAssistente('plano', {
        turmaId: f.turmaId.value, tema: f.titulo.value.trim(),
        aplicar: s => {
          let n = 0;
          if (!f.titulo.value.trim()) f.titulo.value = s.titulo;
          f.turmaId.value = s.turmaId;
          CAMPOS.forEach(([k]) => { if (!f[k].value.trim()) { f[k].value = s[k]; n++; } });
          s.bncc.forEach(c => { const cb = f.querySelector(`input[name="bncc"][value="${c}"]`); if (cb) cb.checked = true; });
          document.getElementById('n-bncc').textContent = f.querySelectorAll('input[name="bncc"]:checked').length;
          toast(n ? `Sugestão aplicada em ${n} campo(s) vazio(s). Revise antes de salvar.` : 'Campos já preenchidos; habilidades da BNCC marcadas.');
        }
      });
    });

    document.getElementById('f-plano').addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target; const err = document.getElementById('erro-titulo');
      if (!f.titulo.value.trim()) {
        err.textContent = 'Informe um título para o plano.'; f.titulo.setAttribute('aria-invalid', 'true'); f.titulo.focus(); return;
      }
      ['titulo', 'turmaId', ...CAMPOS.map(c => c[0])].forEach(k => { p[k] = f[k].value.trim(); });
      p.duracao = Number(f.duracao.value) || 50;
      p.bncc = [...f.querySelectorAll('input[name="bncc"]:checked')].map(x => x.value);
      const antes = db.planos.slice();
      const i = db.planos.findIndex(x => x.id === p.id);
      if (i >= 0) db.planos[i] = p; else db.planos.push(p);
      if (!salvar()) { db.planos = antes; return; }
      if (true) { toast('Plano salvo.'); ir(`#/plano/${p.id}`); }
    });

    const ex = document.getElementById('excluir');
    if (ex) ex.addEventListener('click', () => {
      if (db.aulas.some(a => a.planoId === p.id)) { toast('Este plano está vinculado a aulas. Troque o plano dessas aulas antes de excluir.'); return; }
      db.planos = db.planos.filter(x => x.id !== p.id); salvar(); toast('Plano excluído.'); ir('#/planos');
    });
  }

  /* ---------- seletor de aula (frequência e diário) ---------- */
  function aulaPadrao() {
    const hoje = hojeIso(); const ord = aulasOrdenadas().filter(a => turmaVisivel(a.turmaId));
    return ord.filter(a => a.data <= hoje).pop() || ord[0];
  }
  function seletorAula(a, destino) {
    const t = turma(a.turmaId);
    const daTurma = aulasOrdenadas().filter(x => x.turmaId === t.id);
    return `<form class="filtros" id="f-sel">
      <label class="campo-inline">Turma <select name="turma">${optsTurma(t.id, false, !turmaVisivel(t.id))}</select></label>
      <label class="campo-inline">Aula <select name="aula">${daTurma.map(x => `<option value="${x.id}" ${x.id === a.id ? 'selected' : ''}>${dataCurta(x.data)} (${DIAS_CURTOS[deIso(x.data).getDay()]}) ${x.inicio}</option>`).join('')}</select></label>
    </form>`;
  }
  function ligarSeletor(destino) {
    const f = document.getElementById('f-sel');
    f.turma.addEventListener('change', () => {
      const hoje = hojeIso();
      const l = aulasOrdenadas().filter(x => x.turmaId === f.turma.value);
      const alvo = l.filter(x => x.data <= hoje).pop() || l[0];
      ir(`#/${destino}?aula=${alvo.id}`);
    });
    f.aula.addEventListener('change', () => ir(`#/${destino}?aula=${f.aula.value}`));
  }

  /* ---------- frequência ---------- */
  function viewFrequencia(q) {
    marcarNav('frequencia');
    const a = aula(q.get('aula')) || aulaPadrao();
    const t = turma(a.turmaId);
    const cont = () => {
      const p = t.alunos.filter(al => a.frequencia[al.id] === 'P').length;
      const f = t.alunos.filter(al => a.frequencia[al.id] === 'F').length;
      return `${p} presentes · ${f} faltas · ${t.alunos.length - p - f} sem registro`;
    };
    render('Frequência', `
      <div class="cab-pagina"><h1>Lista de frequência</h1>
        <div class="acoes"><button class="btn ia-btn" type="button" id="ia-freq"><span aria-hidden="true">✦</span> Analisar com IA</button><button class="btn sec" type="button" id="exportar">Exportar CSV</button></div></div>
      ${seletorAula(a)}
      <p class="sobretitulo"><span class="bolinha cor-${t.cor}" aria-hidden="true"></span>${esc(nomeTurma(t))} · ${dataLonga(a.data)}, ${a.inicio} · <a href="#/aula/${a.id}">ver aula</a></p>
      <div class="barra-freq">
        <p id="contagem" aria-live="polite">${cont()}</p>
        <button class="btn ghost" type="button" id="todos-p">Marcar todos presentes</button>
      </div>
      <form id="f-freq">
        <table class="tabela-freq">
          <caption class="sr-only">Frequência da turma ${esc(nomeTurma(t))} em ${dataLonga(a.data)}</caption>
          <thead><tr><th scope="col">Nº</th><th scope="col">Aluno(a)</th><th scope="col">Situação</th></tr></thead>
          <tbody>${t.alunos.map((al, i) => `<tr>
            <td>${i + 1}</td>
            <th scope="row"><span id="nm-${al.id}">${esc(al.nome)}</span><br><small>Matrícula ${al.matricula}</small></th>
            <td><fieldset class="pf" aria-labelledby="nm-${al.id}">
              <label class="op-p"><input type="radio" name="${al.id}" value="P" ${a.frequencia[al.id] === 'P' ? 'checked' : ''}> Presente</label>
              <label class="op-f"><input type="radio" name="${al.id}" value="F" ${a.frequencia[al.id] === 'F' ? 'checked' : ''}> Falta</label>
            </fieldset></td></tr>`).join('')}</tbody>
        </table>
      </form>
      <p class="dica">As marcações são salvas automaticamente neste navegador. O CSV usa ponto e vírgula e codificação UTF-8, para importar depois no sistema da rede de ensino.</p>`);
    ligarSeletor('frequencia');
    document.getElementById('ia-freq').onclick = () => abrirAssistente('frequencia', { turmaId: t.id });
    const f = document.getElementById('f-freq');
    f.addEventListener('change', e => {
      a.frequencia[e.target.name] = e.target.value; salvar();
      document.getElementById('contagem').textContent = cont();
    });
    document.getElementById('todos-p').onclick = () => {
      t.alunos.forEach(al => { a.frequencia[al.id] = 'P'; f.querySelector(`input[name="${al.id}"][value="P"]`).checked = true; });
      salvar(); document.getElementById('contagem').textContent = cont(); toast('Todos marcados como presentes.');
    };
    document.getElementById('exportar').onclick = () => exportarCSV(a, t);
  }

  function exportarCSV(a, t) {
    const e = escola(t.escolaId);
    const linhas = [['escola', 'matricula', 'nome', 'turma', 'disciplina', 'data', 'horario', 'situacao']];
    t.alunos.forEach(al => {
      const s = a.frequencia[al.id];
      linhas.push([e.nome, al.matricula, al.nome, t.nome, t.disciplina, a.data, `${a.inicio}-${a.fim}`, s === 'P' ? 'PRESENTE' : s === 'F' ? 'FALTA' : '']);
    });
    const csv = '﻿' + linhas.map(l => l.map(c => { c = /^[=+\-@]/.test(c) ? `'${c}` : c; return /[;"\r\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c; }).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const el = document.createElement('a');
    el.href = url; el.download = `frequencia_${e.curto}_${t.nome}_${a.data}.csv`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/º/g, 'o').replace(/[^\w.\-]+/g, '-').toLowerCase();
    document.body.appendChild(el); el.click(); el.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Arquivo CSV gerado.');
  }

  /* ---------- diário ---------- */
  function viewDiario(q) {
    marcarNav('diario');
    const a = aula(q.get('aula')) || aulaPadrao();
    const t = turma(a.turmaId); const p = plano(a.planoId);
    const d = a.diario || { cumprido: '', absorveu: '', notas: '' };
    const recentes = aulasOrdenadas().filter(x => x.diario && x.turmaId === t.id).reverse().slice(0, 6);
    const radios = (nome, mapa, val) => Object.entries(mapa).map(([k, r]) =>
      `<label class="opcao"><input type="radio" name="${nome}" value="${k}" ${val === k ? 'checked' : ''}> ${r}</label>`).join('');
    render('Diário de aula', `
      <div class="cab-pagina"><h1>Diário de aula</h1>
        <button class="btn ia-btn" type="button" id="ia-diario"><span aria-hidden="true">✦</span> Resumir com IA</button></div>
      ${seletorAula(a)}
      <p class="sobretitulo"><span class="bolinha cor-${t.cor}" aria-hidden="true"></span>${esc(nomeTurma(t))} · ${dataLonga(a.data)}, ${a.inicio} · Plano: ${p ? `<a href="#/plano/${p.id}">${esc(p.titulo)}</a>` : 'nenhum'}</p>
      <div class="grade-2">
        <form id="f-diario" class="cartao">
          <fieldset class="grupo-radio"><legend>Conteúdo cumprido</legend>${radios('cumprido', CUMPRIDO, d.cumprido)}</fieldset>
          <fieldset class="grupo-radio"><legend>A turma absorveu</legend>${radios('absorveu', ABSORVEU, d.absorveu)}</fieldset>
          <label class="campo">Anotações livres
            <textarea name="notas" rows="6" placeholder="Como foi a aula? O que retomar na próxima?">${esc(d.notas)}</textarea></label>
          <p class="erro" id="erro-diario" role="alert"></p>
          <div class="acoes-form"><button class="btn" type="submit">Salvar diário</button></div>
        </form>
        <section class="cartao" aria-labelledby="hist">
          <h2 id="hist">Registros recentes desta turma</h2>
          ${recentes.length ? `<ul class="lista-diario">${recentes.map(x => `<li>
            <a href="#/diario?aula=${x.id}"><strong>${dataCurta(x.data)}</strong></a>
            <span class="tag t-${x.diario.cumprido}">Cumprido: ${CUMPRIDO[x.diario.cumprido]}</span>
            <span class="tag t-${x.diario.absorveu}">Absorveu: ${ABSORVEU[x.diario.absorveu]}</span>
            <p>${esc(x.diario.notas)}</p></li>`).join('')}</ul>` : '<p>Nenhum registro ainda.</p>'}
        </section>
      </div>`);
    ligarSeletor('diario');
    document.getElementById('ia-diario').onclick = () => abrirAssistente('diario', { turmaId: t.id });
    document.getElementById('f-diario').addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target;
      if (!f.cumprido.value || !f.absorveu.value) {
        document.getElementById('erro-diario').textContent = 'Escolha uma opção em "Conteúdo cumprido" e em "A turma absorveu".';
        return;
      }
      a.diario = { cumprido: f.cumprido.value, absorveu: f.absorveu.value, notas: f.notas.value.trim() };
      salvar(); toast('Diário salvo.'); viewDiario(new URLSearchParams(`aula=${a.id}`));
    });
  }

  function naoEncontrado() {
    render('Não encontrado', `<h1>Página não encontrada</h1><p><a href="#/calendario">Voltar ao calendário</a></p>`);
  }

  /* ---------- Assistente de IA (respostas simuladas; nenhuma chamada a serviço de IA) ---------- */
  const IA_ACOES = [
    { id: 'plano', titulo: 'Sugerir plano de aula', desc: 'Monta um plano a partir de um tema, com habilidades da BNCC.' },
    { id: 'diario', titulo: 'Resumir diário da turma', desc: 'Resume como as últimas aulas foram e o que retomar.' },
    { id: 'frequencia', titulo: 'Analisar frequência', desc: 'Aponta alunos com muitas faltas na turma.' },
    { id: 'atividade', titulo: 'Gerar atividade ou avaliação', desc: 'Exercícios e rubrica a partir do plano.', breve: true },
    { id: 'inclusao', titulo: 'Adaptar plano para inclusão', desc: 'Sugestões de acessibilidade e adaptação curricular.', breve: true },
    { id: 'remarcar', titulo: 'Sugerir remarcações', desc: 'Propõe novas datas para aulas em feriados e folgas.', breve: true }
  ];
  const BNCC_PALAVRAS = [
    [/rede|internet|protocolo|ip\b/i, 'EM13CO07'], [/segur|senha|privacid|golpe|phishing/i, 'EM13CO08'],
    [/dado|planilha|gráfico|estat/i, 'EM13CO12'], [/\bia\b|intelig|aprendizado de máquina|machine/i, 'EM13CO10'],
    [/binár|bit|byte|ascii|represent/i, 'EM13CO13'], [/fake|desinform|notícia|checag/i, 'EM13CO14'],
    [/robô|robót|arduino/i, 'EM13CO16'], [/efici|busca|ordena|complexid/i, 'EM13CO03'],
    [/python|program|algorit|lógica|função|laço|repeti/i, 'EM13CO02']
  ];
  const esperar = ms => new Promise(r => setTimeout(r, ms));

  function iaRespostaPlano(tema, turmaId) {
    const t = turma(turmaId);
    const tm = tema[0].toLowerCase() + tema.slice(1);
    const codigos = [...new Set(BNCC_PALAVRAS.filter(([re]) => re.test(tema)).map(([, c]) => c))].slice(0, 2);
    const semModelo = !codigos.length;
    if (semModelo) codigos.push('EM13CO02');
    return { semModelo,
      turmaId, titulo: tema[0].toUpperCase() + tema.slice(1), duracao: 50, bncc: codigos,
      objetivo: `Ao final da aula, a turma do ${t.nome} deverá explicar com as próprias palavras o que é ${tm} e aplicar o conceito em uma situação do cotidiano escolar.`,
      conteudo: `Conceitos centrais de ${tm}; exemplos do dia a dia; vocabulário técnico básico; relação com o que a turma já estudou.`,
      metodologia: `1. Pergunta disparadora sobre ${tm} (5 min). 2. Exposição dialogada curta com slides (10 min). 3. Atividade em duplas, desplugada ou no laboratório (25 min). 4. Socialização e pergunta de saída (10 min).`,
      recursos: 'Projetor, slides, laboratório de informática ou celulares, folha de atividade impressa.',
      avaliacao: 'Observação durante a atividade em duplas e pergunta de saída individual sobre o conceito central.'
    };
  }

  function iaResumoDiario(turmaId) {
    const t = turma(turmaId);
    const regs = aulasOrdenadas().filter(a => a.turmaId === turmaId && a.diario).slice(-8);
    if (!regs.length) return `<p>Ainda não há registros de diário para ${esc(nomeTurma(t))}.</p>`;
    const cont = (campo, v) => regs.filter(a => a.diario[campo] === v).length;
    const retomar = regs.filter(a => a.diario.cumprido !== 'tudo' || a.diario.absorveu === 'mal');
    const notas = [...new Set(regs.filter(a => a.diario.notas).map(a => a.diario.notas))].slice(-3);
    const geral = cont('absorveu', 'bem') >= regs.length / 2 ? 'A turma tem acompanhado bem o conteúdo' : 'A turma mostra dificuldade em parte do conteúdo';
    return `<p><strong>${geral}</strong> nas últimas ${regs.length} aulas registradas (${dataCurta(regs[0].data)} a ${dataCurta(regs[regs.length - 1].data)}).</p>
      <ul>
        <li>Conteúdo cumprido: tudo em ${cont('cumprido', 'tudo')}, parte em ${cont('cumprido', 'parte')}, nada em ${cont('cumprido', 'nada')}.</li>
        <li>A turma absorveu: bem em ${cont('absorveu', 'bem')}, médio em ${cont('absorveu', 'medio')}, mal em ${cont('absorveu', 'mal')}.</li>
      </ul>
      ${retomar.length ? `<p><strong>Para retomar:</strong></p><ul>${retomar.map(a => { const p = plano(a.planoId); return `<li>${dataCurta(a.data)}: ${esc(p ? p.titulo : 'aula sem plano')} (conteúdo cumprido: ${CUMPRIDO[a.diario.cumprido].toLowerCase()}; a turma absorveu: ${ABSORVEU[a.diario.absorveu].toLowerCase()})</li>`; }).join('')}</ul>` : '<p>Nenhuma aula recente precisa ser retomada.</p>'}
      ${notas.length ? `<p><strong>Pontos das anotações:</strong> ${notas.map(esc).join(' ')}</p>` : ''}
      <p><strong>Sugestão:</strong> ${retomar.length ? 'reserve os 10 minutos iniciais da próxima aula para revisar os pontos acima com um exercício rápido.' : 'mantenha o ritmo e considere um desafio extra para quem termina antes.'}</p>`;
  }

  function iaAnaliseFrequencia(turmaId) {
    const t = turma(turmaId);
    const aulas = aulasOrdenadas().filter(a => a.turmaId === turmaId && Object.keys(a.frequencia).length);
    if (!aulas.length) return `<p>Ainda não há chamadas registradas para ${esc(nomeTurma(t))}.</p>`;
    let pres = 0, total = 0;
    const faltas = t.alunos.map(al => {
      const f = aulas.filter(a => a.frequencia[al.id] === 'F').length;
      aulas.forEach(a => { if (a.frequencia[al.id]) { total++; if (a.frequencia[al.id] === 'P') pres++; } });
      return { al, f, taxa: f / aulas.length };
    }).filter(x => x.f > 0).sort((a, b) => b.f - a.f);
    const atencao = faltas.filter(x => x.taxa >= 0.25);
    return `<p><strong>Presença média de ${Math.round(100 * pres / total)}%</strong> em ${aulas.length} aulas com chamada (${dataCurta(aulas[0].data)} a ${dataCurta(aulas[aulas.length - 1].data)}).</p>
      ${faltas.length ? `<p><strong>Alunos com mais faltas:</strong></p><ul>${faltas.slice(0, 5).map(x => `<li>${esc(x.al.nome)}: ${x.f} falta(s) (${Math.round(100 * x.taxa)}% das aulas)</li>`).join('')}</ul>` : '<p>Nenhuma falta registrada.</p>'}
      <p><strong>Sugestão:</strong> ${atencao.length ? `${atencao.length} aluno(s) passaram de 25% de faltas, limite de frequência mínima. Vale conversar com cada um e avisar a coordenação.` : 'nenhum aluno está perto do limite de 25% de faltas. Continue acompanhando.'}</p>`;
  }

  function abrirAssistente(acao, contexto = {}) {
    const dlg = document.getElementById('ia');
    const corpo = document.getElementById('ia-corpo');
    const turmaPadrao = contexto.turmaId || turmasVis()[0].id;
    const menu = () => {
      corpo.innerHTML = `<p class="meta">Escolha o que o assistente deve fazer.</p>
        <ul class="ia-lista">${IA_ACOES.map(x => `<li><button type="button" class="ia-acao" data-acao="${x.id}" ${x.breve ? 'aria-describedby="ia-breve"' : ''}>
          <strong>${x.titulo}</strong>${x.breve ? ' <span class="tag breve">Em breve</span>' : ''}<span>${x.desc}</span></button></li>`).join('')}</ul>
        <p id="ia-breve" class="sr-only">Disponível em breve</p>`;
      corpo.querySelectorAll('.ia-acao').forEach(b => b.onclick = () => abrir(b.dataset.acao));
    };
    const voltar = '<button type="button" class="btn ghost" id="ia-voltar">‹ Outras ações</button>';
    const seletorTurma = `<label class="campo">Turma <select id="ia-turma">${optsTurma(turmaPadrao, false, !turmaVisivel(turmaPadrao))}</select></label>`;
    async function gerando(saida, fn) {
      saida.innerHTML = '<p class="ia-gerando" role="status"><span class="ia-pontos" aria-hidden="true"></span> Gerando…</p>';
      await esperar(900);
      saida.innerHTML = fn();
      saida.focus();
    }
    function abrir(id) {
      const a = IA_ACOES.find(x => x.id === id);
      if (a.breve) {
        corpo.innerHTML = `${voltar}<h3>${a.titulo}</h3><div class="ia-breve-caixa"><span class="tag breve">Em breve</span><p>${a.desc}</p><p>Esta função do assistente estará disponível em breve.</p></div>`;
      } else if (id === 'plano') {
        corpo.innerHTML = `${voltar}<h3>${a.titulo}</h3>
          <form id="ia-f">${seletorTurma}
            <label class="campo">Tema da aula <input id="ia-tema" required placeholder="Ex.: laços de repetição em Python" value="${esc(contexto.tema || '')}"></label>
            <button class="btn" type="submit">Gerar sugestão</button></form>
          <div id="ia-saida" class="ia-saida" tabindex="-1"></div>`;
        document.getElementById('ia-f').onsubmit = e => {
          e.preventDefault();
          const tema = document.getElementById('ia-tema').value.trim(); const tid = document.getElementById('ia-turma').value;
          if (!tema) { document.getElementById('ia-tema').focus(); return; }
          const saida = document.getElementById('ia-saida');
          gerando(saida, () => {
            const s = iaRespostaPlano(tema, tid);
            setTimeout(() => {
              document.getElementById('ia-usar').onclick = () => {
                if (contexto.aplicar) { contexto.aplicar(s); dlg.close(); return; }
                const { semModelo, ...dados } = s; const novo = { id: 'p' + Date.now(), ...dados, arquivo: '', pdf: '', slides: [] };
                db.planos.push(novo);
                if (!salvar()) { db.planos.pop(); return; }
                if (true) { dlg.close(); toast('Plano criado a partir da sugestão. Revise e ajuste.'); ir(`#/plano/${novo.id}/editar`); }
              };
            });
            return `<h4>${esc(s.titulo)}</h4><p class="codigos">${s.bncc.join(' · ')}</p>
              ${s.semModelo ? '<p class="meta">Não encontrei uma habilidade da BNCC específica para este tema. Sugeri a EM13CO02 (resolução de problemas); confira e ajuste no plano.</p>' : ''}
              ${CAMPOS.map(([k, r]) => `<p><strong>${r}:</strong> ${esc(s[k])}</p>`).join('')}
              <button type="button" class="btn" id="ia-usar">${contexto.aplicar ? 'Preencher o plano com esta sugestão' : 'Criar plano com esta sugestão'}</button>`;
          });
        };
      } else {
        corpo.innerHTML = `${voltar}<h3>${a.titulo}</h3>${seletorTurma}
          <button class="btn" type="button" id="ia-gerar">${id === 'diario' ? 'Gerar resumo' : 'Analisar'}</button>
          <div id="ia-saida" class="ia-saida" tabindex="-1"></div>`;
        document.getElementById('ia-gerar').onclick = () => {
          const tid = document.getElementById('ia-turma').value;
          gerando(document.getElementById('ia-saida'), () => id === 'diario' ? iaResumoDiario(tid) : iaAnaliseFrequencia(tid));
        };
      }
      const v = document.getElementById('ia-voltar'); if (v) v.onclick = menu;
      const foco = corpo.querySelector('input, select, button:not(#ia-voltar)'); if (foco) foco.focus();
    }
    if (acao) abrir(acao); else menu();
    if (!dlg.open) dlg.showModal();
  }
  document.getElementById('ia-abrir').addEventListener('click', () => {
    const { partes, q } = rota();
    const a = aula(q.get('aula')) || (partes[0] === 'aula' && aula(partes[1]));
    abrirAssistente(null, { turmaId: a ? a.turmaId : (q.get('turma') || undefined) });
  });
  document.getElementById('ia-fechar').addEventListener('click', () => document.getElementById('ia').close());

  /* ---------- login (apenas visual: não há autenticação nem senha guardada) ---------- */
  const SESSAO = 'planaula-sessao';
  // Tela de login desativada por enquanto. Mude para true para exigir login de novo (o código abaixo continua pronto).
  const EXIGIR_LOGIN = false;
  const logado = () => !EXIGIR_LOGIN || sessionStorage.getItem(SESSAO) === '1';
  if (!EXIGIR_LOGIN) document.getElementById('sair').style.display = 'none';
  function viewLogin() {
    document.body.classList.add('sem-sessao');
    render('Entrar', `
      <div class="login-wrap">
        <section class="cartao login" aria-labelledby="login-tit">
          <div class="login-marca"><span class="marca-logo" aria-hidden="true">PA</span> PlanAula</div>
          <h1 id="login-tit">Entrar como professor</h1>
          <p class="meta">Organize cronograma, planos, frequência e diário em um só lugar.</p>
          <form id="f-login" novalidate>
            <label class="campo">E-mail institucional
              <input type="email" name="email" autocomplete="username" required aria-describedby="erro-login" placeholder="nome@escola.edu.br"></label>
            <label class="campo">Senha
              <span class="senha-wrap"><input type="password" name="senha" id="senha" autocomplete="current-password" required minlength="6" aria-describedby="erro-login">
              <button type="button" class="btn ghost" id="ver-senha" aria-pressed="false" aria-controls="senha">Mostrar</button></span></label>
            <div class="login-linha">
              <label class="lembrar"><input type="checkbox" name="lembrar"> Manter conectado neste dispositivo</label>
              <button type="button" class="link-btn" id="esqueci">Esqueci minha senha</button>
            </div>
            <p class="erro" id="erro-login" role="alert"></p>
            <button class="btn largo" type="submit">Entrar</button>
          </form>
          <details class="privacidade">
            <summary>Privacidade e segurança</summary>
            <p>O acesso é individual e protegido por senha, com conexão criptografada (HTTPS). Os dados de alunos, como frequência, ficam visíveis só para o professor da turma e são tratados conforme a Lei Geral de Proteção de Dados (LGPD), com cuidado especial para menores de idade (art. 14).</p>
            <p>Você pode pedir a correção ou a exclusão dos seus dados a qualquer momento junto à coordenação da escola.</p>
          </details>
        </section>
      </div>`);
    const f = document.getElementById('f-login'); const err = document.getElementById('erro-login');
    document.getElementById('ver-senha').addEventListener('click', e => {
      const s = document.getElementById('senha'); const ver = s.type === 'password';
      s.type = ver ? 'text' : 'password'; e.currentTarget.textContent = ver ? 'Ocultar' : 'Mostrar';
      e.currentTarget.setAttribute('aria-pressed', String(ver));
    });
    document.getElementById('esqueci').addEventListener('click', () => {
      const email = f.email.value.trim();
      toast(email ? `Se ${email} estiver cadastrado, enviaremos um link para criar uma nova senha.` : 'Digite seu e-mail para receber o link de nova senha.');
      if (!email) f.email.focus();
    });
    f.addEventListener('submit', e => {
      e.preventDefault();
      f.email.removeAttribute('aria-invalid'); f.senha.removeAttribute('aria-invalid');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.value.trim())) {
        err.textContent = 'Informe um e-mail válido.'; f.email.setAttribute('aria-invalid', 'true'); f.email.focus(); return;
      }
      if (f.senha.value.length < 6) {
        err.textContent = 'A senha precisa ter pelo menos 6 caracteres.'; f.senha.setAttribute('aria-invalid', 'true'); f.senha.focus(); return;
      }
      f.senha.value = '';
      sessionStorage.setItem(SESSAO, '1');
      document.body.classList.remove('sem-sessao');
      ir('#/calendario');
    });
  }

  /* ---------- roteador ---------- */
  function rotear() {
    const { partes, q } = rota();
    fecharMenu();
    if (!logado()) { if (partes[0] !== 'login') return ir('#/login'); return viewLogin(); }
    document.body.classList.remove('sem-sessao');
    switch (partes[0]) {
      case 'login': return ir('#/calendario');
      case 'calendario': return viewCalendario(q);
      case 'aula': return viewAula(partes[1]);
      case 'planos': return viewPlanos(q);
      case 'plano': return partes[2] === 'editar' || partes[1] === 'novo' ? viewEditarPlano(partes[1], q) : viewPlano(partes[1]);
      case 'frequencia': return viewFrequencia(q);
      case 'diario': return viewDiario(q);
      case 'agenda': return viewAgenda(q);
      default: return naoEncontrado();
    }
  }

  const menuBtn = document.querySelector('.menu-btn');
  const nav = document.getElementById('nav-principal');
  function fecharMenu() { menuBtn.setAttribute('aria-expanded', 'false'); nav.classList.remove('aberto'); }
  menuBtn.addEventListener('click', () => {
    const ab = menuBtn.getAttribute('aria-expanded') === 'true';
    menuBtn.setAttribute('aria-expanded', String(!ab)); nav.classList.toggle('aberto', !ab);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('aberto')) { fecharMenu(); menuBtn.focus(); } });
  document.getElementById('resetar').addEventListener('click', () => {
    if (!confirm('Restaurar os dados iniciais? Planos, frequências, diários e folgas cadastrados neste navegador serão apagados.')) return;
    localStorage.removeItem(CHAVE); db = carregar(); document.getElementById('sel-escola').value = ''; toast('Dados restaurados.'); rotear();
  });
  document.getElementById('sair').addEventListener('click', () => {
    sessionStorage.removeItem(SESSAO); toast('Você saiu da sua conta.'); ir('#/login');
  });
  const selEscola = document.getElementById('sel-escola');
  selEscola.innerHTML = `<option value="">Todas as escolas</option>` + db.escolas.map(e => `<option value="${e.id}">${esc(e.curto)}</option>`).join('');
  selEscola.value = escolaAtual();
  selEscola.addEventListener('change', () => {
    db.config.escola = selEscola.value; salvar();
    toast(selEscola.value ? `Mostrando só ${escola(selEscola.value).nome}.` : 'Mostrando todas as escolas.');
    const { partes, q } = rota();
    // a turma escolhida pode não existir na nova escola
    if (q.get('turma') && !turmaVisivel(q.get('turma'))) q.delete('turma');
    if (q.get('aula') && !turmaVisivel((aula(q.get('aula')) || {}).turmaId)) q.delete('aula');
    const destino = `#/${partes.join('/')}${q.toString() ? `?${q}` : ''}`;
    if (location.hash === destino) rotear(); else ir(destino);
  });
  window.addEventListener('hashchange', rotear);
  rotear();
})();
