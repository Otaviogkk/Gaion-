# 📋 Planejamento Estratégico e Operacional - Projeto Gaion (2 Meses / 8 Semanas)

> **Projeto:** Gaion (Marketplace de Terrenos e Loteamentos)  
> **Duração:** 8 Semanas (2 Meses)  
> **Stack Principal:** Python (Flask, SQLite), HTML5/CSS3/JavaScript (Modular e Componentizado), Google/Meta Ads.

---

## 👥 Equipe e Atribuições Principais

| Membro | Cargo / Foco | Responsabilidade Chave |
| :--- | :--- | :--- |
| **Otávio** | Front-end & Assistente de Back-end | Telas, componentes visuais, responsividade mobile-first, integração via `fetch`/`Axios` com o backend, modais, formulários dinâmicos e apoio a rotas auxiliares. |
| **Cauã** | Back-end Lead | Arquitetura de banco de dados (SQLite), segurança/autenticação (JWT/Sessões/Hash de senhas), criação e validação de APIs REST (`api1.py`), rotas de busca avançada, favoritos, uploads seguros e CRUD. |
| **Rauan** | Marketing: Branding & Copywriting | Tom de voz da marca, redação persuasiva do site (textos, CTAs, descrições), roteiros de conteúdo/vídeo, e-mails transacionais e artigos sobre investimento em terrenos. |
| **Jadsom** | Marketing: Aquisição, Tráfego & Parcerias | Estrutura de funil de vendas, planejamento de campanhas (Google Ads & Meta Ads), captação de loteadoras, imobiliárias e proprietários para cadastrarem lotes. |
| **Gabriel Sousa** | Marketing: Design, Social Media & Engajamento | Identidade visual das redes, criação de posts/carrosséis/reels, materiais promocionais, banners para o site e gerenciamento da comunidade. |

---

## 🗓️ Cronograma Semanal Detalhado

```mermaid
flowchart TD
    subgraph Mês 1 - Estruturação e Core do Marketplace
        S1["Semana 1: Fundação & Segurança"] --> S2["Semana 2: Cadastro de Terrenos & Identidade Visual"]
        S2 --> S3["Semana 3: Página de Detalhes & Galeria + Linha Editorial"]
        S3 --> S4["Semana 4: Busca Avançada, Filtros & Primeiras Loteadoras"]
    end
    subgraph Mês 2 - Gestão, Conversão e Lançamento
        S4 --> S5["Semana 5: Painel do Vendedor & Sistema de Favoritos"]
        S5 --> S6["Semana 6: Fluxo de Contato/WhatsApp & Campanhas Piloto"]
        S6 --> S7["Semana 7: Refinamento Mobile-First & Aquisição Agressiva"]
        S7 --> S8["Semana 8: Lançamento Oficial (Go-to-Market) & Otimização"]
    end
```

---

## 🟢 MÊS 1: Estruturação, Conexão com API e Posicionamento

### 📍 Semana 1: Fundação, Autenticação Segura e Posicionamento de Marca
* **Objetivo:** Blindar a segurança do sistema de login/cadastro e definir a persona e voz da Gaion.

#### Tarefas por Membro:
- [ ] **Cauã (Back-end)**:
  - [ ] Refatorar sistema de autenticação no `api1.py`: implementar hashing seguro de senhas (`bcrypt` / `werkzeug.security`).
  - [ ] Configurar autenticação via Token JWT (`Flask-JWT-Extended`) ou sessões seguras com cookies `HttpOnly`.
  - [ ] Proteger rotas autenticadas com decorators para evitar requisições forjadas.
- [ ] **Otávio (Front-end/Back Assist.)**:
  - [ ] Revisar formulários de Login e Cadastro (`Conta/` e modais) para armazenar o token JWT de forma segura no `localStorage`/`sessionStorage`.
  - [ ] Implementar interceptador de requisições JS (`fetch` com headers `Authorization: Bearer <token>`).
  - [ ] Implementar validação visual de formulário no front (senhas fracas, e-mail inválido, confirmação de senha).
