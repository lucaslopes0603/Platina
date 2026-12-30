import fs from "node:fs";
import { validateRoadmap } from "../../server/validation.mjs";
import { attachTrophyVideos } from "./_videos.mjs";

const base = JSON.parse(
  fs.readFileSync(
    new URL("./sonic-x-shadow-generations.psn.json", import.meta.url),
    "utf8",
  ),
);
const refs = {
  general: {
    title: "Steam Community — guia das duas campanhas (2024)",
    url: "https://steamcommunity.com/sharedfiles/filedetails/?id=3352874647",
  },
  stages: {
    title: "Manual de Sonic Generations — atos, desafios e habilidades",
    url: "https://www.powersonic.com.br/games/manuais/sonic_generations_ds.pdf",
  },
  sonicBosses: {
    title: "PlayStationTrophies — mecânicas dos chefes de Sonic Generations",
    url: "https://www.playstationtrophies.org/game/sonic-generations/guide/",
  },
  rivals: {
    title: "Neoseeker — rivais e chefes de Sonic Generations",
    url: "https://www.neoseeker.com/sonic-generations/faqs/258172-walkthrough.html",
  },
  timeEater: {
    title: "Chefe final de Sonic sem dano — estratégia da comunidade",
    url: "https://www.trueachievements.com/a157342/cant-touch-this-achievement",
  },
  noDamage: {
    title: "Untouchable — discussão de tentativas e dano",
    url: "https://www.trueachievements.com/a453292/untouchable-achievement",
  },
  ranks: {
    title: "Ultimate Life Form — requisitos de rank S",
    url: "https://www.trueachievements.com/a453293/ultimate-life-form-achievement",
  },
  completion: {
    title: "CompletionLab — rota e diferenças de pontuação das campanhas",
    url: "https://completionlab.gg/games/sonic-x-shadow-generations/walkthroughs/181?view=full",
  },
  chao: {
    title: "Destructoid — Chao adicionados ao remaster",
    url: "https://www.destructoid.com/does-sonic-x-shadow-generations-have-chao-garden-explained/",
  },
  rings: {
    title: "Red Ring Collector — anéis por ato",
    url: "https://www.trueachievements.com/a453281/red-ring-collector-achievement",
  },
  shadowCollection: {
    title: "Coleção de Shadow — requisitos e pendências comuns",
    url: "https://www.trueachievements.com/a453298/shadow-generations-hedgehogging-it-all-up-achievement",
  },
  powers: {
    title: "Epic Games — poderes de Shadow e seus usos",
    url: "https://store.epicgames.com/news/sonic-x-shadow-generations-guide-shadow-s-abilities-and-best-doom-powers-explained",
  },
  biolizard: {
    title: "Digital Trends — mecânicas de um chefe de Shadow",
    url: "https://www.digitaltrends.com/gaming/sonic-shadow-generations-preview/",
  },
  metal: {
    title: "Sonic Stadium — Doom Surf no combate",
    url: "https://www.sonicstadium.org/articles/features/shadow-generations-preview-making-a-splash-with-kingdom-valley-metal-overlord-r2536/",
  },
  mephiles: {
    title: "Discussão de um confronto de Shadow — uso dos poderes",
    url: "https://www.reddit.com/r/SonicTheHedgehog/comments/1glz9jq/",
  },
  boxes: {
    title: "Referência visual — as 96 caixas de White Space",
    url: "https://www.youtube.com/watch?v=z7Df2ddfsGE",
  },
  keys: {
    title: "Referência visual — chaves nos atos de Shadow",
    url: "https://www.youtube.com/watch?v=sQp22WZzM4I",
  },
  parts: {
    title: "Referência visual — peças da máquina em White Space",
    url: "https://www.youtube.com/watch?v=Saug-IFcssE",
  },
};
const entries = new Map();
function add(
  id,
  category,
  description,
  steps,
  tip,
  { hard = false, spoiler = false, references = [] } = {},
) {
  entries.set(id, {
    category,
    description,
    steps,
    tip,
    hard,
    spoiler,
    references,
  });
}

