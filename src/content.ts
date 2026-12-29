// Todo o texto do site mora aqui, em português e inglês.
// Para mudar uma frase, um link ou um projeto, é só editar este arquivo.

export type Lang = "pt" | "en";
export type Text = Record<Lang, string>;

export const links = {
  email: "francagabriel285@gmail.com",
  github: "https://github.com/gabrielfranca10",
  linkedin: "https://www.linkedin.com/in/gabriel-pernambuco-/",
};

export const cvs: { href: string; label: Text }[] = [
  { href: "./curriculo-gabriel-franca.pdf", label: { pt: "Vaga full stack", en: "Full stack role" } },
  { href: "./curriculo-gabriel-franca-backend.pdf", label: { pt: "Vaga backend", en: "Backend role" } },
];

export const ui = {
  nav: [
    { id: "clientes", label: { pt: "Clientes", en: "Clients" } },
    { id: "projetos", label: { pt: "Projetos", en: "Projects" } },
    { id: "tecnologias", label: { pt: "Tecnologias", en: "Stack" } },
    { id: "trajetoria", label: { pt: "Trajetória", en: "Path" } },
    { id: "contato", label: { pt: "Contato", en: "Contact" } },
  ],
  skip: { pt: "Pular para o conteúdo", en: "Skip to content" },
  menu: { pt: "Menu", en: "Menu" },
  close: { pt: "Fechar", en: "Close" },
  langLabel: { pt: "Idioma", en: "Language" },
  home: { pt: "Voltar ao início", en: "Back to top" },
  code: { pt: "Ver código", en: "View code" },
  open: { pt: "Abrir o dashboard", en: "Open the dashboard" },
  play: { pt: "Reproduzir vídeo", en: "Play video" },
  pause: { pt: "Pausar vídeo", en: "Pause video" },
  myPart: { pt: "Minha parte", en: "My part" },
};

export const hero = {
  // duas partes: lado a lado no desktop, uma embaixo da outra no celular
  hello: [
    { pt: "Oi, sou", en: "Hi, I'm" },
    { pt: "Gabriel", en: "Gabriel" },
  ] as Text[],
  intro: {
    pt: "Estudo Ciência da Computação na CESAR School, no Recife, e construo produtos web inteiros, do banco de dados à animação da interface.",
    en: "I study Computer Science at CESAR School in Recife, Brazil, and build whole web products, from the database to the interface animation.",
  },
  looking: {
    pt: "Procuro estágio em desenvolvimento full stack ou backend.",
    en: "I'm looking for a full stack or backend internship.",
  },
  portrait: { pt: "Retrato 3D de Gabriel França sorrindo", en: "3D portrait of Gabriel França smiling" },
  projects: { pt: "Ver projetos", en: "See projects" },
  cv: { pt: "Baixar currículo", en: "Download résumé (PT)" },
};

export type Case = {
  id: string;
  name: string;
  role: Text;
  period: Text;
  url: string;
  host: string;
  summary: Text;
  points: Text[];
  screens: { src: string; alt: Text }[];
};

export const clientsTitle: Text = {
  pt: "Sites de clientes que já estão no ar",
  en: "Client sites, live right now",
};

