# 📋 Planejamento Estratégico e Operacional - Projeto Gaion (10 Semanas / 2,5 Meses)

> **Projeto:** Gaion (Marketplace de Terrenos e Loteamentos)  
> **Duração:** 10 Semanas (~2 Meses e Meio)  
> **Stack Principal:** Python (Flask, SQLite), HTML5/CSS3/JavaScript Modular, Leaflet/Maps, Google Ads & Meta Ads.

---

## 👥 Equipe e Atribuições Principais

| Membro | Cargo / Foco | Responsabilidade Chave |
| :--- | :--- | :--- |
| **Otávio** | Front-end & Assistente de Back-end | Construção de interfaces, responsividade mobile-first, integração API com JavaScript (`fetch`/`Axios`), modais, componentes dinâmicos e apoio a rotas backend. |
| **Cauã** | Back-end Lead | Arquitetura de banco de dados (SQLite), segurança e autenticação (JWT/Sessões/Hash), APIs RESTful (`api1.py`), otimização de queries, uploads, filtros e CRUDs. |
| **Rauan** | Marketing: Branding & Copywriting | Tom de voz da marca, redação persuasiva do site (textos, CTAs, descrições), roteiros de vídeos, e-mails transacionais e artigos sobre investimentos. |
| **Jadsom** | Marketing: Aquisição, Tráfego & Parcerias | Funil de aquisição de compradores e vendedores, gestão de campanhas (Google Ads & Meta Ads), captação de loteadoras e imobiliárias parceiras. |
| **Gabriel Sousa** | Marketing: Design, Social Media & Engajamento | Identidade visual das redes, criação de criativos/banners, produção de reels/carrosséis educativos e gestão de comunidade e leads. |

---

## 🗓️ Visão Geral das Fases (10 Semanas)

```mermaid
flowchart TD
    subgraph Fase 1 - Fundação e Segurança
        S1["Semana 1: Segurança, Sessões & Posicionamento"] --> S2["Semana 2: Base do Banco de Dados & Brand Kit"]
    end
    subgraph Fase 2 - Core do Marketplace e Mídia
        S2 --> S3["Semana 3: Cadastro de Terrenos & Uploads de Fotos"]
        S3 --> S4["Semana 4: Página de Detalhes, Galeria & Mapas"]
    end
    subgraph Fase 3 - Experiência do Comprador e Filtros
        S4 --> S5["Semana 5: Busca Avançada, Filtros & Paginação"]
        S5 --> S6["Semana 6: Sistema de Favoritos & Primeiras Parcerias"]
    end
    subgraph Fase 4 - Painel do Vendedor e Conversão
        S6 --> S7["Semana 7: Painel do Vendedor (CRUD Completo)"]
        S7 --> S8["Semana 8: Fluxo WhatsApp, Toasts & Testes de Tráfego"]
    end
    subgraph Fase 5 - Testes Finais e Lançamento Oficial
        S8 --> S9["Semana 9: Auditoria Mobile-First, Beta Fechado & Aquisição"]
        S9 --> S10["Semana 10: Lançamento Oficial (Go-to-Market) & Otimização"]
    end
```

---

## 🟢 FASE 1: Fundação, Segurança e Arquitetura (Semanas 1 e 2)

### 📍 Semana 1: Segurança da API, Autenticação e Posicionamento de Marca
* **Objetivo da Semana:** Estabelecer a segurança base de usuários/senhas e criar a identidade textual da marca.

#### Tarefas por Membro:
- [ ] **Cauã (Back-end)**:
  - [ ] Refatorar autenticação no `api1.py` com hashing seguro de senhas (`bcrypt` ou `werkzeug.security`).
  - [ ] Implementar autenticação via JWT (`Flask-JWT-Extended`) ou sessões seguras com cookies `HttpOnly` e `SameSite`.
  - [ ] Criar decoradores para proteger rotas autenticadas, impedindo que usuários manipulem IDs de terceiros.