const sonicZones = [
  "GREEN HILL",
  "CHEMICAL PLANT",
  "SKY SANCTUARY",
  "SPEED HIGHWAY",
  "CITY ESCAPE",
  "SEASIDE HILL",
  "CRISIS CITY",
  "ROOFTOP RUN",
  "PLANET WISP",
];
const zoneTips = [
  "Aprenda a resposta dos dois Sonics antes de buscar velocidade. Terminar os atos vem antes de otimizar a rota.",
  "Mantenha a coleta para uma visita separada se estiver perdendo muitas tentativas nas seções de plataforma.",
  "Observe o destino do salto antes de acelerar; recuperar o ritmo é mais fácil que perder uma vida.",
  "Nas mudanças de câmera, espere reconhecer a direção da pista antes de insistir no boost.",
  "Faça primeiro uma passagem limpa; procure os caminhos alternativos depois, sem a pressão do cronômetro.",
  "Não tente resolver toda a exploração na primeira visita. Use a seleção de ato para voltar ao que faltou.",
  "Se uma sequência difícil estiver custando vidas, pratique apenas esse trecho em vez de tentar o rank S imediatamente.",
  "Memorize a sequência de obstáculos de cada ato; o mesmo conhecimento será útil na tentativa de rank S.",
  "Use os comandos indicados pelo jogo para cada poder da fase; trocar de Sonic também muda a forma de percorrer o cenário.",
];
sonicZones.forEach((zone, i) =>
  add(
    i + 1,
    "História · Sonic",
    `Restaure o portal de ${zone} na campanha de Sonic.`,
    [
      `Entre em ${zone} no espaço branco e conclua o Ato 1 com Sonic Clássico.`,
      `Troque para Sonic Moderno e conclua o Ato 2 da mesma zona.`,
      "Volte ao hub e confira a restauração do portal. Avance pelos confrontos e chaves da história se a próxima zona ainda estiver bloqueada.",
    ],
    zoneTips[i],
    { references: [refs.stages] },
  ),
);