export const cases: Case[] = [
  {
    id: "eguren",
    name: "Miguel Eguren Consultoria Imobiliária",
    role: { pt: "Desenvolvedor full stack freelancer", en: "Freelance full stack developer" },
    period: { pt: "Desde julho de 2026", en: "Since July 2026" },
    url: "https://eguren.com.br",
    host: "eguren.com.br",
    summary: {
      pt: "Site de uma consultoria que atua no Recife e em Orlando. Desenvolvo e mantenho tudo: busca de imóveis, painel administrativo e SEO.",
      en: "Website for a real estate consultancy working in Recife and Orlando. I build and maintain all of it: property search, admin panel and SEO.",
    },
    points: [
      {
        pt: "TanStack Start com SSR, Supabase e Bun, publicado na Vercel",
        en: "TanStack Start with SSR, Supabase and Bun, deployed on Vercel",
      },
      {
        pt: "Páginas por bairro, sitemap, dados estruturados e migração do blog em WordPress",
        en: "Neighborhood pages, sitemap, structured data and a WordPress blog migration",
      },
      {
        pt: "API REST e feed XML para portais imobiliários, WhatsApp e captura de contatos com anti-spam",
        en: "REST API and XML feed for property portals, WhatsApp and spam-protected lead capture",
      },
    ],
    screens: [
      {
        src: "./telas/eguren-inicio.webp",
        alt: {
          pt: "Página inicial do site Miguel Eguren, com a praia de Boa Viagem ao fundo",
          en: "Miguel Eguren home page, with Boa Viagem beach in the background",
        },
      },
      {
        src: "./telas/eguren-imoveis.webp",
        alt: {
          pt: "Busca de imóveis no Recife, com filtros e cartões de salas comerciais",
          en: "Property search in Recife, with filters and office listings",
        },
      },
    ],
  },
  {
    id: "michelline",
    name: "Dra. Michelline Godeiro",
    role: { pt: "Desenvolvedor web freelancer", en: "Freelance web developer" },
    period: { pt: "Fevereiro de 2026", en: "February 2026" },
    url: "https://dramichellinegodeiro.com.br",
    host: "dramichellinegodeiro.com.br",
    summary: {
      pt: "Site institucional de uma clínica de harmonização facial. Fiz do layout ao deploy.",
      en: "Website for a facial aesthetics clinic. I took it from layout to deploy.",
    },
    points: [
      {
        pt: "React com Vite, TypeScript e Tailwind CSS, em componentes",
        en: "React with Vite, TypeScript and Tailwind CSS, built in components",
      },
      {
        pt: "Deploy contínuo na Vercel a partir do GitHub",
        en: "Continuous deployment to Vercel from GitHub",
      },
      {
        pt: "Domínio próprio no Registro.br, DNS e certificado SSL",
        en: "Custom domain on Registro.br, DNS and SSL certificate",
      },
    ],
    screens: [
      {
        src: "./telas/michelline-inicio.webp",
        alt: {
          pt: "Página inicial do site da Dra. Michelline Godeiro, com o consultório ao fundo",
          en: "Dra. Michelline Godeiro home page, showing the clinic",
        },
      },
    ],
  },
];

export type Scene = {
  id: string;
  shape: "maca" | "rosto" | "labirinto" | "rede" | "alfaia";
  field: "azul" | "vermelho" | "amarelo" | "verde" | "tinta";
  side: "left" | "right"; // lado do texto
  badge?: Text;
  name: Text;
  kind: Text;
  lead: Text;
  points: Text[];
  part?: Text;
  url?: string;
  media: { src: string; poster: string; width: number; height: number; alt: Text; note?: Text };
};