- [ ] **Otávio (Front-end/Back Assist.)**:
  - [ ] Atualizar as telas e modais de login/cadastro (`Conta/` e componentes) para lidar com o token JWT de forma segura.
  - [ ] Criar utilitário JS de requisições autenticadas para injetar automaticamente o header `Authorization: Bearer <token>`.
  - [ ] Implementar validação visual imediata nos inputs (senhas fracas, e-mail inválido, confirmação de senha).
- [ ] **Rauan (Marketing/Copy)**:
  - [ ] Criação do **Manual de Tom de Voz da Gaion** (linguagem acessível, transparente e focada em valor patrimonial).
  - [ ] Redação dos textos institucionais da Home e das mensagens de erro e sucesso do sistema.
- [ ] **Jadsom (Marketing/Tráfego)**:
  - [ ] Estudo de mercado e concorrência: mapear os 5 principais portais imobiliários da região e palavras-chave mais buscadas.
  - [ ] Criação e configuração das contas de anúncio no **Google Ads** e **Meta Business Suite**.
- [ ] **Gabriel Sousa (Social Media/Design)**:
  - [ ] Criação do Brand Kit visual oficial (paleta de cores, tipografia, ícones e grids de design no Canva/Figma).
  - [ ] Padronização visual dos perfis da Gaion (Instagram, LinkedIn, Facebook e TikTok).

---

### 📍 Semana 2: Modelagem de Dados, Infraestrutura e Primeiros Conteúdos
* **Objetivo da Semana:** Deixar o banco de dados pronto para terrenos com fotos e iniciar a autoridade nas redes.

#### Tarefas por Membro:
- [ ] **Cauã (Back-end)**:
  - [ ] Modelar e migrar o banco SQLite (`cadastro.db`) para suportar: tabela de terrenos completa, tabela de imagens relacionadas e tabela de logs.
  - [ ] Criar rotas para recuperação de perfil do usuário (`GET /api/usuario/me` e `PUT /api/usuario/me`).
- [ ] **Otávio (Front-end/Back Assist.)**:
  - [ ] Estruturar a página de Perfil do Usuário (`Perfil/perfil.html`), permitindo visualizar e editar dados de contato e foto de perfil.
  - [ ] Padronizar os estilos globais de botões, formulários e tipografia (`Universal/global.css`).
- [ ] **Rauan (Marketing/Copy)**:
  - [ ] Roteirizar série de 4 posts para o Instagram: *"Por que investir em terrenos é mais seguro que a poupança?"*.
  - [ ] Escrever o texto da página de "Termos de Uso" e "Política de Privacidade" da plataforma.
- [ ] **Jadsom (Marketing/Tráfego)**:
  - [ ] Configuração do Google Tag Manager (GTM) e instalação do Pixel da Meta no projeto.
  - [ ] Estruturação do funil de tráfego para atração de vendedores e compradores.
- [ ] **Gabriel Sousa (Social Media/Design)**:
  - [ ] Design e publicação dos 3 primeiros posts institucionais de apresentação oficial da Gaion.
  - [ ] Criação de templates padrão para stories de novidades e bastidores.

---

## 🟡 FASE 2: Core do Marketplace - Anúncios, Mídia e Detalhes (Semanas 3 e 4)

### 📍 Semana 3: Cadastro de Terrenos e Upload Seguro de Mídia
* **Objetivo da Semana:** Possibilitar o cadastro visual completo de lotes com envio de múltiplas fotos.

#### Tarefas por Membro:
- [ ] **Cauã (Back-end)**:
  - [ ] Criar a rota `POST /api/terrenos` recebendo `multipart/form-data` com validação de extensão (`.png`, `.jpg`, `.jpeg`, `.webp`) e tamanho máximo (5MB).
  - [ ] Gerar hash único (`uuid`) para os arquivos salvos em disco e gravar os caminhos no banco de dados.