- [ ] **Rauan (Marketing/Copy)**:
  - [ ] Criação do **Manual de Tom de Voz da Gaion** (formal vs acessível, focado em segurança e oportunidade).
  - [ ] Redação das mensagens do sistema (toasts de boas-vindas, erros amigáveis de login e e-mails de confirmação).
- [ ] **Jadsom (Marketing/Tráfego)**:
  - [ ] Mapeamento de concorrentes diretos (outros marketplaces de loteamentos/imóveis) e análise de palavras-chave no Google Keyword Planner.
  - [ ] Configuração da conta de anúncios (Google Ads, Meta Business Manager e Pixel da Gaion).
- [ ] **Gabriel Sousa (Social Media/Design)**:
  - [ ] Criação do Brand Kit inicial para redes sociais (paleta de cores, tipografia, templates de posts no Canva/Figma).
  - [ ] Criação e padronização dos perfis oficiais (Instagram, LinkedIn e YouTube).

---

### 📍 Semana 2: Cadastro de Anúncios e Validação de Imagens
* **Objetivo:** Permitir que qualquer vendedor cadastrado envie dados e fotos reais do terreno.

#### Tarefas por Membro:
- [ ] **Cauã (Back-end)**:
  - [ ] Aprimorar rota `POST /api/terrenos` com tratamento rígido de arquivos (limite de 5MB por foto, extensões `.jpg`, `.jpeg`, `.png`, `.webp`).
  - [ ] Gerar nomes únicos e seguros para as fotos (`uuid4`) e salvar referências na tabela de imagens do banco de dados SQLite.
  - [ ] Criar rota auxiliar `GET /api/terrenos/meus-anuncios` para listar terrenos apenas do usuário autenticado.
- [ ] **Otávio (Front-end/Back Assist.)**:
  - [ ] Criar o formulário completo de cadastro de terrenos no `painel.html` com suporte a `FormData` e upload múltiplo de fotos.
  - [ ] Adicionar preview instantâneo das fotos antes de enviar para o servidor.
  - [ ] Campos específicos: título, preço, cidade/bairro, área total ($m^2$), frente, fundo, topografia, zoneamento e infraestrutura (água, luz, asfalto).
- [ ] **Rauan (Marketing/Copy)**:
  - [ ] Elaboração da Copy da página de conversão para vendedores: *"Por que anunciar seu terreno na Gaion?"*.
  - [ ] Criação de guia rápido de instruções para o vendedor tirar boas fotos do terreno.
- [ ] **Jadsom (Marketing/Parcerias)**:
  - [ ] Criação da lista de prospecção (cold outreach) com 50 imobiliárias e corretores autônomos da região foco para convite de cadastro inicial.
- [ ] **Gabriel Sousa (Social Media/Design)**:
  - [ ] Publicação dos 3 primeiros posts institucionais de apresentação da Gaion: *"Quem somos"*, *"O que é a Gaion"* e *"O futuro do mercado de lotes"*.

---

### 📍 Semana 3: Página de Detalhes do Terreno e Galeria
* **Objetivo:** Tornar a página do anúncio (`detalhes.html`) completa, atrativa e informativa para o comprador.

#### Tarefas por Membro:
- [ ] **Cauã (Back-end)**:
  - [ ] Otimizar rota `GET /api/terrenos/<id>` para retornar dados completos do vendedor (nome, contato, verificação) e lista ordenada de URLs das fotos.
  - [ ] Criar contador de visualizações simples para cada terreno (`views_count`).
- [ ] **Otávio (Front-end/Back Assist.)**:
  - [ ] Construir a página `detalhes.html`:
    - [ ] Galeria de fotos principal com miniatura clicável ou carrossel interativo.
    - [ ] Tabela/cards de especificações técnicas (área, dimensões, infraestrutura).
    - [ ] Card fixo do vendedor com foto, nome e botão de ação para contato.
    - [ ] Integração de mapa interativo (Leaflet.js com OpenStreetMap ou Google Maps Embed).
