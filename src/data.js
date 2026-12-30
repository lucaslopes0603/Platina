export const games = [
  {
    id: "ghost",
    title: "Ghost of Tsushima",
    edition: "Director’s Cut",
    genre: "Ação e aventura",
    year: 2021,
    difficulty: 3,
    hours: "40–60",
    total: 52,
    color: "#c9c09a",
    source: "https://www.powerpyx.com/ghost-of-tsushima-trophy-guide-roadmap/",
  },
  {
    id: "god",
    title: "God of War Ragnarök",
    edition: "Edição padrão",
    genre: "Ação e aventura",
    year: 2022,
    difficulty: 4,
    hours: "40–60",
    total: 36,
    color: "#7db6d3",
    source:
      "https://www.powerpyx.com/god-of-war-ragnarok-trophy-guide-roadmap/",
  },
  {
    id: "spider",
    title: "Marvel’s Spider-Man 2",
    edition: "Edição padrão",
    genre: "Ação e aventura",
    year: 2023,
    difficulty: 2,
    hours: "25–35",
    total: 42,
    color: "#eb5757",
    source:
      "https://www.powerpyx.com/marvels-spider-man-2-trophy-guide-roadmap/",
  },
  {
    id: "astro",
    title: "ASTRO BOT",
    edition: "Edição padrão",
    genre: "Plataforma",
    year: 2024,
    difficulty: 3,
    hours: "15–20",
    total: 44,
    color: "#72b6ed",
    source: "https://www.powerpyx.com/astro-bot-trophy-guide-roadmap/",
  },
  {
    id: "elden",
    title: "Elden Ring",
    edition: "Edição padrão",
    genre: "RPG",
    year: 2022,
    difficulty: 7,
    hours: "60–100",
    total: 42,
    color: "#d9b66f",
  },
  {
    id: "horizon",
    title: "Horizon Forbidden West",
    edition: "Edição padrão",
    genre: "RPG de ação",
    year: 2022,
    difficulty: 3,
    hours: "40–60",
    total: 59,
    color: "#d6a183",
  },
  {
    id: "last",
    title: "The Last of Us Part I",
    edition: "Edição padrão",
    genre: "Ação e aventura",
    year: 2022,
    difficulty: 3,
    hours: "15–25",
    total: 29,
    color: "#899d6c",
  },
  {
    id: "returnal",
    title: "Returnal",
    edition: "Edição padrão",
    genre: "Roguelike",
    year: 2021,
    difficulty: 8,
    hours: "50–100",
    total: 31,
    color: "#8cc8be",
  },
  {
    id: "ratchet",
    title: "Ratchet & Clank: Rift Apart",
    edition: "Edição padrão",
    genre: "Plataforma",
    year: 2021,
    difficulty: 2,
    hours: "10–15",
    total: 47,
    color: "#b9a2ea",
  },
  {
    id: "demons",
    title: "Demon’s Souls",
    edition: "Edição padrão",
    genre: "RPG",
    year: 2020,
    difficulty: 7,
    hours: "30–50",
    total: 37,
    color: "#849aab",
  },
  {
    id: "cyberpunk",
    title: "Cyberpunk 2077",
    edition: "Edição padrão",
    genre: "RPG",
    year: 2022,
    difficulty: 3,
    hours: "60–100",
    total: 45,
    color: "#ece074",
  },
  {
    id: "death",
    title: "Death Stranding",
    edition: "Director’s Cut",
    genre: "Aventura",
    year: 2021,
    difficulty: 3,
    hours: "80–120",
    total: 63,
    color: "#b3b6ba",
  },
];
export const initialLibrary = {
  ghost: { status: "playing", baseline: 38, completed: [], favorite: true },
  god: { status: "playing", baseline: 24, completed: [], favorite: false },
  spider: { status: "playing", baseline: 0, completed: [], favorite: false },
};
export const img = (game) => game.image || `/images/${game.id}.jpg`;
export const difficultyLabel = (d) =>
  d == null
    ? "A pesquisar"
    : d <= 3
      ? "Tranquila"
      : d <= 5
        ? "Moderada"
        : "Desafiadora";