- [ ] **Otávio (Front-end/Back Assist.)**:
  - [ ] Criar o formulário completo de cadastro de terrenos no `painel.html` com suporte a drag-and-drop e seleção múltipla de fotos.
  - [ ] Implementar visualização prévia (thumbnail preview) das imagens com opção de remover foto antes do envio.
  - [ ] Incluir campos técnicos: área total ($m^2$), testada/frente, fundo, topografia (plano/aclive/declive) e infraestrutura.
- [ ] **Rauan (Marketing/Copy)**:
  - [ ] Redação da página explicativa para proprietários e corretores: *"Como cadastrar seu terreno para vender mais rápido"*.
  - [ ] Criação de modelo de texto persuasivo padrão para descrição de lotes.
- [ ] **Jadsom (Marketing/Parcerias)**:
  - [ ] Montagem da lista de prospecção com 60 corretores de imóveis e loteadoras da região para parceria piloto.
  - [ ] Criação do script de abordagem via WhatsApp e Direct.
- [ ] **Gabriel Sousa (Social Media/Design)**:
  - [ ] Produção de carrossel no Instagram: *"3 coisas que valorizam um terreno antes da venda"*.
  - [ ] Criação de banners promocionais para a Home da Gaion.

---

### 📍 Semana 4: Página de Detalhes do Terreno, Galeria e Mapas
* **Objetivo da Semana:** Permitir que o comprador veja todos os detalhes, fotos em alta resolução e a localização do terreno.

#### Tarefas por Membro:
- [ ] **Cauã (Back-end)**:
  - [ ] Otimizar o endpoint `GET /api/terrenos/<id>` trazendo fotos ordenadas, dados do proprietário/corretor e contador de acessos (`views_count`).
  - [ ] Criar endpoint `GET /api/terrenos/destaques` para carregar os terrenos mais visitados na home.
- [ ] **Otávio (Front-end/Back Assist.)**:
  - [ ] Construir a página `detalhes.html`:
    - [ ] Galeria de fotos responsiva com carrossel dinâmico e modal de zoom.
    - [ ] Grid organizado com todas as características do lote (água, energia, asfalto, documentação/escritura).
    - [ ] Card de contato do anunciante com botão de ação principal.
    - [ ] Integração de mapa interativo (Leaflet.js com OpenStreetMap ou Google Maps Embed).
- [ ] **Rauan (Marketing/Copy)**:
  - [ ] Roteirizar vídeo curto de demonstração da navegação na página de detalhes.
  - [ ] Redação de 2 artigos educativos para blog/artigos da Gaion sobre documentação de terrenos.
- [ ] **Jadsom (Marketing/Parcerias)**:
  - [ ] Início do contato ativo com a lista de 60 corretores para cadastro dos primeiros 20 lotes reais na plataforma.
- [ ] **Gabriel Sousa (Social Media/Design)**:
  - [ ] Produção de Reels demonstrando como é fácil visualizar as medidas e fotos de um lote na Gaion.
  - [ ] Criação de identidade visual para o selo *"Terreno Verificado"*.

---

## 🟠 FASE 3: Experiência do Comprador e Filtros Inteligentes (Semanas 5 e 6)

### 📍 Semana 5: Busca Avançada, Filtros e Paginação
* **Objetivo da Semana:** Permitir que o comprador filtre terrenos por preço, tamanho, cidade e tipo de terreno com alta velocidade.

#### Tarefas por Membro:
- [ ] **Cauã (Back-end)**:
  - [ ] Refatorar a rota `GET /api/terrenos` para aceitar múltiplos filtros via query parameters (`?min_preco=...&max_preco=...&cidade=...&area_min=...&topografia=...`).
  - [ ] Implementar paginação no backend (`?page=1&limit=12`) e retorno do total de páginas.
  - [ ] Criar índices nas colunas mais consultadas do SQLite para garantir consultas instantâneas.