add(
  0,
  "Platina",
  "Conquiste os outros 40 troféus do jogo base.",
  [
    "Finalize as campanhas de Sonic e Shadow, com seus confrontos e desafios.",
    "Conclua as coleções e os ranks S dos atos principais de cada campanha.",
    "Faça os dois chefes finais sem dano. Confira na lista PSN qual requisito ainda está pendente: o troféu de platina é concedido pelo jogo ao concluir o conjunto.",
  ],
  "As campanhas compartilham esta lista PS5. Não conte uma coleção de Sonic como se fosse a de Shadow.",
);
add(
  10,
  "Chefe · Sonic",
  "Derrote Death Egg Robot.",
  [
    "Libere o confronto pela progressão e pelas chaves do hub de Sonic.",
    "Desvie do braço e da aterrissagem do robô; aproveite a abertura para atingir sua parte vulnerável.",
    "Na fase das plataformas, acione uma bomba e atraia o braço para perto dela. Quando o robô ficar atordoado, use o caminho aberto para atacá-lo.",
  ],
  "A prioridade é posicionar a armadilha. Atacar antes de o braço estar comprometido costuma desperdiçar a abertura.",
  { spoiler: true, references: [refs.sonicBosses] },
);
add(
  11,
  "Chefe · Sonic",
  "Derrote Perfect Chaos.",
  [
    "Percorra a pista recolhendo anéis e preservando energia para as seções de aproximação.",
    "Use boost no trajeto que leva até o chefe e siga os saltos/impulsos oferecidos pela arena.",
    "Repita as aproximações e acerte as janelas de ataque até concluir o confronto. Observe a mudança de câmera antes da próxima corrida.",
  ],
  "Não pare no meio das passagens mais rápidas para corrigir um anel perdido; preserve a trajetória.",
  { spoiler: true, references: [refs.sonicBosses] },
);
add(
  12,
  "Chefe · Sonic",
  "Derrote Egg Dragoon.",
  [
    "Abra o confronto final dessa era e mantenha anéis durante a perseguição.",
    "Use as rotas de aproximação, saltos e trilhos para alcançar o alvo quando o homing attack ficar disponível.",
    "Nas transições entre perseguição e queda, volte a localizar o alvo antes de atacar. Termine a sequência completa, sem sair na mudança de fase.",
  ],
  "Mantenha o foco nas oportunidades de dano; apenas seguir o chefe sem alcançar o ponto vulnerável prolonga a luta.",
  { spoiler: true, references: [refs.rivals] },
);
add(
  13,
  "Rival · Sonic",
  "Vença Metal Sonic.",
  [
    "Entre no confronto rival de Metal Sonic quando estiver liberado no hub.",
    "Desvie dos ataques durante a corrida lateral e espere o rival ficar vulnerável após sua ação.",
    "Aproxime-se e acerte o salto ofensivo na abertura. Repita sem perseguir o rival durante a proteção.",
  ],
  "Conservar ao menos um anel ajuda a continuar aprendendo os padrões sem perder toda a tentativa.",
  { spoiler: true, references: [refs.sonicBosses] },
);
add(
  14,
  "Rival · Sonic",
  "Vença Shadow no confronto da campanha de Sonic.",
  [
    "Acesse a disputa de Sonic contra Shadow; esta não é uma fase da campanha separada de Shadow.",
    "Busque os núcleos de energia da pista e tente obter a vantagem antes do rival.",
    "Use a vantagem da corrida para causar dano e conclua o confronto. Não confunda esse objetivo com obter rank S em atos de Shadow.",
  ],
  "Foque primeiro nos recursos da pista. Correr ao lado do rival sem ativar a condição de ataque não resolve o combate.",
  { spoiler: true, references: [refs.rivals] },
);
add(
  15,
  "Rival · Sonic",
  "Vença Silver.",
  [
    "Libere a disputa rival na parte final do hub de Sonic.",
    "Observe os objetos lançados e use as oportunidades de homing attack para avançar até Silver.",
    "Nas sequências com múltiplos obstáculos, desvie antes de retomar o ataque e conclua a perseguição.",
  ],
  "Atacar um objeto nem sempre é a abertura para atingir o rival; confirme a cadeia de alvos oferecida pelo jogo.",
  { spoiler: true, references: [refs.rivals] },
);
add(
  16,
  "História · Sonic",
  "Reúna as sete Chaos Emeralds da campanha de Sonic.",
  [
    "Complete a progressão das zonas e os confrontos de chefes e rivais.",
    "Confira os confrontos ainda pendentes no hub caso uma esmeralda esteja faltando.",
    "Avance na história até reunir o conjunto e liberar o desfecho. Este troféu não exige procurar Special Stages de outro jogo da série.",
  ],
  "Use o requisito da edição de Generations: não aplique uma rota de Sonic 2, Sonic Mania ou outro título.",
  { spoiler: true, references: [refs.rivals] },
);
add(
  17,
  "História · Sonic",
  "Conclua a campanha de Sonic Generations.",
  [
    "Restaure as zonas e conclua os confrontos necessários à campanha.",
    "Com as esmeraldas e a progressão do hub concluídas, entre no confronto final.",
    "Vença a luta e deixe a conclusão ser registrada. Se sofrer dano, termine normalmente: a tentativa sem dano pode ficar para depois.",
  ],
  "Esta é a conclusão da metade Sonic; o término de Shadow tem um troféu próprio.",
  { spoiler: true, references: [refs.general] },
);
add(
  18,
  "Desafio · Sonic",
  "Conclua o chefe final de Sonic sem receber dano.",
  [
    "Escolha o confronto final em dificuldade normal e faça primeiro uma tentativa para reconhecer os sinais dos ataques.",
    "Na parte 3D, alinhe Sonic com o núcleo para ganhar terreno. Ao se aproximar, priorize desviar do golpe do chefe antes de voltar ao núcleo.",
    "Mantenha uma reserva de anéis e ajuste a posição para coletar os grupos do caminho; não gaste toda a tentativa apenas perseguindo o alvo.",
    "Evite projéteis, lasers, golpes e obstáculos. Há relatos conflitantes entre versões sobre detritos: trate qualquer colisão como motivo para refazer uma tentativa limpa.",
    "Conclua a luta inteira sem dano. Se for atingido, reinicie o confronto; não conte com recuperar anéis para apagar o dano sofrido.",
  ],
  "Separe sobrevivência e agressividade: identifique o sinal do golpe de perto, abra espaço e só então volte à aproximação. Não precisa fazer essa tentativa durante a primeira campanha.",
  { hard: true, spoiler: true, references: [refs.timeEater, refs.sonicBosses] },
);
add(
  19,
  "Ranks · Sonic",
  "Obtenha rank S nos 18 atos principais de Sonic.",
  [
    "Revise Ato 1 e Ato 2 de cada uma das nove zonas; use o resultado do ato para anotar os que ainda não têm S.",
    "Faça uma passagem para aprender a rota e outra voltada para tempo. Evite misturar busca de colecionáveis e tentativa de rank.",
    "Busque uma pontuação de rank A em uma corrida sem morrer, aproveitando o bônus Perfect para chegar ao S.",
    "Se morrer, recomece o ato para uma tentativa limpa. Chefes e Challenge Acts não entram neste requisito.",
  ],
  "A exigência de corrida sem morte é da metade Sonic. Não transfira automaticamente essa regra para a metade Shadow.",
  { hard: true, references: [refs.completion] },
);
add(
  20,
  "Desafios · Sonic",
  "Conclua todos os Challenge Acts de Sonic.",
  [
    "Depois de liberar os desafios de cada zona, entre nos portais dos dois Sonics.",
    "Complete os 90 desafios e confira o registro de conclusão de cada portal.",
    "Após concluir um desafio, recolha também sua recompensa de sino quando estiver buscando a coleção completa.",
    "Uma vitória é suficiente para este troféu: ranks S dos desafios não são o objetivo de Big Bang.",
  ],
  "Separe na sua anotação desafio concluído e recompensa coletada. Isso evita voltar ao portal apenas para a coleção.",
  { references: [refs.completion, refs.stages] },
);
add(
  21,
  "Habilidades · Sonic",
  "Obtenha todas as habilidades de Sonic.",
  [
    "Visite a loja de habilidades de Omochao e compre as opções que já estiverem disponíveis.",
    "Complete os desafios e reúna os cinco anéis vermelhos de cada ato para liberar as demais habilidades.",
    "Retorne à loja e confira o inventário dos dois Sonics. Habilidade desbloqueada e habilidade já comprada podem ser estados diferentes.",
    "Se parecer faltar apenas uma, revise os requisitos por ato e o inventário antes de atribuir o problema ao contador.",
  ],
  "Esta coleção pertence à campanha de Sonic. Os poderes de Shadow não substituem uma habilidade que falta na loja.",
  { references: [refs.general, refs.completion] },
);
add(
  22,
  "Colecionáveis · Sonic",
  "Resgate os 54 Chao espalhados pelos atos de Sonic.",
  [
    "Procure três Chao em cada um dos 18 atos principais, tanto com Sonic Clássico quanto com Sonic Moderno.",
    "Faça uma passagem de exploração separada da tentativa de rank S; desacelere para examinar rotas alternativas.",
    "Consulte as pistas da seção de resgate de Chao na sala de coleção e repita os atos que ainda têm pendências.",
    "Não procure um Chao Garden: o objetivo desta versão é resgatar os colecionáveis colocados nos níveis.",
  ],
  "Use uma lista com zona, ato e quantidade resgatada. A contagem de um ato não completa automaticamente a do outro.",
  { references: [refs.chao, refs.general] },
);
add(
  23,
  "Colecionáveis · Sonic",
  "Colete os 90 Red Star Rings.",
  [
    "Procure cinco anéis vermelhos em cada ato de cada zona: nove zonas, dois atos, cinco anéis por ato.",
    "Converse com os personagens perto dos portais para obter pistas quando um anel estiver faltando.",
    "Revisite os atos com foco em exploração e confira os indicadores do que foi coletado. Planeje outra passagem quando uma rota alternativa não puder ser retomada.",
    "Termine a coleta nos dois Sonics e confira a coleção antes de passar à próxima zona.",
  ],
  "Esses anéis também se relacionam a habilidades e à coleção de Sonic; uma revisão por ato ajuda três objetivos ao mesmo tempo.",
  { references: [refs.rings] },
);
add(
  24,
  "Coleção · Sonic",
  "Complete a coleção de Sonic Generations.",
  [
    "Termine a história, reúna os anéis vermelhos e resgate os Chao de cada ato.",
    "Complete os Challenge Acts e recolha as recompensas de seus sinos, em vez de sair imediatamente ao vencer.",
    "Abra a sala de coleção e use os espaços ainda vazios para decidir qual atividade precisa ser revisitada.",
    "Mantenha separadas as listas Sonic e Shadow: completar a sala de uma campanha não conclui a da outra.",
  ],
  "Use o registro da coleção como checklist final. Não presuma que apenas terminar a história preenche todas as recompensas.",
  { references: [refs.completion] },
);