export const scenes: Scene[] = [
  {
    id: "nutrichoice",
    shape: "maca",
    field: "azul",
    side: "right",
    badge: { pt: "Selecionado para a Mostra Tech Design da CESAR School", en: "Selected for CESAR School's Mostra Tech Design" },
    name: { pt: "NutriChoice", en: "NutriChoice" },
    kind: { pt: "CESAR School, fevereiro a junho de 2025", en: "CESAR School, February to June 2025" },
    lead: {
      pt: "Plataforma que transforma um questionário sobre objetivo, restrições e rotina em um cardápio personalizado.",
      en: "A platform that turns a questionnaire about goals, restrictions and routine into a personalized meal plan.",
    },
    points: [
      {
        pt: "Django e PostgreSQL, com registro de peso, água e calorias",
        en: "Django and PostgreSQL, with weight, water and calorie tracking",
      },
      {
        pt: "Deploy contínuo no Azure com GitHub Actions e testes E2E com Cypress",
        en: "Continuous deployment to Azure with GitHub Actions and E2E tests with Cypress",
      },
      { pt: "Equipe de seis pessoas, com Scrum no Jira e programação em par", en: "Team of six, with Scrum in Jira and pair programming" },
    ],
    part: {
      pt: "fui quem mais contribuiu, com mais de 230 dos 322 commits.",
      en: "I was the top contributor, with over 230 of its 322 commits.",
    },
    url: "https://github.com/gabrielfranca10/projeto-nutri-choice",
    media: {
      src: "./projetos/nutrichoice.mp4",
      poster: "./projetos/nutrichoice.webp",
      width: 1280,
      height: 800,
      alt: { pt: "NutriChoice: questionário preenchido e cardápio gerado a partir das respostas", en: "NutriChoice: filling in the questionnaire and getting a meal plan from the answers" },
      note: { pt: "Com perfil fictício", en: "With a fictional profile" },
    },
  },
  {
    id: "hofpro",
    shape: "rosto",
    field: "vermelho",
    side: "left",
    name: { pt: "HOFPro", en: "HOFPro" },
    kind: { pt: "Projeto autoral, em desenvolvimento desde 2026", en: "Own product, in development since 2026" },
    lead: {
      pt: "SaaS de gestão clínica para profissionais de harmonização orofacial, multi-tenant desde o início.",
      en: "Clinic management SaaS for orofacial aesthetics professionals, multi-tenant from day one.",
    },
    points: [
      {
        pt: "Agenda, pacientes, funil de vendas, prontuário eletrônico e central de WhatsApp",
        en: "Scheduling, patients, sales funnel, electronic records and a WhatsApp hub",
      },
      {
        pt: "Faceograma interativo: mapeamento do rosto em SVG com pontos clicáveis, depois de um protótipo em Three.js",
        en: "Interactive face chart: SVG facial mapping with clickable points, after a Three.js prototype",
      },
      {
        pt: "Login com NextAuth e dados em Prisma com Neon, PostgreSQL serverless",
        en: "NextAuth login, with data in Prisma and Neon, serverless PostgreSQL",
      },
    ],
    media: {
      src: "./projetos/hofpro.mp4",
      poster: "./projetos/hofpro.webp",
      width: 1280,
      height: 800,
      alt: { pt: "Faceograma do HOFPro: escolha do procedimento e marcação das regiões do rosto", en: "HOFPro face chart: picking a procedure and marking areas of the face" },
      note: { pt: "Com pacientes fictícios", en: "With fictional patients" },
    },
  },
  {
    id: "grafos",
    shape: "labirinto",
    field: "amarelo",
    side: "right",
    name: { pt: "Labirinto com chaves", en: "Maze with keys" },
    kind: { pt: "CESAR School, setembro a novembro de 2026", en: "CESAR School, September to November 2026" },
    lead: {
      pt: "Um labirinto em que a posição não basta: cada estado do grafo também guarda as chaves e os bônus que você já pegou.",
      en: "A maze where position isn't enough: each state in the graph also stores the keys and bonuses you've collected.",
    },
    points: [
      {
        pt: "BFS, DFS, Dijkstra e Bellman-Ford escritos do zero, com detecção de ciclos negativos e de armadilhas",
        en: "BFS, DFS, Dijkstra and Bellman-Ford written from scratch, detecting negative cycles and traps",
      },
      {
        pt: "Rede real de transferências do futebol, com 4.739 clubes e 31.626 arcos do Transfermarkt",
        en: "Real soccer transfer network, with 4,739 clubs and 31,626 edges from Transfermarkt",
      },
      {
        pt: "Mais de 1.100 testes automatizados com pytest",
        en: "Over 1,100 automated tests with pytest",
      },
    ],
    part: {
      pt: "a modelagem do grafo de estados e o site interativo em React e TypeScript.",
      en: "modeling the state graph and the interactive site in React and TypeScript.",
    },
    url: "https://github.com/joaovictorgcu/projeto-grafos-g2",
    media: {
      src: "./projetos/labirinto.mp4",
      poster: "./projetos/labirinto.webp",
      width: 1280,
      height: 800,
      alt: { pt: "Site do labirinto mostrando o caminho do Dijkstra no mapa de três chaves", en: "Maze site showing Dijkstra's path on the three-key map" },
    },
  },
  {
    id: "rota",
    shape: "rede",
    field: "verde",
    side: "left",
    name: { pt: "Rota", en: "Rota" },
    kind: { pt: "CESAR School, setembro a novembro de 2026", en: "CESAR School, September to November 2026" },
    lead: {
      pt: "Sistema distribuído que despacha pedidos de delivery sem duplicar nem perder nenhum, mesmo com várias threads ao mesmo tempo.",
      en: "A distributed system that dispatches delivery orders without duplicating or losing any, even with many threads at once.",
    },
    points: [
      {
        pt: "nginx, dois gateways, serviços de pedidos e de frota e um cluster RabbitMQ de três nós, tudo em Docker",
        en: "nginx, two gateways, order and fleet services and a three-node RabbitMQ cluster, all in Docker",
      },
      {
        pt: "Recálculo em paralelo: de 15 s para 2,95 s com oito processos",
        en: "Parallel recalculation: from 15 s down to 2.95 s with eight processes",
      },
      {
        pt: "Tolerância a falhas testada derrubando serviços sob carga",
        en: "Fault tolerance tested by killing services under load",
      },
    ],
    part: {
      pt: "o domínio e as regras de despacho, com fila de espera, capacidade dos entregadores e hora limite.",
      en: "the domain and dispatch rules: waiting queue, courier capacity and delivery deadline.",
    },
    url: "https://github.com/gabrielfranca10/rota-fccpd",
    media: {
      src: "./projetos/rota.mp4",
      poster: "./projetos/rota.webp",
      width: 1280,
      height: 800,
      alt: { pt: "Painel do Rota atualizando enquanto chegam pedidos", en: "Rota dashboard updating as orders come in" },
      note: { pt: "Carga simulada", en: "Simulated load" },
    },
  },
  {
    id: "baque",
    shape: "alfaia",
    field: "tinta",
    side: "right",
    name: { pt: "Baque Virado", en: "Baque Virado" },
    kind: { pt: "Jogo em C com Raylib, CESAR School", en: "Game in C with Raylib, CESAR School" },
    lead: {
      pt: "Jogo de ritmo inspirado no Maracatu, escrito em C.",
      en: "A rhythm game inspired by Maracatu, the drum tradition of Pernambuco, written in C.",
    },
    points: [
      { pt: "Listas encadeadas na estrutura do jogo", en: "Linked lists at the core of the game" },
      { pt: "Ranking ordenado com Insertion Sort", en: "Leaderboard sorted with Insertion Sort" },
      { pt: "Integração com a API do Gemini via libcurl", en: "Gemini API integration through libcurl" },
    ],
    url: "https://github.com/gabrielfranca10/Baque-Virado-AED",
    media: {
      src: "./projetos/baque.mp4",
      poster: "./projetos/baque.webp",
      width: 800,
      height: 600,
      alt: { pt: "Partida do Baque Virado, com notas caindo em quatro colunas", en: "Baque Virado gameplay, with notes falling in four columns" },
      note: { pt: "Fase 2, em jogada automática", en: "Stage 2, played automatically" },
    },
  },
];