- [ ] **Otávio (Front-end/Back Assist.)**:
  - [ ] Construir a barra lateral e superior de filtros na página `busca.html` / `iniciar.html`:
    - [ ] Sliders interativos de faixa de preço e metragem ($m^2$).
    - [ ] Checkboxes de infraestrutura (água encanada, rede elétrica, pavimentação).
    - [ ] Cards de terrenos com skeleton loading durante o carregamento dos dados.
    - [ ] Navegação por páginas (paginação visual numerada).
- [ ] **Rauan (Marketing/Copy)**:
  - [ ] Otimização dos textos de busca vazia (*"Ops! Não encontramos terrenos com esses filtros. Que tal expandir a busca para cidades vizinhas?"*).
  - [ ] Criação de títulos chamativos para as categorias de busca (ex: *"Lotes em Condomínio"*, *"Chácaras & Sítios"*).
- [ ] **Jadsom (Marketing/Tráfego)**:
  - [ ] Configuração de campanhas de pesquisa no Google Ads direcionando para termos específicos (ex: *"terrenos baratos em [cidade]"*).
- [ ] **Gabriel Sousa (Social Media/Design)**:
  - [ ] Criativos visuais para anúncios de busca (formatos 1:1 e stories) destacando os melhores filtros da plataforma.

---

### 📍 Semana 6: Sistema de Favoritos e Lista de Desejos
* **Objetivo da Semana:** Permitir que o usuário salve e acompanhe seus terrenos favoritos na conta.

#### Tarefas por Membro:
- [ ] **Cauã (Back-end)**:
  - [ ] Criar tabela `favoritos` (relacionando `id_usuario` e `id_terreno`).
  - [ ] Criar rotas: `POST /api/favoritos/<id>`, `DELETE /api/favoritos/<id>` e `GET /api/favoritos/meus`.
- [ ] **Otávio (Front-end/Back Assist.)**:
  - [ ] Adicionar botão de coração ("Favoritar") interativo nos cards e na página de detalhes, com animação visual.
  - [ ] Desenvolver a aba/página **"Meus Terrenos Favoritos"** dentro do perfil do usuário.
- [ ] **Rauan (Marketing/Copy)**:
  - [ ] Criação de e-mails transacionais e notificações de alerta: *"Um terreno que você favoritou mudou de preço!"*.
- [ ] **Jadsom (Marketing/Parcerias)**:
  - [ ] Acompanhamento dos corretores que cadastraram os primeiros anúncios e coleta de métricas de interesse.
- [ ] **Gabriel Sousa (Social Media/Design)**:
  - [ ] Post educativo: *"Como salvar e comparar seus lotes favoritos na Gaion"*.
  - [ ] Stories interativos com enquetes de preferências de localização.

---

## 🟣 FASE 4: Painel do Vendedor, Checkout e Conversão (Semanas 7 e 8)

### 📍 Semana 7: Painel do Vendedor Completo (Gestão e Edição)
* **Objetivo da Semana:** Dar controle total ao vendedor para editar valores, alterar fotos ou pausar anúncios.

#### Tarefas por Membro:
- [ ] **Cauã (Back-end)**:
  - [ ] Criar rotas de atualização e remoção: `PUT /api/terrenos/<id>` e `DELETE /api/terrenos/<id>` com checagem rigorosa de propriedade.
  - [ ] Criar rota de status do anúncio: `PATCH /api/terrenos/<id>/status` (Ativo / Pausado / Vendido).
- [ ] **Otávio (Front-end/Back Assist.)**:
  - [ ] Construir a dashboard **"Meus Anúncios"** no `painel.html`:
    - [ ] Lista com tabela ou cards dos imóveis cadastrados.
    - [ ] Modal completo de edição de dados e preço.
    - [ ] Modal de confirmação segura antes de excluir um anúncio.
    - [ ] Badge visual de status do terreno (Ativo, Em Análise, Vendido).
