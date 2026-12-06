# PlanAula

Plataforma web para professores organizarem o cronograma, os planos de aula, a frequência e o diário de classe. Os dados iniciais são de um professor de Computação do Ensino Médio, com planos alinhados às habilidades de Computação da BNCC (EM13CO01 a EM13CO26).

Site: https://dusax.github.io/planaula/

Projeto da disciplina Desenvolvimento de Software Educacional (UFRPE).

## Funções

- **Várias escolas**: o professor pode ter turmas do mesmo ano em escolas diferentes. Um seletor no topo mostra todas as escolas ou só uma; cada aula traz a etiqueta da escola, e um plano pode ser copiado para a turma de outra escola.
- **Calendário** com visões diária, semanal e mensal, filtro por turma e lista das próximas aulas.
- **Feriados**: nacionais, pontos facultativos, Dia do Professor (feriado escolar) e datas da educação, mais os feriados estaduais do estado escolhido (padrão: Pernambuco). Datas móveis são calculadas a partir da Páscoa (`js/feriados.js`).
- **Férias escolares** fixas em janeiro e julho (o mês inteiro, todo ano), sem aulas.
- **Folgas, férias e recesso** cadastrados na agenda. Aulas que caem nesses dias ou em feriados ficam marcadas para remarcar; dá para remarcar uma aula ou reorganizar o cronograma da turma (os planos avançam para as próximas aulas válidas).
- **Planos de aula** com objetivo, conteúdo, metodologia, recursos, avaliação, duração e habilidades da BNCC. Cada plano inicial tem uma apresentação real em `slides/` (PDF e imagens das páginas). Também é possível anexar um PDF ou imagens do computador; as páginas são renderizadas no navegador com o pdf.js (`js/vendor/pdfjs`).
- **Lista de frequência** por aula (presente ou falta), com exportação em CSV (separador `;`, UTF-8) para importar no sistema da rede de ensino.
- **Diário de aula** com os campos fixos "conteúdo cumprido" (tudo, parte, nada) e "a turma absorveu" (bem, médio, mal), mais anotações livres.
- **Assistente** (botão no topo e atalhos nas telas). Não há IA conectada: "Sugerir plano de aula" monta a sugestão por modelo e palavras-chave, "Resumir diário" e "Analisar frequência" calculam o resultado a partir dos dados da turma, e "Gerar atividade", "Adaptar para inclusão" e "Sugerir remarcações" aparecem como "Em breve".
- **Tela de login** do professor (só visual, sem autenticação real). Está desativada: para ativar, mude `EXIGIR_LOGIN` para `true` em `js/app.js`.

## Limites

- Não há backend. Os dados ficam no `localStorage` do navegador, e os PDFs anexados no IndexedDB. Nomes de alunos são inventados.
- PowerPoint precisa ser exportado como PDF antes de anexar.
- Numa versão com dados reais, a frequência envolve dados pessoais de alunos (muitas vezes menores), o que exige atenção à LGPD, em especial ao art. 14.

## Acessibilidade

HTML semântico, link "pular para o conteúdo", navegação por teclado com foco visível, rótulos em todos os campos, grupos de opções com `fieldset`/`legend`, avisos em região `aria-live`, contraste AA e alvos de toque de 44 px.

## Rodar localmente

É um site estático, sem build:

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```