export const labels: Record<string, { key: string; text: Text }[]> = {
  labirinto: [
    { key: "inicio", text: { pt: "início", en: "start" } },
    { key: "chave", text: { pt: "chave", en: "key" } },
    { key: "porta", text: { pt: "porta", en: "door" } },
    { key: "saida", text: { pt: "saída", en: "exit" } },
  ],
  rede: [
    { key: "nginx", text: { pt: "nginx", en: "nginx" } },
    { key: "gateway-1", text: { pt: "gateway 1", en: "gateway 1" } },
    { key: "gateway-2", text: { pt: "gateway 2", en: "gateway 2" } },
    { key: "rabbit", text: { pt: "cluster RabbitMQ", en: "RabbitMQ cluster" } },
    { key: "pedidos", text: { pt: "pedidos", en: "orders" } },
    { key: "frota", text: { pt: "frota", en: "fleet" } },
  ],
};

export const mazeNote: Text = {
  pt: "Este labirinto foi resolvido agora, no seu navegador, com uma BFS sobre posição e chave.",
  en: "This maze was just solved in your browser, with a BFS over position and key.",
};

export type Other = {
  id: string;
  name: Text;
  what: Text;
  when: Text;
  points: Text[];
  links?: { href: string; label: Text }[];
};

export const othersTitle: Text = { pt: "Outros projetos", en: "More projects" };