- [ ] **Rauan (Marketing/Copy)**:
  - [ ] Criação de mensagem de parabenização e incentivo ao vendedor quando um terreno for marcado como "Vendido".
- [ ] **Jadsom (Marketing/Tráfego)**:
  - [ ] Início dos testes de anúncios de Meta Ads (Facebook/Instagram) focados em compradores qualificados de terrenos.
- [ ] **Gabriel Sousa (Social Media/Design)**:
  - [ ] Gravação de vídeo tutorial mostrando a facilidade de gerenciar anúncios pelo celular e computador.

---

### 📍 Semana 8: Integração de Conversão Direta (WhatsApp) e UI/UX Premium
* **Objetivo da Semana:** Garantir o canal de contato direto e ágil via WhatsApp e substituir alertas arcaicos por notificações elegantes.

#### Tarefas por Membro:
- [ ] **Cauã (Back-end)**:
  - [ ] Implementar gerador de links inteligentes para WhatsApp com mensagem pré-preenchida contendo título, código do lote e link direto.
  - [ ] Criar rota para recuperação segura de senha via token temporário com validade.
- [ ] **Otávio (Front-end/Back Assist.)**:
  - [ ] Integrar biblioteca moderna de notificações (ex: Toastify.js ou SweetAlert2) substituindo todos os `alert()` e `confirm()` nativos.
  - [ ] Implementar botão de ação de alta visibilidade "Conversar com o Vendedor no WhatsApp" na página de detalhes.
  - [ ] Desenvolver modal/página de "Esqueci minha senha" conectada à API.
- [ ] **Rauan (Marketing/Copy)**:
  - [ ] Otimização dos textos da mensagem padrão do WhatsApp para garantir taxa de resposta superior a 80%.
  - [ ] Redação da página institucional "Quem Somos" reforçando credibilidade e segurança.
- [ ] **Jadsom (Marketing/Tráfego)**:
  - [ ] Análise dos primeiros resultados de tráfego pago (Custo por Clique - CPC e Custo por Lead no WhatsApp - CPL).
  - [ ] Otimização dos públicos e exclusão de termos de busca irrelevantes no Google Ads.
- [ ] **Gabriel Sousa (Social Media/Design)**:
  - [ ] Produção de série de criativos no estilo "Destaques da Semana na Gaion" com os melhores lotes anunciados.

---

## 🔴 FASE 5: Testes Finais, Soft Launch e Lançamento Oficial (Semanas 9 e 10)

### 📍 Semana 9: Auditoria Mobile-First, Beta Fechado e Tração
* **Objetivo da Semana:** Eliminar qualquer erro de layout em celulares, realizar testes com usuários reais e preparar a campanha de lançamento.

#### Tarefas por Membro:
- [ ] **Cauã (Back-end)**:
  - [ ] Auditoria completa de segurança e performance da API (tratamento global de exceções, headers de segurança CORS).
  - [ ] Criação de script de backup automático diário para o banco `cadastro.db`.
- [ ] **Otávio (Front-end/Back Assist.)**:
  - [ ] Auditoria rigorosa de responsividade Mobile-First em todos os tamanhos de tela (smartphones, tablets, notebooks e telas ultra-wide).
  - [ ] Otimização de tempo de carregamento de imagens (lazy loading nas listagens) e transições suaves de layout.
- [ ] **Rauan (Marketing/Copy)**:
  - [ ] Revisão geral de todos os textos, títulos, botões e rodapés de todas as páginas da Gaion.
  - [ ] Redação do Press Release e texto oficial de lançamento para divulgação na imprensa local e redes.
- [ ] **Jadsom (Marketing/Tráfego)**:
  - [ ] Preparação das campanhas oficiais de lançamento no Google e Meta com os criativos validados.
  - [ ] Definição das metas de conversão para o primeiro mês pós-lançamento.
- [ ] **Gabriel Sousa (Social Media/Design)**:
  - [ ] Criação da contagem regressiva oficial nos Stories e Feed (*"Faltam 7 dias para a nova forma de comprar e vender terrenos"*).
  - [ ] Coleta de depoimentos de corretores parceiros participantes da fase de testes.