const shadowZones = [
  "SPACE COLONY ARK",
  "RAIL CANYON",
  "KINGDOM VALLEY",
  "SUNSET HEIGHTS",
  "CHAOS ISLAND",
];
shadowZones.forEach((zone, i) =>
  add(
    25 + i,
    "História · Shadow",
    `Restaure o portal de ${zone} na campanha de Shadow.`,
    [
      `Prossiga na campanha de Shadow até abrir ${zone} em White Space.`,
      "Conclua os dois atos principais da zona e volte ao hub para registrar a restauração.",
      "Se o caminho seguinte estiver bloqueado, siga as missões e os confrontos da campanha para adquirir o poder necessário.",
    ],
    "Explorar o hub e progredir na história são tarefas complementares. Deixe pontos que exigem um poder ainda indisponível para o retorno.",
    { references: [refs.general, refs.powers] },
  ),
);
add(
  30,
  "História · Shadow",
  "Conclua o Ato 2 de Radical Highway.",
  [
    "Avance a história de Shadow e conclua os objetivos que liberam a sequência final de fases.",
    "Percorra Radical Highway até concluir seu Ato 2, usando os poderes que a campanha já apresentou.",
    "Confirme a tela de resultado antes de sair. Para a platina, o fim da fase e o rank S são verificações separadas.",
  ],
  "Uma tentativa segura resolve a história; volte depois para melhorar o resultado, com a rota já conhecida.",
  { spoiler: true, references: [refs.general] },
);
add(
  31,
  "Chefe · Shadow",
  "Derrote Biolizard.",
  [
    "Desvie das investidas e procure a abertura que permite alcançar o ponto vulnerável.",
    "Use Chaos Spears para lidar com projéteis e carregar Chaos Control nas seções em que o jogo apresenta essa interação.",
    "Aproveite Chaos Control para criar janelas de ataque e responda às mudanças da arena até terminar o confronto.",
  ],
  "O combate apresenta usos dos poderes, não apenas corrida. Identifique o que cada fase pede antes de tentar causar dano continuamente.",
  { spoiler: true, references: [refs.biolizard] },
);
add(
  32,
  "Chefe · Shadow",
  "Derrote Metal Overlord.",
  [
    "Entre no confronto com Doom Surf liberado e use a superfície da água como a pista da luta.",
    "Use Surf Spin para devolver os projéteis e objetos que a arena permite usar contra o chefe.",
    "Quando a defesa se abrir, aproxime-se pela rota de ataque ao corpo. Repita as fases, preservando anéis e espaço para desviar.",
  ],
  "Praticar a ação Surf Spin antes do confronto facilita a leitura da luta; boost sozinho não substitui a devolução dos objetos.",
  { spoiler: true, references: [refs.metal] },
);
add(
  33,
  "Chefe · Shadow",
  "Derrote Mephiles.",
  [
    "Prossiga na campanha até liberar o acesso ao confronto e os poderes necessários para alcançá-lo.",
    "Use Doom Morph nas superfícies apropriadas e Chaos Control para organizar as janelas de combate.",
    "Elimine as ameaças da arena e aproveite a abertura no chefe; responda às transições da luta em vez de repetir ataques enquanto ele estiver protegido.",
  ],
  "Reserve o poder para uma situação em que ele realmente mude a abertura. Se estiver apenas perseguindo o alvo, observe primeiro a sequência da arena.",
  { spoiler: true, references: [refs.mephiles, refs.powers] },
);
add(
  34,
  "História · Shadow",
  "Conclua a campanha de Shadow Generations.",
  [
    "Complete os atos, confrontos e objetivos da campanha de Shadow.",
    "Avance pela sequência final até vencer o confronto e registrar a conclusão.",
    "Retorne a White Space para a limpeza de colecionáveis, desafios e ranks que ficaram pendentes.",
  ],
  "Não interrompa uma primeira vitória apenas porque recebeu dano. A tentativa perfeita é um objetivo separado.",
  { spoiler: true, references: [refs.general] },
);
add(
  35,
  "Desafio · Shadow",
  "Vença o confronto final completo de Shadow sem receber dano.",
  [
    "Escolha o confronto normal e trate Devil Doom e Neo Devil Doom como uma única tentativa: as duas partes precisam ficar sem dano.",
    "Reconheça o padrão de cada seção antes de se aproximar. O objetivo é evitar qualquer golpe, agarrão ou colisão, não apenas terminar com anéis.",
    "Nas seções com poderes, execute a defesa exigida antes de buscar mais dano. Uma abertura extra não compensa invalidar a tentativa.",
    "Na parte aérea, mantenha o movimento para desviar dos disparos e golpes. Um contato pode contar como dano mesmo sem uma perda evidente de anéis.",
    "Se for atingido, refaça o confronto completo. Chegue à tela de resultado com todas as fases intactas.",
  ],
  "Pratique as seções separando o que te atinge: projétil, parede ou ataque do chefe. Só inicie uma tentativa perfeita quando reconhecer esses sinais.",
  { hard: true, spoiler: true, references: [refs.noDamage, refs.general] },
);
add(
  36,
  "Ranks · Shadow",
  "Obtenha rank S nos atos principais de Shadow.",
  [
    "Faça uma lista dos atos principais com resultado inferior a S e volte a eles pela seleção de fase.",
    "Use o resultado e o tempo de referência do próprio ato para ajustar a rota. Evite desvios de coleção durante a tentativa.",
    "Uma conclusão com Doom Wing ativado ou desativado pode atender ao requisito; não é necessário fazer ambas só por este troféu.",
    "Diferentemente de Sonic, uma morte não elimina necessariamente a chance de S em Shadow: o tempo perdido e o resultado final importam. Chefes e desafios não são a lista principal de atos deste requisito.",
  ],
  "Há relatos de contador atrasado em outras plataformas. Confira os resultados dos atos e refaça os pendentes antes de concluir que seu save está com problema.",
  { hard: true, references: [refs.ranks] },
);
add(
  37,
  "Desafios · Shadow",
  "Complete os Challenge Acts de Shadow.",
  [
    "Visite os portais de desafio disponíveis em White Space e registre cada conclusão.",
    "Volte após avançar a campanha para acessar os desafios que dependem de poderes e progressão.",
    "Depois da história, confira também a variante Doom Zone e seus portais adicionais.",
    "Revise portais ainda sem conclusão; rank S dos desafios não é exigência deste troféu.",
  ],
  "Recolha as chaves de coleção nos desafios quando disponíveis, evitando uma segunda passagem apenas para abrir caixas.",
  { references: [refs.general] },
);
add(
  38,
  "Colecionáveis · Shadow",
  "Entregue todas as 80 peças da máquina a Orbot e Cubot.",
  [
    "Explore White Space depois de obter os poderes necessários para chegar aos pontos altos e passagens alternativas.",
    "Colete as peças e entregue-as a Orbot e Cubot; não pare apenas na quantidade intermediária que gera uma recompensa.",
    "Para as últimas peças, use uma referência visual e percorra uma rota por regiões, marcando os pontos já revisados.",
    "Volte aos personagens para a entrega final e confira o registro da conquista.",
  ],
  "Use um checklist próprio ao seguir o vídeo; uma peça ainda não coletada pode estar em uma área que você já visitou.",
  { references: [refs.parts] },
);
add(
  39,
  "Colecionáveis · Shadow",
  "Abra todas as 96 Collection Boxes de White Space.",
  [
    "Reúna chaves nos atos principais e nos desafios de Shadow; as caixas exigem a chave correspondente.",
    "Explore White Space com os poderes liberados e abra cada caixa, não apenas marque sua posição.",
    "Use a referência visual para organizar uma varredura pelas regiões e alturas do hub.",
    "Revise também as caixas da variante Doom Zone antes de concluir que a lista está completa.",
  ],
  "Preparar as chaves antes da varredura final reduz as idas e voltas a uma caixa que você encontra, mas ainda não consegue abrir.",
  { hard: true, references: [refs.boxes, refs.keys] },
);
add(
  40,
  "Coleção · Shadow",
  "Complete a coleção de Shadow Generations.",
  [
    "Conclua a campanha e revise a sala de coleção para descobrir quais categorias ainda têm espaços vazios.",
    "Termine caixas, entregas de peças, desafios do hub e as atividades da variante Doom Zone que fornecem recompensas de coleção.",
    "Revise as páginas de diário e converse com os personagens nos pontos da história/hub que ainda tiverem diálogo pendente.",
    "Confira a coleção novamente após receber cada recompensa. Relatos de outras plataformas indicam pendências de diálogo; use isso como verificação adicional, não como prova de um bug no PS5.",
  ],
  "Separar recompensas por origem ajuda mais que repetir todas as fases. Uma lacuna de galeria nem sempre vem de uma caixa.",
  { hard: true, spoiler: true, references: [refs.shadowCollection] },
);