- [ ] **Rauan (Marketing/Copy)**:
  - [ ] Criação de roteiro para o vídeo de apresentação do marketplace.
  - [ ] Redação de 2 artigos para o futuro blog/seção de notícias: *"O que avaliar antes de comprar um lote"* e *"Vantagens de investir em terrenos na planta"*.
- [ ] **Jadsom (Marketing/Aquisição)**:
  - [ ] Criação da Landing Page de captação de corretores parceiros com formulário de pré-cadastro.
  - [ ] Estruturação de mensagem de abordagem para WhatsApp/LinkedIn focada em corretores de loteamentos.
- [ ] **Gabriel Sousa (Social Media/Design)**:
  - [ ] Criação de carrossel educativo no Instagram: *"5 erros clássicos ao comprar um terreno"* (atração de compradores).
  - [ ] Criação dos banners comemorativos e destaques do perfil.

---

### 📍 Semana 4: Busca Avançada, Filtros e Lista de Terrenos
* **Objetivo:** Facilitar que o comprador encontre rapidamente o terreno ideal por cidade, preço e tamanho.

#### Tarefas por Membro:
- [ ] **Cauã (Back-end)**:
  - [ ] Atualizar rota `GET /api/terrenos` com suporte a query params (`?cidade=X&min_preco=Y&max_preco=Z&min_area=W&topografia=T`).
  - [ ] Implementar paginação no backend (`?page=1&limit=12`) para manter a API rápida e eficiente.
- [ ] **Otávio (Front-end/Back Assist.)**:
  - [ ] Construir a interface de filtros na página de listagem (`busca.html` / `iniciar.html`):
    - [ ] Sliders/inputs de preço (mínimo e máximo) e área ($m^2$).
    - [ ] Dropdown de cidades e bairros com preenchimento automático.
    - [ ] Cards de terreno com efeito hover, badges (ex: "Oportunidade", "Destaque") e skeleton loading durante a busca.
- [ ] **Rauan (Marketing/Copy)**:
  - [ ] Revisão de todas as microcopys dos filtros (tooltips de ajuda, mensagens de *"Nenhum terreno encontrado com esses filtros, que tal tentar..."*).
- [ ] **Jadsom (Marketing/Tráfego)**:
  - [ ] Configuração de campanhas de Search no Google Ads: termos como *"terrenos à venda em [Região]"*, *"lotes em condomínio fechado"*.
  - [ ] Validação das tags de rastreamento (Google Tag Manager, eventos de clique e conversão).
- [ ] **Gabriel Sousa (Social Media/Design)**:
  - [ ] Design dos criativos estáticos e animados (formatos 1:1 e 9:16) para os primeiros testes de anúncios pagos.
  - [ ] Cobertura em Stories dos bastidores do desenvolvimento da plataforma.

---

## 🔵 MÊS 2: Painel do Vendedor, Conversão e Lançamento

### 📍 Semana 5: Painel do Vendedor Completo (CRUD) e Favoritos
* **Objetivo:** Permitir que o vendedor gerencie seus anúncios e que compradores salvem seus lotes preferidos.

#### Tarefas por Membro:
- [ ] **Cauã (Back-end)**:
  - [ ] Criar rotas de edição e exclusão: `PUT /api/terrenos/<id>` e `DELETE /api/terrenos/<id>`.
  - [ ] Criar tabela `favoritos` no banco e endpoints `POST /api/favoritos/<id_terreno>`, `DELETE /api/favoritos/<id_terreno>` e `GET /api/favoritos/meus`.
- [ ] **Otávio (Front-end/Back Assist.)**:
  - [ ] Construir a área **"Meus Anúncios"** no `painel.html`: lista com botão de "Editar preço/descrição" e "Excluir anúncio (com modal de confirmação)".
  - [ ] Implementar o botão de "Coração/Favoritar" nos cards de terrenos com atualização em tempo real sem recarregar a página.
  - [ ] Criar aba **"Meus Favoritos"** dentro de `Perfil/perfil.html`.