---

### 📍 Semana 10: Lançamento Oficial (Go-to-Market) e Otimização em Tempo Real
* **Objetivo da Semana:** Colocar a plataforma 100% no ar para o público geral, monitorar acessos e escalar resultados.

#### Tarefas por Membro:
- [ ] **Cauã (Back-end)**:
  - [ ] Monitoramento em tempo real de logs de requisições, tempo de resposta e resolução imediata de qualquer instabilidade.
- [ ] **Otávio (Front-end/Back Assist.)**:
  - [ ] Acompanhamento da experiência dos usuários em tempo real e aplicação ágil de melhorias de interface solicitadas.
  - [ ] Monitoramento de erros no console do navegador e suporte técnico imediato.
- [ ] **Rauan (Marketing/Copy)**:
  - [ ] Acompanhamento das taxas de abertura e engajamento dos comunicados de lançamento.
  - [ ] Ajuste em tempo real de copys de anúncios que precisarem de melhoria na taxa de clique (CTR).
- [ ] **Jadsom (Marketing/Tráfego)**:
  - [ ] Ativação da verba principal de tráfego pago para compradores e captação acelerada de novos terrenos.
  - [ ] Emissão do Relatório Consolidado de Aquisição da Semana de Lançamento (Leads, Cliques, CPL, ROI).
- [ ] **Gabriel Sousa (Social Media/Design)**:
  - [ ] Post oficial de Lançamento em formato de carrossel de alto impacto e vídeo institucional.
  - [ ] Atendimento dinâmico nos comentários e direcionamento de interessados para a plataforma.

---

## 📊 Matriz Final de Entregáveis

### 💻 Desenvolvimento (Otávio & Cauã)
- [ ] Autenticação robusta (JWT / Sessões protegidas + senhas criptografadas)
- [ ] Sistema completo de upload e validação de múltiplas imagens por terreno
- [ ] Página de Detalhes interativa com galeria de fotos, especificações técnicas e mapas
- [ ] Sistema de busca com múltiplos filtros (preço, dimensões, localização) e paginação eficiente
- [ ] Sistema de Favoritos sincronizado em tempo real com o banco de dados
- [ ] Painel do Vendedor com CRUD completo (Cadastrar, Editar dados/preço, Pausar e Excluir)
- [ ] Integração com WhatsApp gerando mensagens pré-formatadas para compra rápida
- [ ] Interface 100% responsiva (Mobile-First) com alertas modernos (Toasts)

### 📣 Marketing & Crescimento (Rauan, Jadsom & Gabriel Sousa)
- [ ] Identidade de Marca, Brand Kit e Manual de Tom de Voz consolidados
- [ ] Redes sociais ativas com linha editorial educativa e de atração de clientes
- [ ] Banco de copys e textos de alta conversão para o site, e-mails e anúncios
- [ ] Base inicial de 30+ corretores e loteadoras parceiras cadastradas
- [ ] Estrutura completa de tráfego pago no Google Ads e Meta Ads operando com ROI positivo
- [ ] Painel de métricas de aquisição (GTM, Pixel, Analytics e Relatórios Semanais)

---

## 🔄 Ritos Semanais Recomendados

1. **Segunda-feira (09:00 - 30 min | Kickoff Semanal)**:
   - Alinhamento das metas da semana de cada membro.
   - Identificação de dependências entre Front-end, Back-end e Marketing.
2. **Quarta-feira (Check-in Assíncrono via WhatsApp/Discord)**:
   - Mensagem rápida: *"O que finalizei | O que estou fazendo | Algum bloqueio?"*.
3. **Sexta-feira (17:00 - 45 min | Review & Demo)**:
   - Demonstração prática das telas e rotas criadas no código.
   - Apresentação dos resultados e métricas de marketing da semana.
