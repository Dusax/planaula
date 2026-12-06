# PlanAula

Protótipo de uma plataforma web para professores de qualquer nível de ensino organizarem o cronograma, os planos de aula, a frequência e o diário de classe.

Projeto da disciplina Desenvolvimento de Software Educacional (UFRPE).

## O que tem no protótipo

- **Calendário** com visão mensal e semanal, filtro por turma e lista das próximas aulas.
- **Planos de aula** com objetivo, conteúdo, metodologia, recursos, avaliação e duração. Slides anexados aparecem como miniaturas (imagens de exemplo) e podem ser ampliados.
- **Lista de frequência** por aula (presente ou falta), com exportação em CSV (separador `;`, UTF-8) pensando na importação no sistema da rede de ensino.
- **Diário de aula** com os campos fixos "conteúdo cumprido" (tudo, parte, nada) e "a turma absorveu" (bem, médio, mal), mais anotações livres.
- Botão opcional **Sugerir plano**, que só preenche campos vazios com um modelo fixo. Não há IA conectada.

## Limites

- Todos os dados são fictícios e ficam no `localStorage` do navegador. Não há backend nem login.
- Anexar um PDF ou imagem gera miniaturas de exemplo; o arquivo não é lido nem enviado.
- Na versão real, a frequência envolve dados pessoais de alunos (muitas vezes menores), o que exige atenção à LGPD, em especial ao art. 14.

## Acessibilidade

HTML semântico, link "pular para o conteúdo", navegação por teclado com foco visível, rótulos em todos os campos, grupos de opções com `fieldset`/`legend`, avisos em região `aria-live`, contraste AA e alvos de toque de 44 px.

## Rodar localmente

É um site estático, sem build:

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```