- [ ] **Rauan (Marketing/Copy)**:
  - [ ] Redação das notificações e mensagens de e-mail: *"Seu terreno teve 50 visualizações esta semana!"* e boas-vindas ao favoritar um imóvel.
- [ ] **Jadsom (Marketing/Parcerias)**:
  - [ ] Realização de reuniões/contatos com os primeiros 10 corretores cadastrados para coletar feedbacks sobre a facilidade de postar anúncio.
- [ ] **Gabriel Sousa (Social Media/Design)**:
  - [ ] Série de vídeos rápidos (Reels/TikTok): *"Como anunciar seu terreno de graça em menos de 2 minutos na Gaion"*.

---

### 📍 Semana 6: Finalização de Compra (WhatsApp) e Toasts Visuais
* **Objetivo:** Integrar a ponte direta entre o comprador interessado e o vendedor via WhatsApp e elevar o padrão visual (UI/UX).

#### Tarefas por Membro:
- [ ] **Cauã (Back-end)**:
  - [ ] Implementar rota de geração de link direto para WhatsApp com mensagem parametrizada (ex: `https://wa.me/55DDDNUMERO?text=Olá, vi o anúncio do terreno X (Código #123) na Gaion e gostaria de mais informações`).
  - [ ] Implementar rota segura de "Esqueci minha senha" com geração de token temporário de recuperação.
- [ ] **Otávio (Front-end/Back Assist.)**:
  - [ ] Substituir todos os `alert()` e `confirm()` nativos do navegador por uma biblioteca moderna e leve de **Toasts/Notificações** (ex: Toastify.js ou SweetAlert2).
  - [ ] Adicionar o botão flutuante e principal de "Chamar no WhatsApp" na página de detalhes e no fluxo de compra.
- [ ] **Rauan (Marketing/Copy)**:
  - [ ] Otimização do texto da mensagem padrão do WhatsApp para maximizar a resposta dos vendedores.
  - [ ] Estruturação da página "Sobre Nós" e "Termos de Uso e Privacidade" da plataforma.
- [ ] **Jadsom (Marketing/Tráfego)**:
  - [ ] Lançamento de campanha piloto de tráfego com orçamento reduzido para validar o custo por lead (CPL) e taxa de cliques nos botões de WhatsApp.
- [ ] **Gabriel Sousa (Social Media/Design)**:
  - [ ] Criação de posts no formato "Imóvel em Destaque da Semana", apresentando os melhores lotes cadastrados na plataforma.

---

### 📍 Semana 7: Testes, Responsividade Mobile-First e Refinamento
* **Objetivo:** Garantir que o site funcione de maneira impecável em celulares e que a tração de marketing seja acelerada.

#### Tarefas por Membro:
- [ ] **Cauã (Back-end)**:
  - [ ] Realizar auditoria de desempenho nas queries SQL (adicionar índices nas colunas `cidade`, `preco`, `id_usuario`).
  - [ ] Configurar CORS rigoroso e tratamento global de erros (retornar JSON padronizado com `{ "sucesso": false, "mensagem": "..." }`).
- [ ] **Otávio (Front-end/Back Assist.)**:
  - [ ] Testes e ajustes Mobile-First em todos os breakpoints (smartphones pequenos, médios, tablets e desktops).
  - [ ] Garantir que a `Sidebar`, o menu mobile e os carrosséis de imagens tenham toque fluido e sem quebras de layout.
- [ ] **Rauan (Marketing/Copy)**:
  - [ ] Revisão ortográfica e de clareza em 100% das páginas do site.
  - [ ] Redação do Release Oficial de Lançamento da Gaion para distribuição em portais locais e redes sociais.