export const others: Other[] = [
  {
    id: "pricepilot",
    name: { pt: "PricePilot", en: "PricePilot" },
    what: { pt: "Comparação de preços com IA", en: "Price comparison with AI" },
    when: { pt: "Desde fev. 2026", en: "Since Feb 2026" },
    points: [
      { pt: "Análise de produtos com a API da OpenAI", en: "Product analysis with the OpenAI API" },
      {
        pt: "Next.js com App Router, React, TypeScript e Tailwind CSS, com login em NextAuth",
        en: "Next.js with App Router, React, TypeScript and Tailwind CSS, with NextAuth login",
      },
      { pt: "Banco de dados PostgreSQL com Prisma", en: "PostgreSQL database with Prisma" },
    ],
    links: [{ href: "https://github.com/gabrielfranca10/pricepilot", label: ui.code }],
  },
  {
    id: "leads",
    name: { pt: "Leads Automation", en: "Leads Automation" },
    what: { pt: "Prospecção automatizada", en: "Automated prospecting" },
    when: { pt: "Projeto autoral", en: "Own project" },
    points: [
      {
        pt: "Encontra negócios sem presença digital no Recife com a Google Places API, em Python",
        en: "Finds businesses with no web presence in Recife through the Google Places API, in Python",
      },
      {
        pt: "Um LLM (Llama 3.3 70B, no Groq) qualifica cada negócio e escreve a abordagem, enviada pelo WhatsApp",
        en: "An LLM (Llama 3.3 70B on Groq) qualifies each business and writes the message, sent on WhatsApp",
      },
    ],
  },
  {
    id: "petshop",
    name: { pt: "Sistema PetShop", en: "PetShop System" },
    what: { pt: "Aplicação desktop em Java", en: "Desktop app in Java" },
    when: { pt: "Mar. a mai. 2026", en: "Mar to May 2026" },
    points: [
      {
        pt: "Tutores, pets, veterinários, atendimentos, agendamentos e dashboard, em Swing",
        en: "Owners, pets, vets, visits, bookings and a dashboard, in Swing",
      },
      {
        pt: "Banco PostgreSQL modelado do zero, com índices, views, funções, procedures e triggers",
        en: "PostgreSQL database modeled from scratch, with indexes, views, functions, procedures and triggers",
      },
    ],
    links: [{ href: "https://github.com/gabrielfranca10/petshop_java", label: ui.code }],
  },
  {
    id: "dashboards",
    name: { pt: "Dashboards de vendas", en: "Sales dashboards" },
    what: { pt: "Análise de e-commerce", en: "E-commerce analysis" },
    when: { pt: "Out. a nov. 2026", en: "Oct to Nov 2026" },
    points: [
      {
        pt: "Um laboratório de correlação e distribuição e um painel de KPIs que compara períodos",
        en: "A correlation and distribution lab, and a KPI panel that compares periods",
      },
      { pt: "Gráficos interativos em Altair, publicado no Streamlit", en: "Interactive Altair charts, published on Streamlit" },
    ],
    links: [{ href: "https://dashboards-ecommerce-gabriel.streamlit.app", label: ui.open }],
  },
  {
    id: "arcade",
    name: { pt: "Breakout e Flappy Bird", en: "Breakout and Flappy Bird" },
    what: { pt: "Jogos em C com Raylib", en: "Games in C with Raylib" },
    when: { pt: "2025 a 2026", en: "2025 to 2026" },
    points: [
      {
        pt: "Breakout modular, com física da bola e placar salvo em arquivo",
        en: "Modular Breakout, with ball physics and scores saved to a file",
      },
      { pt: "Flappy Bird com placar e histórico de partidas", en: "Flappy Bird with scoreboard and match history" },
    ],
    links: [
      { href: "https://github.com/gabrielfranca10/breakout-game", label: { pt: "Código do Breakout", en: "Breakout code" } },
      { href: "https://github.com/gabrielfranca10/flappy-bird-game", label: { pt: "Código do Flappy Bird", en: "Flappy Bird code" } },
    ],
  },
];

