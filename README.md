# 🧾 Sistema de Gestão de Reuniões da Obra da Piedade - Congregação Cristã no Brasil

Aplicação desktop multiplataforma criada com **Tauri + React + TypeScript**, para facilitar o controle de reuniões, atendimentos e distribuição de cestas básicas.

---

## 📦 Tecnologias

- ⚛️ [React](https://reactjs.org/)
- 🧠 [TypeScript](https://www.typescriptlang.org/)
- 💄 [Chakra UI](https://chakra-ui.com/) — UI simples e acessível
- 🦀 [Tauri](https://tauri.app/) — Aplicação desktop nativa leve, rápida e segura (Rust + Web)
- 🛣️ [React Router DOM](https://reactrouter.com/) — Navegação entre telas
- 📁 Dropbox SDK (futuramente) — Integração com armazenamento em nuvem
- 📊 Exportação de relatórios em XLSX/PDF (em breve)

---

## 🧱 Estrutura do Projeto

```
src-tauri/             # Backend nativo e configurações do Tauri (Rust)
src/                   # Código fonte principal
├── renderer/          # Interface com React (client side)
│   ├── src/
│   │   ├── assets/         # Imagens, ícones e recursos visuais
│   │   ├── components/     # Componentes reutilizáveis
│   │   ├── hooks/          # Hooks customizados
│   │   ├── pages/          # Páginas principais
│   │   ├── routes/         # Definição das rotas
│   │   ├── services/       # Lógica de dados (mocks, api, etc)
│   │   ├── styles/         # Estilos globais
│   │   ├── types/          # Tipagens globais
│   │   ├── utils/          # Funções utilitárias
│   │   ├── App.tsx         # Componente raiz
│   │   ├── env.d.ts        # Tipagem do ambiente
│   │   ├── main.tsx        # Entrada principal do React
│   │   └── index.html      # HTML base
```

---

## 🚀 Como rodar o projeto

1. **Clone o repositório**

```bash
git clone https://github.com/Kronomant/MRCCB/tree/main
cd seu-repo
```

2. **Instale as dependências**

```bash
npm install
```

3. **Inicie o ambiente de desenvolvimento**

```bash
npm run dev
```

4. **Build para produção**

```bash
npm run build
```

---

## 🏷️ Lançamento de Novas Versões

O projeto possui um script automatizado que sincroniza a versão do `package.json` com os arquivos do Tauri (`tauri.conf.json`, `Cargo.toml`, etc).

Para subir uma nova versão, **não altere os arquivos manualmente**. Utilize os comandos abaixo:

```bash
# Para subir a última casa decimal (Correções - ex: 1.4.0 -> 1.4.1)
pnpm version patch

# Para subir a casa do meio (Novas funcionalidades - ex: 1.4.1 -> 1.5.0)
pnpm version minor

# Para subir a primeira casa (Grandes mudanças - ex: 1.5.0 -> 2.0.0)
pnpm version major
```
O script atualizará todos os arquivos necessários (JSON, TOML e Lock) e deixará tudo pronto (git add) para você dar o commit e gerar a Release no GitHub Actions!

-----

## 🗂️ Modelo de Dados: Atendimento

O objeto `Atendimento` agora inclui o campo `prontuarioNumber` para refletir o número real do prontuário (digitado), além do `prontuarioId`.

- `prontuarioId`: `number` — ID do prontuário (chave estrangeira)
- `prontuarioNumber`: `number` — Número do prontuário (visível ao usuário)
- `reunionId`: `number`
- `date`: `string` (YYYY-MM-DD)
- `aprovedValue`: `boolean`
- `value`: `number` — Valor em espécie
- `cardValue`: `number` — Valor em cartão (zero para registros antigos)
- `foodBasketQuantity`: `number`
- `onlyClothes`: `boolean`
- `emergency`: `boolean`
- `returned`: `boolean`
- `repeat`: `boolean`

Validação (Zod): todos os campos são validados em `src/renderer/src/schemas/atendimentoSchema.ts`.
Persistência: o campo `prontuarioNumber` é salvo na tabela `atendimentos`.

As reuniões criadas a partir desta versão usam campos separados para espécie e cartão nos
atendimentos. Reuniões existentes preservam o campo único e seus valores históricos.
O valor inicial da reunião é informado em espécie. Os totais da assistência somam espécie e
cartão; a auditoria, o saldo e o relatório de fechamento do caixa usam somente espécie.

---

## 🧪 Testes de Persistência

Um teste simples com `ts-node` valida a persistência do `prontuarioNumber`:

- Arquivo: `src/tests/atendimentoProntuarioNumber.test.ts`
- Script: `npm run test:atendimento`

Se ocorrer erro de versão do `better-sqlite3`, execute:

```bash
npm run rebuild:sqlite
```

Em seguida, rode o teste novamente.

---

## 🛠️ Funcionalidades (MVP)

- ✅ Cadastro e listagem de **reuniões**
- ✅ Registro de **atendimentos**
- ✅ Tabela interativa com **busca, filtros e paginação**
- ✅ Interface intuitiva e responsiva com Chakra UI
- 🔜 Exportação de relatórios
- 🔜 Integração com Dropbox
- 🔜 Autenticação (mínima)

---

## 🌿 Estratégia de Branches

Para manter o projeto organizado e com um fluxo de desenvolvimento eficiente, adotamos a seguinte estratégia de branches:

- **`main`**: Contém a versão mais estável e pronta para produção.
- **`dev`**: Branch de desenvolvimento principal. Todas as funcionalidades prontas são integradas aqui antes de irem para `main`.
- **`feature/nome-da-funcionalidade`**: Para cada nova funcionalidade ou melhoria, crie uma branch a partir de `dev`.

### 🔁 Fluxo de trabalho

1. Crie uma nova branch a partir de `dev`:

   ```bash
   git checkout dev
   git pull
   git checkout -b feature/nome-da-funcionalidade
   ```

2. Desenvolva sua funcionalidade.

3. Faça commit e push da branch:

   ```bash
   git add .
   git commit -m "feat: adiciona nome-da-funcionalidade"
   git push origin feature/nome-da-funcionalidade
   ```

4. Abra um **Pull Request** da sua branch para `dev`.

5. Após testes e validação, faremos o merge em `main` quando houver uma versão estável.

---

## ✨ Contribuição

Contribuições são muito bem-vindas! Abra uma issue ou envie um PR com suas ideias ou melhorias. 🙌

---

> Feito com 💙 para apoiar a organização e transparência nas ações sociais da Congregação Cristã no Brasil.