- [ ] **Jadsom (Marketing/Tráfego)**:
  - [ ] Escala das campanhas vencedoras do teste da Semana 6 (Meta Ads e Google Ads).
  - [ ] Criação de relatórios de métricas (Custo por Clique, Taxa de Conversão, Leads gerados).
- [ ] **Gabriel Sousa (Social Media/Design)**:
  - [ ] Criação do material visual de contagem regressiva para o Lançamento Oficial.
  - [ ] Organização de depoimentos de corretores/usuários que participaram do período de teste.

---

### 📍 Semana 8: Lançamento Oficial (Go-to-Market) & Otimização Contínua
* **Objetivo:** Lançamento público oficial, monitoramento em tempo real e consolidação das métricas.

#### Tarefas por Membro:
- [ ] **Cauã (Back-end)**:
  - [ ] Monitoramento de logs em produção, correção imediata de eventuais bugs (hotfixes) e rotina de backup do banco de dados `cadastro.db`.
- [ ] **Otávio (Front-end/Back Assist.)**:
  - [ ] Suporte imediato a ajustes de interface com base no feedback dos primeiros visitantes reais.
  - [ ] Análise de velocidade de carregamento (Google PageSpeed Insights) e otimização de imagens estáticas.
- [ ] **Rauan (Marketing/Copy)**:
  - [ ] Acompanhamento do engajamento dos e-mails e respostas nas mensagens.
  - [ ] Ajuste fino de copys de conversão com base nos dados de navegação.
- [ ] **Jadsom (Marketing/Tráfego)**:
  - [ ] Monitoramento diário do ROI de tráfego pago, ajustando lances e públicos (lookalike/compradores de imóveis).
  - [ ] Apresentação do relatório consolidado do primeiro mês de operação.
- [ ] **Gabriel Sousa (Social Media/Design)**:
  - [ ] Post oficial de lançamento em formato de vídeo/carrossel de alto impacto.
  - [ ] Interação ativa com comentários, mensagens diretas (DMs) e criação de comunidade engajada.

---

## 📊 Matriz de Entregáveis Finais

### 💻 Desenvolvimento (Dev Team)
- [ ] Autenticação robusta (JWT / Sessões protegidas + senhas com hash)
- [ ] Upload e validação segura de múltiplas fotos por terreno
- [ ] Página de Detalhes com galeria, dados técnicos e mapas integrados
- [ ] Busca com filtros (preço, localização, tamanho) e paginação
- [ ] Painel do Vendedor com CRUD completo (Cadastrar, Editar, Excluir)
- [ ] Sistema de Favoritos sincronizado com o banco de dados
- [ ] Redirecionamento automático e inteligente para WhatsApp do vendedor
- [ ] Layout 100% responsivo (Mobile-First) e alertas modernos (Toasts)

### 📣 Marketing & Crescimento (Growth Team)
- [ ] Identidade de Marca, Brand Kit e Manual de Tom de Voz
- [ ] Redes sociais estruturadas com linha editorial e posts educativos
- [ ] Textos e copys de alta conversão para compradores e vendedores
- [ ] Captação ativa de 30+ imobiliárias/corretores e lotes cadastrados
- [ ] Campanhas de Google Ads e Meta Ads configuradas e otimizadas
- [ ] Estrutura de métricas (Pixel, Analytics, Relatórios semanais)

---

## 🔄 Ritos e Reuniões de Acompanhamento

1. **Segunda-feira (30 min - Kickoff Semanal)**:
   - Alinhamento das tarefas da semana de cada membro.
   - Resolução de impedimentos e dependências entre Front, Back e Marketing.
2. **Quarta-feira (Check-in Assíncrono via WhatsApp/Discord)**:
   - Mensagem rápida de status: *"O que fiz ontem | O que farei hoje | Estou travado em algo?"*.
3. **Sexta-feira (45 min - Review & Demo)**:
   - Apresentação das telas e rotas finalizadas no código.
   - Apresentação das métricas de marketing, posts e campanhas alcançadas.
