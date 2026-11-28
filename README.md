# FinanFlow – Sistema de Controle Financeiro Pessoal

Aplicação web de **Controle Financeiro Pessoal com Dashboard Interativo**, desenvolvida para o **Trabalho Prático 2 da disciplina de Engenharia de Prompt**, utilizando desenvolvimento assistido por Inteligência Artificial (**Google Antigravity**).

---

## Autor(a)

- **Nome:** `Lucas Melo Mendonça`
- **Curso / Turma:** `[DIGITE SEU CURSO E TURMA AQUI]`
- **Instituição:** `[DIGITE O NOME DA INSTITUIÇÃO AQUI]`
- **GitHub:** `https://github.com/[SEU-USUARIO-GITHUB]`

---

## Sobre o Projeto

O **FinanFlow** permite que qualquer pessoa organize suas receitas e despesas de forma simples, visual e rápida diretamente pelo navegador, sem precisar instalar bancos de dados ou servidores complexos.

### Funcionalidades Principais
- **Cartões de Resumo em Tempo Real:** calcula automaticamente o Saldo Atual, Total de Receitas e Total de Despesas.
- **Cadastro Completo de Lançamentos:** descrição, valor em Reais (R$), tipo (Receita ou Despesa), categoria e data.
- **Dashboard com Gráfico Interativo:** gráfico de rosca gerado nativamente em HTML5 Canvas mostrando o percentual de despesas por categoria.
- **Filtros e Busca:** filtre lançamentos por tipo, categoria ou digite palavras-chave na barra de pesquisa.
- **Persistência Local (`localStorage`):** seus dados permanecem salvos no navegador mesmo após fechar a página.
- **Modo Claro e Modo Escuro:** alternância de tema com salvamento de preferência.
- **Dados de Exemplo e Exportação CSV:** botão para carregar dados de demonstração com um clique e exportar o histórico para planilha Excel/CSV.

---

## Tecnologias Utilizadas

- **HTML5** (estrutura semântica)
- **CSS3** (layout responsivo com Flexbox/Grid e variáveis de tema)
- **JavaScript (ES6+)** (lógica de cálculos, filtros, `localStorage`, exportação CSV e gráfico em Canvas)

---

## Como Executar o Projeto

1. Faça o download ou clone este repositório:
   ```bash
   git clone https://github.com/[SEU-USUARIO-GITHUB]/finanflow-controle-financeiro.git
   ```
2. Abra a pasta do projeto no seu computador.
3. Dê um duplo clique no arquivo **`index.html`** para abrir no seu navegador (Chrome, Edge, Firefox etc.).
4. *(Opcional)* Clique no botão **"Carregar Exemplo"** no topo da página para testar imediatamente o dashboard com dados preenchidos.

---

## Engenharia de Prompt Aplicada

A aplicação foi construída de forma incremental por meio de prompts estruturados:

1. **Estrutura Inicial:** definição do papel da IA, arquitetura em 3 arquivos (`index.html`, `style.css`, `app.js`), cartões de indicadores e formulário de lançamentos.
2. **Funcionalidades e BI:** inclusão de persistência com `localStorage`, filtros combinados, gráfico de despesas por categoria em Canvas e exportação CSV.
3. **Melhorias de Interface (UI/UX):** criação do Modo Escuro, responsividade para celular, notificações visuais (*toast*) e botão de dados de demonstração.
4. **Correção de Problemas:** validação impedindo valores zerados/negativos, padronização monetária brasileira (`pt-BR / BRL`) e limpeza correta do gráfico quando não há despesas.

---

## Capturas de Tela

- Tela Principal (Dashboard)
- <img width="734" height="897" alt="Captura de tela 2026-11-28 114232" src="https://github.com/user-attachments/assets/b8bb6b46-8c3f-4f0a-823f-b787cc84a5c5" />
<img width="744" height="910" alt="Captura de tela 2026-11-28 113906" src="https://github.com/user-attachments/assets/c5d420e2-9031-4a7c-ad26-f5cb0a674ddd" />

- Modo Escuro e Filtros
<img width="767" height="909" alt="Captura de tela 2026-11-28 113953" src="https://github.com/user-attachments/assets/e58e8f8c-a21f-409c-bc78-4b524d006999" />
<img width="757" height="914" alt="Captura de tela 2026-11-28 113913" src="https://github.com/user-attachments/assets/794aac49-88e1-44d0-896b-c8c55fa23173" />

---

## Licença

Projeto desenvolvido para fins educacionais na disciplina de Engenharia de Prompt (2026).