const roadmap = {
  summary:
    "Duas campanhas, uma platina. Avance primeiro pelas histórias de Sonic e Shadow; depois organize a coleta, os desafios e os ranks S. Reserve as tentativas sem dano para quando conhecer os dois confrontos finais.",
  warning:
    "Guia pesquisado e preparado nesta sessão, sem chamada à API de geração paga. A lista e os ícones vêm da PSN PS5. Estratégias foram cruzadas com guias e relatos de outras plataformas; diferenças, possíveis bugs e estimativas exigem conferência no jogo. Tempo e dificuldade abaixo são estimativas editoriais. DLC não integra este guia.",
  difficulty: 5,
  hours: "25–40",
  missable:
    "Nenhum identificado na pesquisa; atos e desafios podem ser repetidos.",
  playthroughs: 1,
  phases: [
    {
      title: "Conclua a campanha de Sonic",
      time: "4–7 h",
      description:
        "Jogue as nove zonas com os dois Sonics e conclua os confrontos da história. Pegue o que encontrar, mas não interrompa o ritmo para buscar cada item ou obter rank S.",
      tasks: [
        "Completar os atos de Sonic Clássico e Moderno",
        "Vencer os chefes e rivais",
        "Registrar a conclusão da campanha de Sonic",
      ],
    },
    {
      title: "Conclua a campanha de Shadow",
      time: "4–7 h",
      description:
        "Avance pelos atos e poderes de Shadow até liberar a exploração final. Use a primeira campanha para conhecer os caminhos e os confrontos; deixe a tentativa sem dano para a limpeza.",
      tasks: [
        "Concluir os atos e confrontos de Shadow",
        "Aprender os poderes apresentados pela campanha",
        "Voltar ao hub para acessar o conteúdo liberado após a história",
      ],
    },
    {
      title: "Feche as duas coleções",
      time: "8–13 h",
      description:
        "Faça uma passagem de coleta sem a pressão do cronômetro. Em Sonic, revise anéis, Chao e recompensas dos desafios. Em Shadow, prepare chaves e varra o hub, incluindo suas variantes.",
      tasks: [
        "Sonic: anéis vermelhos, Chao, habilidades e coleção",
        "Shadow: peças entregues e caixas abertas",
        "Conferir recompensas de desafios e espaços restantes das coleções",
      ],
    },
    {
      title: "Ranks S e as duas tentativas sem dano",
      time: "6–13 h",
      description:
        "Trabalhe um ato por vez, usando a tela de resultado para decidir o que melhorar. Pratique os chefes finais antes de buscar a tentativa perfeita; uma falha não apaga a campanha concluída.",
      tasks: [
        "Obter S nos atos principais de Sonic e Shadow",
        "Concluir os dois chefes finais sem dano",
        "Conferir a lista PSN do jogo base antes de buscar a platina",
      ],
    },
  ],
  trophies: base.trophies.map((t) => {
    const content = entries.get(t.trophyId);
    if (!content) throw new Error(`Missing trophy ${t.trophyId}`);
    return {
      id: `psn-${t.trophyId}`,
      name: t.trophyName,
      type: t.trophyType,
      image: t.trophyIconUrl,
      ...content,
      spoiler: Boolean(t.trophyHidden || content.spoiler),
    };
  }),
  sources: [
    {
      title: "PlayStation Network — lista PS5 importada e ícones do jogo base",
      url: "https://www.playstation.com/",
    },
    ...Object.values(refs),
  ],
  preview: false,
  source: "session-research",
  authoredAt: "2026-12-29",
  generatedAt: new Date().toISOString(),
  revision: "2026-12-29.3",
  officialList: true,
};
attachTrophyVideos(roadmap, 'sonic-x-shadow-generations');
validateRoadmap(roadmap, base.trophies);
export const publishedGame = {
  ...base.game,
  difficulty: roadmap.difficulty,
  hours: roadmap.hours,
};
export default roadmap;