import { ghostVideos } from './ghost-videos.mjs';

export const previewRoadmaps = {
  ghost: {
    summary:
      "Uma jornada pelo Japão feudal, no seu ritmo. Termine a história, explore Tsushima e deixe a limpeza de troféus para o final.",
    warning:
      "Este guia cobre o jogo base. Iki Island, Legends e Novo Jogo+ têm listas separadas e não são necessários para a platina.",
    difficulty: 3,
    hours: "40–60",
    missable: "Nenhum no jogo base",
    playthroughs: 1,
    preview: true,
    phases: [
      {
        title: "Viva a história de Jin",
        time: "20–25 h",
        description:
          "Avance pelos três atos e complete a história principal. Escolha a dificuldade que preferir. Colete o que encontrar naturalmente e desbloqueie os pontos de viagem rápida.",
        tasks: [
          "Concluir os três atos da história",
          "Liberar pontos de viagem rápida",
          "Usar a armadura do viajante na exploração",
        ],
      },
      {
        title: "Liberte a ilha e complete os contos",
        time: "15–25 h",
        description:
          "Resolva os contos de Tsushima e os contos míticos. Liberte os territórios ocupados para revelar pontos de interesse e facilitar a busca pelos colecionáveis.",
        tasks: [
          "Completar todos os contos de Tsushima",
          "Concluir os contos míticos",
          "Liberar os territórios ocupados",
        ],
      },
      {
        title: "Os últimos passos até a platina",
        time: "5–10 h",
        description:
          "Revise os colecionáveis e os desafios de combate. Use a viagem rápida para as tarefas pontuais e acompanhe as categorias pelo menu de coleção.",
        tasks: [
          "Revisar os colecionáveis restantes",
          "Concluir desafios específicos de combate",
          "Conferir a lista do jogo base na PSN",
        ],
      },
    ],
    trophies: [
      {
        id: "ghost-duels",
        image: "/images/ghost-duels-trophy.png",
        screenshot: "/images/ghost-duel.webp",
        name: "There Can Be Only One",
        label: "Só pode haver um",
        type: "bronze",
        category: "Combate",
        hard: true,
        spoiler: false,
        description: "Vença todos os duelos do jogo base.",
        steps: [
          "Conclua os duelos ligados à história e aos contos míticos.",
          "Finalize os contos e liberte os territórios: alguns confrontos fazem parte dessas atividades.",
          "Em cada duelo, observe o ataque, desvie dos golpes vermelhos e contra-ataque após a sequência do oponente.",
        ],
        tip: "Se um duelo travar seu progresso, diminua a dificuldade. A platina não exige uma dificuldade específica.",
      },
      {
        id: "ghost-tales",
        image: "/images/ghost-tales-trophy.png",
        name: "Helping Sword Hand",
        label: "Uma mão amiga",
        type: "gold",
        category: "Exploração",
        hard: true,
        spoiler: false,
        description: "Conclua todos os contos de Tsushima do jogo base.",
        steps: [
          "Finalize as cadeias dos personagens aliados.",
          "Procure os contos secundários revelados ao explorar e conversar com habitantes.",
          "Compare o diário com um índice de contos para encontrar missões que ainda não surgiram no mapa.",
        ],
        tip: "Não confunda os contos de Tsushima com os contos da expansão de Iki.",
      },
      {
        id: "ghost-body",
        name: "Body, Mind, and Spirit",
        label: "Corpo, mente e espírito",
        type: "silver",
        category: "Colecionáveis",
        hard: false,
        spoiler: false,
        description:
          "Conclua as fontes termais, haicais, santuários de Inari e desafios de bambu do jogo base.",
        steps: [
          "Avance pela história para liberar as três regiões.",
          "Siga as raposas até os santuários de Inari e conclua as interações.",
          "Use as opções do Vento Guia para localizar atividades que faltam.",
        ],
        tip: "A contagem da ilha de Iki é separada do requisito da platina do jogo base.",
      },
      {
        id: "ghost-fall",
        image: "/images/ghost-fall-trophy.png",
        name: "Have a Nice Fall",
        label: "Boa queda",
        type: "silver",
        category: "Combate",
        hard: true,
        spoiler: false,
        description:
          "Derrote um inimigo com dano de queda, empurrando-o de uma altura.",
        steps: [
          "Desbloqueie uma técnica que empurre ou lance inimigos.",
          "Encontre um inimigo em uma borda alta e posicione-se de frente para o precipício.",
          "Empurre-o da borda. Se ele sobreviver, procure uma altura maior.",
        ],
        tip: "Salve antes de tentar para repetir sem precisar procurar outro grupo.",
      },
      {
        id: "ghost-cooper",
        name: "Cooper Clan Cosplayer",
        label: "Cosplay do clã Cooper",
        type: "silver",
        category: "Colecionáveis",
        hard: false,
        spoiler: false,
        description: "Monte o conjunto visual que faz referência a Sly Cooper.",
        steps: [
          "Obtenha a armadura de Gosaku em seu conto mítico.",
          "Encontre a faixa de cabeça Crooked Kama e o kit de espada Sly Tanuki.",
          "Compre a tintura Ocean’s Guardian, pegue a máscara Thief’s Wrap no altar de presentes e equipe o conjunto.",
        ],
        tip: "Você precisará avançar até a última região para reunir as peças.",
      },
      {
        id: "ghost-bow",
        name: "Honor the Unseen",
        label: "Honre o invisível",
        type: "bronze",
        category: "Exploração",
        hard: false,
        spoiler: false,
        description:
          "Faça uma reverência em dez altares escondidos diferentes.",
        steps: [
          "Procure pequenas placas com uma figura fazendo reverência.",
          "Fique perto da placa e use o gesto de reverência.",
          "Conte locais únicos: repetir o mesmo altar não aumenta o progresso.",
        ],
        tip: "Uma reação no cenário ajuda a confirmar que você encontrou um altar.",
      },
      {
        id: "ghost-liberate",
        name: "Master Liberator",
        label: "Mestre libertador",
        type: "silver",
        category: "Exploração",
        hard: false,
        spoiler: false,
        description: "Liberte todos os territórios ocupados do jogo base.",
        steps: [
          "Avance até que as três regiões estejam acessíveis.",
          "Visite cada território ocupado marcado no mapa.",
          "Conclua os objetivos do local e revise os marcadores restantes por região.",
        ],
        tip: "A libertação das regiões também facilita a exploração dos pontos de interesse.",
      },
      {
        id: "ghost-end",
        name: "Mono No Aware",
        label: "Mono No Aware",
        type: "gold",
        category: "História",
        hard: false,
        spoiler: true,
        description: "Conclua a história principal.",
        steps: [
          "Continue os contos da jornada de Jin até o último ato.",
          "Prepare seu equipamento antes das missões finais.",
          "Conclua o último conto da campanha. A escolha final não impede a platina.",
        ],
        tip: "Você pode continuar explorando o mundo depois dos créditos.",
      },
    ],
    sources: [
      {
        title: "Push Square — conquistas do jogo base",
        url: "https://www.pushsquare.com/guides/ghost-of-tsushima-all-trophies-and-how-to-get-the-platinum",
      },
      {
        title: "Push Square — conjunto do clã Cooper",
        url: "https://www.pushsquare.com/guides/ghost-of-tsushima-how-to-dress-up-as-a-legendary-thief",
      },
      {
        title: "PowerPyx — guia e lista de troféus",
        url: "https://www.powerpyx.com/ghost-of-tsushima-trophy-guide-roadmap/",
      },
      {
        title: "PlayStation — Ghost of Tsushima",
        url: "https://www.playstation.com/pt-br/games/ghost-of-tsushima/",
      },
    ],
  },
};

for (const trophy of previewRoadmaps.ghost.trophies) {
  trophy.videos = ghostVideos[trophy.id] || [];
}