const P = {
  eguren: "Miguel Eguren",
  mich: "Dra. Michelline Godeiro",
  hof: "HOFPro",
  grafos: { pt: "Labirinto com chaves", en: "Maze with keys" },
  rota: "Rota",
  baque: "Baque Virado",
  price: "PricePilot",
  nutri: "NutriChoice",
  leads: "Leads Automation",
  pet: { pt: "Sistema PetShop", en: "PetShop System" },
  dash: { pt: "Dashboards de vendas", en: "Sales dashboards" },
  arcade: { pt: "Breakout e Flappy Bird", en: "Breakout and Flappy Bird" },
} as const;

export type Tech = { name: Text | string; used: (Text | string)[] };
export type Group = { name: Text; level?: Text; items: Tech[] };

export const techTitle: Text = { pt: "Com o que eu trabalho", en: "What I work with" };
export const techHint: Text = {
  pt: "Escolha uma tecnologia para ver onde ela entrou.",
  en: "Pick a technology to see where I used it.",
};
export const techUsed: Text = { pt: "Usei em", en: "Used in" };

const inter: Text = { pt: "Intermediário", en: "Intermediate" };
export const groups: Group[] = [
  {
    name: { pt: "Frontend", en: "Frontend" },
    level: inter,
    items: [
      { name: "React", used: [P.mich, P.grafos, P.price] },
      { name: "Next.js", used: [P.hof, P.price] },
      { name: "TypeScript", used: [P.mich, P.grafos, P.price] },
      { name: "JavaScript", used: [] },
      { name: "Vite", used: [P.mich] },
      { name: "Tailwind CSS", used: [P.mich, P.price] },
      { name: "HTML/CSS", used: [] },
      { name: "GSAP", used: [P.hof] },
    ],
  },
  {
    name: { pt: "Backend", en: "Backend" },
    level: inter,
    items: [
      { name: "Python", used: [P.rota, P.grafos, P.leads, P.nutri, P.dash] },
      { name: "Django", used: [P.nutri] },
      { name: "Node.js", used: [] },
    ],
  },
  {
    name: { pt: "Java e C", en: "Java and C" },
    level: { pt: "Básico a intermediário", en: "Basic to intermediate" },
    items: [
      { name: "Java", used: [P.pet] },
      { name: "C", used: [P.baque, P.arcade] },
    ],
  },
  {
    name: { pt: "Banco de dados", en: "Databases" },
    level: { pt: "PostgreSQL e SQL intermediário, Prisma e Supabase básico", en: "Intermediate PostgreSQL and SQL, basic Prisma and Supabase" },
    items: [
      { name: "PostgreSQL", used: [P.nutri, P.hof, P.pet, P.price] },
      { name: "SQL", used: [P.pet, P.nutri] },
      { name: "Prisma", used: [P.hof, P.price] },
      { name: "Supabase", used: [P.eguren] },
    ],
  },
  {
    name: { pt: "Infra", en: "Infrastructure" },
    items: [
      { name: "Docker", used: [P.rota] },
      { name: "RabbitMQ", used: [P.rota] },
      { name: "GitHub Actions", used: [P.nutri] },
      { name: "Vercel", used: [P.eguren, P.mich] },
      { name: "Azure", used: [P.nutri] },
      { name: "Git", used: [] },
    ],
  },
  {
    name: { pt: "Dados", en: "Data" },
    items: [
      { name: "Pandas", used: [P.grafos] },
      { name: "Matplotlib", used: [P.grafos] },
      { name: "Streamlit", used: [P.dash] },
    ],
  },
  {
    name: { pt: "Fundamentos", en: "Fundamentals" },
    items: [
      { name: { pt: "Teoria dos grafos", en: "Graph theory" }, used: [P.grafos] },
      { name: { pt: "Concorrência", en: "Concurrency" }, used: [P.rota] },
      { name: { pt: "Estruturas de dados", en: "Data structures" }, used: [P.baque, P.grafos] },
      { name: "pytest", used: [P.grafos] },
      { name: "Cypress", used: [P.nutri] },
    ],
  },
  {
    name: { pt: "IA e automação", en: "AI and automation" },
    items: [
      { name: { pt: "API da OpenAI", en: "OpenAI API" }, used: [P.price] },
      { name: "Groq / Llama", used: [P.leads] },
      { name: { pt: "API do Gemini", en: "Gemini API" }, used: [P.baque] },
    ],
  },
];

