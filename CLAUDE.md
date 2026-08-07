@AGENTS.md

# 🧠 AI Context & Rules: MaintenaSaaS (Front-end & Back-end)

## 🎯 1. Visão Geral do Projeto
* **O que é:** Sistema SaaS de gestão de ordens de serviço e chamados de manutenção para estabelecimentos comerciais (restaurantes, supermercados, açougues e clubes).
* **Público-Alvo:** Proprietários (visão analítica/dashboard), gerentes de unidades (abertura de chamados) e técnicos de manutenção (atendimento de campo).
* **Fase Atual:** Construção do MVP e prototipação funcional de interfaces e APIs.

## 🛠️ 2. Tech Stack
* **Front-end:** React - Next.js (App Router - pasta `src/app`), TypeScript e Tailwind CSS.
* **Back-end:** Node.js, Express, Fireorm (ORM para Firestore) e TypeScript.
* **Banco de Dados & Storage:** Firebase Firestore e Firebase Storage (com redundância de mídias no Cloudinary).
* **Autenticação:** Firebase Auth via Custom Claims para controle de papéis (*roles*).

## 🏛️ 3. Arquitetura e Padrões

### Front-end (Next.js App Router em /src)
* **Server vs Client Components:** Por padrão, criar componentes como **Server Components**. Usar `"use client"` estritamente quando houver interatividade (`useState`, `useEffect`, upload local).
* **Estrutura de Pastas (`src/`):**
    * `src/app`: Apenas rotas, layouts e pages.
    * `src/app/(auth)`: Rotas públicas de autenticação (ex: `/login`).
    * `src/app/(dashboard)`: Rotas privadas segmentadas por módulo (admin, chamados, manutenção).
    * `src/components`: Componentes reutilizáveis (UI/Shared).
    * `src/types`: Interfaces e tipagens globais.
    * `src/services`: Camada de chamadas HTTP (Axios/Fetch).

### Back-end (Node.js + Express + Fireorm)
* **Camadas Desacopladas:** Estrutura estrita em `models/` (coleções Fireorm), `repositories/` (abstração de dados), `services/` (regras de negócio), `controllers/` (manipulação HTTP) e `routes/`.
* **Multitenancy Global:** Todos os documentos do Firestore devem conter obrigatoriamente um `tenantId` para isolar dados entre diferentes clientes corporativos.

## 💼 4. Regras de Negócio Core (Extraídas do Áudio e Escopo)

* **Regra 1 (Capacidade e Perfis de Acesso):** O sistema deve comportar múltiplos perfis operacionais ativos (estimado em ~14 usuários iniciais entre gerentes, proprietários/sócios e equipe técnica).
    * **Proprietário / Sócio:** Acesso total a relatórios, métricas e acompanhamento global.
    * **Gerente de Unidade:** Acesso restrito à abertura de chamados da sua unidade específica.
    * **Técnico de Manutenção:** Acesso à fila operacional de chamados pendentes para execução em campo.
* **Regra 2 (Obrigatoriedade de Evidências Visuais):** O fluxo de abertura de chamados pelo gerente deve permitir o envio de imagens (fotos do equipamento/defeito) e suportar vídeos curtos da máquina com defeito.
* **Regra 3 (Geração e Rastreabilidade do Protocolo):** Todo chamado aberto pelo gerente deve gerar automaticamente um código/protocolo único de chamado (`CH-YYYY-XXX`).
* **Regra 4 (Ciclo de Vida do Chamado):** O status do chamado deve seguir o fluxo de estados estrito:
    * **`ABERTO`:** Estado inicial assim que o gerente envia o relato.
    * **`EM_ANDAMENTO`:** Quando o técnico assume o atendimento em campo.
    * **`FINALIZADO`:** Marcado exclusivamente pelo técnico após a resolução do problema, com registro da data de encerramento (`closedAt`).
* **Regra 5 (Painel Gerencial em Tempo Real):** O proprietário deve possuir um dashboard central com controle visual sobre o volume de chamados por unidade, agrupando contadores de chamados Abertos, Em Andamento e Finalizados.
* **Regra 6 (Estratégia de Redundância de Mídia):** Toda foto/vídeo de chamado deve passar por upload primário no Firebase Storage e espelhamento assíncrono no Cloudinary. Se a exibição do Firebase falhar, a URL do Cloudinary atua como fallback automático.
* **Regra 7 (Design System Minimalista e Mobile-First):** As telas para gerentes e técnicos devem priorizar usabilidade *mobile-first*, com botões táteis grandes para uso rápido em ambientes de trabalho (cozinhas, depósitos, açougues).

## 🧹 5. Clean Code & Style Guide
* **Nomenclatura:** Componentes React em `PascalCase`. Funções e variáveis em `camelCase`. Entidades Fireorm em `PascalCase`.
* **Tipagem Forte:** Proibido o uso de `any`. Tipos de retorno de funções e payloads de requisição devem ser estritamente declarados.
* **Separacao de Responsabilidades:** Manter arquivos de rotas enxutos, delegando tratamentos de upload e lógica aos `Services`.

## 🧪 6. Estratégia de Testes (TDD Guideline)
* Desenvolver componentes visuais e endpoints da API focando na validação dos fluxos do usuário (ex: abrir chamado sem foto, alterar status de chamado finalizado, bloqueio por tenant incompatível).

## 🌐 7. Idioma e Comunicação (Regra Estrita)
* **Idioma Padrão:** Todas as explicações, orientações do chat e comentários de código (`//`, `/** */`) DEVEM ser estritamente em **Português do Brasil (PT-BR)**.
* **Nomenclatura no Código:** Nomes de variáveis, arquivos e funções mantidos em inglês (`OrderService`, `createOrder`, `MediaService`).

## 🎨 8. Integração de UI (Mestre das Interfaces)
* **Referências Visuais:** O código base de prototipação está localizado na pasta `_prototypes/`. 
* **Regra de Uso:** A IA deve utilizar o HTML/Tailwind da pasta `_prototypes/` para estruturar os componentes e telas finais dentro da arquitetura limpa em `src/app/`.

## 🚀 9. Esteira de CI/CD e Qualidade (Pre-deploy)
* **Comandos Obrigatórios antes de Push/Deploy:**
    1. `npx tsc --noEmit`: Checagem rigorosa de tipos TypeScript.
    2. `npm run lint`: Validação de sintaxe e padrões.
    3. `npm run build`: Validação de build do Next.js / Node.js.