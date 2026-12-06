/* PlanAula — protótipo sem backend. Estado salvo no localStorage. */
(function () {
  'use strict';
  const CHAVE = 'planaula-v2';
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
      if (s && s.versao === 1) return s;
    } catch (e) { /* ignora */ }
    const novo = PlanAulaDados.criar();
    localStorage.setItem(CHAVE, JSON.stringify(novo));
    return novo;
  }
  function salvar() { localStorage.setItem(CHAVE, JSON.stringify(db)); }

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
  const nomeTurma = t => `${t.disciplina} · ${t.nome}`;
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

  function optsTurma(sel, comTodas) {
    return (comTodas ? `<option value="">Todas as turmas</option>` : '') +
      db.turmas.map(t => `<option value="${t.id}" ${t.id === sel ? 'selected' : ''}>${esc(nomeTurma(t))}</option>`).join('');
  }

  function chipAula(a, curto) {
    const t = turma(a.turmaId); const p = plano(a.planoId);
    return `<a class="chip cor-${t.cor}" href="#/aula/${a.id}">
      <span class="chip-hora">${a.inicio}</span> <span class="chip-txt">${esc(t.disciplina)} · ${esc(t.nome)}${curto ? '' : `<br><small>${esc(p ? p.titulo : 'Sem plano')}</small>`}</span></a>`;
  }

  /* ---------- calendário ---------- */
  function viewCalendario(q) {
    marcarNav('calendario');
    const modo = q.get('modo') === 'semana' ? 'semana' : 'mes';
    const ref = q.get('data') ? deIso(q.get('data')) : new Date();
    const filtro = q.get('turma') || '';
    const aulas = db.aulas.filter(a => !filtro || a.turmaId === filtro);
    const porDia = {};
    aulas.forEach(a => (porDia[a.data] = porDia[a.data] || []).push(a));
    Object.values(porDia).forEach(l => l.sort((x, y) => x.inicio.localeCompare(y.inicio)));
    const hoje = hojeIso();
    const link = (m, d) => `#/calendario?modo=${m}&data=${iso(d)}${filtro ? `&turma=${filtro}` : ''}`;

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
        if (i % 7 === 0) celulas += '<tr>';
        celulas += `<td class="${fora ? 'fora' : ''} ${di === hoje ? 'hoje' : ''}">
          <div class="dia-num"><a href="${link('semana', d)}" aria-label="${dataLonga(di)}${lista.length ? `, ${lista.length} aula(s)` : ''}. Ver semana">${d.getDate()}</a></div>
          ${lista.map(a => chipAula(a, true)).join('')}</td>`;
        if (i % 7 === 6) celulas += '</tr>';
      }
      corpo = `<div class="tabela-rolagem"><table class="cal-mes">
        <caption class="sr-only">Aulas de ${titulo}</caption>
        <thead><tr>${DIAS_CURTOS.map((d, i) => `<th scope="col"><abbr title="${DIAS[i]}">${d}</abbr></th>`).join('')}</tr></thead>
        <tbody>${celulas}</tbody></table></div>`;
    } else {
      const ini = new Date(ref); ini.setDate(ref.getDate() - ref.getDay());
      const fim = new Date(ini); fim.setDate(ini.getDate() + 6);
      titulo = `Semana de ${dataCurta(iso(ini))} a ${dataCurta(iso(fim))} de ${fim.getFullYear()}`;
      anterior = new Date(ini); anterior.setDate(ini.getDate() - 7);
      proximo = new Date(ini); proximo.setDate(ini.getDate() + 7);
      let cols = '';
      for (let i = 0; i < 7; i++) {
        const d = new Date(ini); d.setDate(ini.getDate() + i);
        const di = iso(d); const lista = porDia[di] || [];
        cols += `<section class="sem-dia ${di === hoje ? 'hoje' : ''}" aria-labelledby="sd-${i}">
          <h3 id="sd-${i}">${DIAS_CURTOS[i]} <span>${dataCurta(di)}</span>${di === hoje ? ' <em class="tag">hoje</em>' : ''}</h3>
          ${lista.length ? lista.map(a => chipAula(a, false)).join('') : '<p class="vazio">Sem aulas</p>'}</section>`;
      }
      corpo = `<div class="cal-semana">${cols}</div>`;
    }

    const proximas = aulasOrdenadas().filter(a => a.data >= hoje && (!filtro || a.turmaId === filtro)).slice(0, 4);

    render('Calendário', `
      <div class="cab-pagina">
        <h1>Calendário</h1>
        <div class="acoes">
          <div class="segmentado" role="group" aria-label="Visualização">
            <a href="${link('mes', ref)}" class="${modo === 'mes' ? 'ativo' : ''}" ${modo === 'mes' ? 'aria-current="true"' : ''}>Mês</a>
            <a href="${link('semana', ref)}" class="${modo === 'semana' ? 'ativo' : ''}" ${modo === 'semana' ? 'aria-current="true"' : ''}>Semana</a>
          </div>
          <label class="campo-inline">Turma
            <select id="filtro-turma">${optsTurma(filtro, true)}</select></label>
        </div>
      </div>
      <div class="cal-nav">
        <a class="btn sec" href="${link(modo, anterior)}" aria-label="${modo === 'mes' ? 'Mês anterior' : 'Semana anterior'}">‹ Anterior</a>
        <h2 class="cal-titulo" aria-live="polite">${titulo}</h2>
        <a class="btn sec" href="${link(modo, proximo)}" aria-label="${modo === 'mes' ? 'Próximo mês' : 'Próxima semana'}">Próximo ›</a>
        <a class="btn ghost" href="${link(modo, new Date())}">Hoje</a>
      </div>
      ${corpo}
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
  function viewAula(id) {
    marcarNav('calendario');
    const a = aula(id);
    if (!a) return naoEncontrado();
    const t = turma(a.turmaId); const p = plano(a.planoId);
    const pres = t.alunos.filter(al => a.frequencia[al.id] === 'P').length;
    const faltas = t.alunos.filter(al => a.frequencia[al.id] === 'F').length;
    render('Aula', `
      <nav aria-label="Trilha" class="trilha"><a href="#/calendario?data=${a.data}">Calendário</a> › Aula</nav>
      <div class="cab-pagina"><div>
        <p class="sobretitulo"><span class="bolinha cor-${t.cor}" aria-hidden="true"></span>${esc(nomeTurma(t))} · ${esc(t.nivel)}</p>
        <h1>${dataLonga(a.data)}</h1>
        <p class="meta">${a.inicio} às ${a.fim}</p></div>
      </div>
      <div class="grade-2">
        <section class="cartao" aria-labelledby="ap">
          <h2 id="ap">Plano de aula</h2>
          <label class="campo">Plano vinculado
            <select id="sel-plano">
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
      a.planoId = e.target.value; salvar(); toast('Plano da aula atualizado.'); viewAula(id);
    });
  }

  /* ---------- planos ---------- */
  function viewPlanos(q) {
    marcarNav('planos');
    const filtro = q.get('turma') || '';
    const busca = (q.get('busca') || '').toLowerCase();
    const lista = db.planos.filter(p => (!filtro || p.turmaId === filtro) && (!busca || (p.titulo + p.conteudo).toLowerCase().includes(busca)));
    render('Planos de aula', `
      <div class="cab-pagina">
        <h1>Planos de aula</h1>
        <a class="btn" href="#/plano/novo${filtro ? `?turma=${filtro}` : ''}">+ Novo plano</a>
      </div>
      <form class="filtros" id="f-planos" role="search">
        <label class="campo-inline">Turma <select name="turma">${optsTurma(filtro, true)}</select></label>
        <label class="campo-inline">Buscar <input type="search" name="busca" value="${esc(q.get('busca') || '')}" placeholder="título ou conteúdo"></label>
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
        <p class="meta">Duração: ${p.duracao} minutos</p></div>
        <div class="acoes"><a class="btn" href="#/plano/${p.id}/editar">Editar plano</a>
        <button class="btn sec" type="button" id="duplicar">Duplicar</button></div>
      </div>
      <div class="grade-plano">
        <div>
          ${CAMPOS.map(([k, r]) => `<section class="cartao campo-plano"><h2>${r}</h2><p>${esc(p[k]) || '<em>Não preenchido.</em>'}</p></section>`).join('')}
        </div>
        <aside>
          <section class="cartao" aria-labelledby="sl">
            <h2 id="sl">Slides anexados</h2>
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

    const visor = document.getElementById('visor'); let atual = 0;
    const mostrar = i => {
      atual = (i + p.slides.length) % p.slides.length; const s = p.slides[atual];
      document.getElementById('visor-tit').textContent = `Slide ${atual + 1} de ${p.slides.length}: ${s.titulo}`;
      const img = document.getElementById('visor-img'); img.src = s.src; img.alt = `Slide ${atual + 1}: ${s.titulo} (imagem de exemplo)`;
    };
    main.querySelectorAll('.mini').forEach(b => b.addEventListener('click', () => { mostrar(+b.dataset.i); visor.showModal(); }));
    document.getElementById('visor-fechar').onclick = () => visor.close();
    document.getElementById('visor-ant').onclick = () => mostrar(atual - 1);
    document.getElementById('visor-prox').onclick = () => mostrar(atual + 1);
    visor.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') mostrar(atual - 1); if (e.key === 'ArrowRight') mostrar(atual + 1); });
    document.getElementById('duplicar').onclick = () => {
      const novo = JSON.parse(JSON.stringify(p)); novo.id = 'p' + Date.now(); novo.titulo += ' (cópia)';
      db.planos.push(novo); salvar(); toast('Plano duplicado.'); ir(`#/plano/${novo.id}/editar`);
    };
  }

  function viewEditarPlano(id, q) {
    marcarNav('planos');
    const novo = id === 'novo';
    const base = novo ? { id: 'p' + Date.now(), turmaId: q.get('turma') || db.turmas[0].id, titulo: '', duracao: 50, objetivo: '', conteudo: '', metodologia: '', recursos: '', avaliacao: '', arquivo: '', slides: [] } : plano(id);
    if (!base) return naoEncontrado();
    const p = JSON.parse(JSON.stringify(base));
    render(novo ? 'Novo plano' : 'Editar plano', `
      <nav aria-label="Trilha" class="trilha"><a href="#/planos">Planos de aula</a> › ${novo ? 'Novo plano' : `<a href="#/plano/${p.id}">${esc(p.titulo)}</a> › Editar`}</nav>
      <div class="cab-pagina"><h1>${novo ? 'Novo plano de aula' : 'Editar plano de aula'}</h1>
        <button type="button" class="btn ghost discreto" id="sugerir" aria-describedby="sug-desc">Sugerir plano</button>
      </div>
      <p id="sug-desc" class="dica">Opcional. Preenche os campos vazios com um modelo de exemplo, que você pode editar.</p>
      <form id="f-plano" class="form-plano" novalidate>
        <div class="linha">
          <label class="campo cresce"><span>Título <span class="obrig" aria-hidden="true">*</span></span>
            <input name="titulo" required aria-required="true" value="${esc(p.titulo)}" aria-describedby="erro-titulo">
            <span class="erro" id="erro-titulo"></span></label>
          <label class="campo">Turma <select name="turmaId">${optsTurma(p.turmaId)}</select></label>
          <label class="campo curto">Duração (min) <input name="duracao" type="number" min="10" max="300" step="5" value="${p.duracao}"></label>
        </div>
        ${CAMPOS.map(([k, r]) => `<label class="campo">${r}<textarea name="${k}" rows="3">${esc(p[k])}</textarea></label>`).join('')}
        <fieldset class="campo anexos">
          <legend>Slides</legend>
          <p class="dica">No protótipo, qualquer PDF ou imagem anexado vira uma miniatura de exemplo.</p>
          <label class="btn sec arquivo">Anexar arquivo (PDF ou imagens)
            <input type="file" id="arq" accept=".pdf,image/*" multiple class="sr-only"></label>
          <ul class="miniaturas editaveis" id="lista-slides"></ul>
        </fieldset>
        <div class="acoes-form">
          <button class="btn" type="submit">Salvar plano</button>
          <a class="btn ghost" href="${novo ? '#/planos' : `#/plano/${p.id}`}">Cancelar</a>
          ${novo ? '' : '<button class="btn perigo" type="button" id="excluir">Excluir plano</button>'}
        </div>
      </form>`);

    const lista = document.getElementById('lista-slides');
    const desenharSlides = () => {
      lista.innerHTML = p.slides.map((s, i) => `<li><img src="${s.src}" alt=""><span>${i + 1}. ${esc(s.titulo)}</span>
        <button type="button" class="btn ghost mini-rem" data-i="${i}" aria-label="Remover slide ${i + 1}: ${esc(s.titulo)}">Remover</button></li>`).join('') ||
        '<li class="vazio">Nenhum slide anexado.</li>';
      lista.querySelectorAll('.mini-rem').forEach(b => b.onclick = () => { p.slides.splice(+b.dataset.i, 1); desenharSlides(); toast('Slide removido.'); });
    };
    desenharSlides();

    document.getElementById('arq').addEventListener('change', e => {
      const files = [...e.target.files];
      files.forEach((f, k) => {
        if (f.name.toLowerCase().endsWith('.pdf')) {
          p.arquivo = f.name;
          const tema = 1 + Math.floor(Math.random() * 4);
          for (let i = 1; i <= 4; i++) p.slides.push({ src: PlanAulaDados.slideSrc(tema, i), titulo: `${f.name} p. ${i}` });
        } else {
          p.slides.push({ src: PlanAulaDados.slideSrc(1 + ((p.slides.length + k) % 4), 1 + (k % 5)), titulo: f.name });
        }
      });
      desenharSlides(); toast(`${files.length} arquivo(s) anexado(s) com miniaturas de exemplo.`);
      e.target.value = '';
    });

    document.getElementById('sugerir').addEventListener('click', () => {
      const f = document.getElementById('f-plano'); let n = 0;
      Object.entries(PlanAulaDados.sugestao).forEach(([k, v]) => { if (!f[k].value.trim()) { f[k].value = v; n++; } });
      toast(n ? `Sugestão aplicada em ${n} campo(s) vazio(s). Revise antes de salvar.` : 'Todos os campos já estão preenchidos.');
    });

    document.getElementById('f-plano').addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target; const err = document.getElementById('erro-titulo');
      if (!f.titulo.value.trim()) {
        err.textContent = 'Informe um título para o plano.'; f.titulo.setAttribute('aria-invalid', 'true'); f.titulo.focus(); return;
      }
      ['titulo', 'turmaId', ...CAMPOS.map(c => c[0])].forEach(k => { p[k] = f[k].value.trim(); });
      p.duracao = Number(f.duracao.value) || 50;
      const i = db.planos.findIndex(x => x.id === p.id);
      if (i >= 0) db.planos[i] = p; else db.planos.push(p);
      salvar(); toast('Plano salvo.'); ir(`#/plano/${p.id}`);
    });

    const ex = document.getElementById('excluir');
    if (ex) ex.addEventListener('click', () => {
      if (db.aulas.some(a => a.planoId === p.id)) { toast('Este plano está vinculado a aulas. Troque o plano dessas aulas antes de excluir.'); return; }
      db.planos = db.planos.filter(x => x.id !== p.id); salvar(); toast('Plano excluído.'); ir('#/planos');
    });
  }

  /* ---------- seletor de aula (frequência e diário) ---------- */
  function aulaPadrao() {
    const hoje = hojeIso(); const ord = aulasOrdenadas();
    return ord.filter(a => a.data <= hoje).pop() || ord[0];
  }
  function seletorAula(a, destino) {
    const t = turma(a.turmaId);
    const daTurma = aulasOrdenadas().filter(x => x.turmaId === t.id);
    return `<form class="filtros" id="f-sel">
      <label class="campo-inline">Turma <select name="turma">${optsTurma(t.id)}</select></label>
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
        <div class="acoes"><button class="btn sec" type="button" id="exportar">Exportar CSV</button></div></div>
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
    const linhas = [['matricula', 'nome', 'turma', 'disciplina', 'data', 'horario', 'situacao']];
    t.alunos.forEach(al => {
      const s = a.frequencia[al.id];
      linhas.push([al.matricula, al.nome, t.nome, t.disciplina, a.data, `${a.inicio}-${a.fim}`, s === 'P' ? 'PRESENTE' : s === 'F' ? 'FALTA' : '']);
    });
    const csv = '﻿' + linhas.map(l => l.map(c => /[;"\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const el = document.createElement('a');
    el.href = url; el.download = `frequencia_${t.disciplina}_${t.nome}_${a.data}.csv`.replace(/[^\w.\-]+/g, '-').toLowerCase();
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
      `<label class="opcao"><input type="radio" name="${nome}" value="${k}" ${val === k ? 'checked' : ''} required> ${r}</label>`).join('');
    render('Diário de aula', `
      <div class="cab-pagina"><h1>Diário de aula</h1></div>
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

  /* ---------- roteador ---------- */
  function rotear() {
    const { partes, q } = rota();
    fecharMenu();
    switch (partes[0]) {
      case 'calendario': return viewCalendario(q);
      case 'aula': return viewAula(partes[1]);
      case 'planos': return viewPlanos(q);
      case 'plano': return partes[2] === 'editar' || partes[1] === 'novo' ? viewEditarPlano(partes[1], q) : viewPlano(partes[1]);
      case 'frequencia': return viewFrequencia(q);
      case 'diario': return viewDiario(q);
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
    localStorage.removeItem(CHAVE); db = carregar(); toast('Dados de exemplo restaurados.'); rotear();
  });
  window.addEventListener('hashchange', rotear);
  rotear();
})();