export const path = {
  title: { pt: "Do campo para o código", en: "From the field to the code" } as Text,
  text: {
    pt: "Passei um ano letivo na Carolina do Norte, conciliando futebol e estudos. Hoje curso Ciência da Computação no Recife e faço sites para clientes enquanto aprofundo arquitetura de software e sistemas distribuídos.",
    en: "I spent a school year in North Carolina, balancing soccer and studies. Today I study Computer Science in Recife and build sites for clients while going deeper into software architecture and distributed systems.",
  } as Text,
  steps: [
    {
      when: { pt: "Ago. 2023 a mai. 2024", en: "Aug 2023 to May 2024" },
      what: { pt: "Intercâmbio esportivo e acadêmico", en: "Sports and academic exchange" },
      where: { pt: "Combine Academy, Carolina do Norte, EUA", en: "Combine Academy, North Carolina, USA" },
    },
    {
      when: { pt: "Ago. 2024 a dez. 2028 (previsão)", en: "Aug 2024 to Dec 2028 (expected)" },
      what: { pt: "Ciência da Computação, 6º período", en: "BSc in Computer Science, 6th semester" },
      where: { pt: "CESAR School, Recife", en: "CESAR School, Recife, Brazil" },
    },
  ] as { when: Text; what: Text; where: Text }[],
  langs: {
    title: { pt: "Idiomas", en: "Languages" } as Text,
    items: [
      { pt: "Português nativo", en: "Native Portuguese" },
      { pt: "Inglês avançado", en: "Advanced English" },
      { pt: "Espanhol básico", en: "Basic Spanish" },
    ] as Text[],
  },
  course: {
    title: { pt: "Certificação", en: "Certification" } as Text,
    items: [{ pt: "JavaScript Essentials 1, Cisco Networking Academy", en: "JavaScript Essentials 1, Cisco Networking Academy" }] as Text[],
  },
};

export const contact = {
  title: { pt: "Tem uma vaga de estágio? Passa a bola.", en: "Hiring an intern? Pass me the ball." } as Text,
  copy: { pt: "Copiar e-mail", en: "Copy email" } as Text,
  copied: { pt: "E-mail copiado", en: "Email copied" } as Text,
  foot: { pt: "Feito no Recife por Gabriel França", en: "Made in Recife by Gabriel França" } as Text,
};
