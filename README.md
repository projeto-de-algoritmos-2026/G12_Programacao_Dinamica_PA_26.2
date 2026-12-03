# Distribuidor de Sprint

## Integrantes

| Nome                              | Matrícula  |
|------------------------------------|------------|
| Mateus Vieira Rocha da Silva       | 221008703  |
| Caio Alexandre Ornelas Silva       | 221007644  |

## Disciplina

**Projeto de Algoritmos** — Turma T1, 2026.2

Universidade de Brasília (UnB) | Faculdade de Ciências e Tecnologias em Engenharia (FCTE)

Professor: Mauricio Serrano

## Sobre o projeto

O **Distribuidor de Sprint** é uma aplicação web desenvolvida como trabalho da disciplina de Projeto de Algoritmos, com o objetivo de aplicar conceitos de programação dinâmica na prática.

O usuário cadastra a equipe, com a capacidade em pontos de cada pessoa, e o backlog, com o esforço técnico e o impacto de negócio de cada tarefa. A partir disso, o sistema escolhe quais tarefas entram na sprint e quem fica com cada uma, buscando o maior valor possível com o algoritmo da **mochila (Knapsack 0/1)**.

## Foto de Exemplo

![exemplo 01](/assets/exemplo_01.png)

![exemplo 02](/assets/exemplo_02.png)

## Vídeo

A adicionar.

## Algoritmo

Cada tarefa é um item da mochila:

- o peso é o esforço da tarefa (E);
- o valor é o esforço vezes o impacto (E × N);
- a capacidade da mochila é a soma das capacidades da equipe.

A mochila é resolvida de forma recursiva com memoização, onde `OPT(i, w)` é o maior valor usando os `i` primeiros itens com capacidade `w`:

```
OPT(0, w) = 0
OPT(i, w) = OPT(i-1, w)                              se wi > w
OPT(i, w) = max(OPT(i-1, w), vi + OPT(i-1, w-wi))    caso contrário
```

Como cada par `(i, w)` é calculado uma vez só, o custo é O(n × W). Para descobrir quais tarefas foram escolhidas, percorremos a tabela de volta: se `M[i][w]` for diferente de `M[i-1][w]`, a tarefa `i` entrou.

### Distribuição entre as pessoas

Como uma tarefa não pode ser dividida, cada pessoa é uma mochila. Esse problema é o Multiple Knapsack, que é NP-hard: não se conhece um jeito rápido de achar sempre a melhor resposta.

Por isso testamos as combinações de quem faz o quê (branch and bound). Quando uma combinação não tem mais como ficar melhor que a melhor já encontrada, paramos de testá-la. Para saber isso, usamos o Knapsack acima, que diz o máximo que ela ainda poderia render. Em sprints muito grandes a busca para em um limite e o plano é marcado como "não comprovadamente ótimo".

### Big O

| Parte | Big O |
|-------|-------|
| Knapsack (teto) | O(n × C) |
| Descobrir as tarefas escolhidas | O(n) |
| Distribuição entre as pessoas | O((m+1)^n) no pior caso |

`n` é o número de tarefas, `m` o número de pessoas e `C` a soma das capacidades.

O código está em [`shared/algorithms`](shared/algorithms).

## Tecnologias

- [Nuxt.js](https://nuxt.com/) (Vue.js)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [SQLite](https://www.sqlite.org/)
- [Node.js](https://nodejs.org/en) (**v26**)

## Como rodar o projeto

```bash
# usar a versão certa do Node
nvm use

# instalar dependências
npm install

# rodar em modo de desenvolvimento (http://localhost:3000)
npm run dev

# rodar os testes
npm test
```

O banco é criado em `.data/app.db` na primeira execução, já com uma sprint de exemplo. Para recomeçar do zero, apague a pasta `.data`.
