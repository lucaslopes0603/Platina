// Curadoria por título e descrição públicos em 29/12/2026; não é teste de reprodução ou de gameplay.
const video = (id, title, channel, edition, note, seconds = 0) => ({
  title, channel, edition, note,
  url: `https://www.youtube.com/watch?v=${id}${seconds ? `&t=${seconds}s` : ''}`,
  checkedAt: '2026-12-29', verification: 'title-description',
});
const shadow = video('fToo-XLDdyw', 'Shadow: rota completa com ranks S e colecionáveis', '', 'Shadow Generations · jogo base', 'Vídeo longo com capítulos. Use a seção do ato ou coleção que falta; não inclui o requisito de Sonic.');
const sonicCollect = video('CO2yyB5P0d4', 'Sonic: 54 Chao e anéis vermelhos por ato', 'Stickman Guides', 'Sonic X Shadow Generations · versão 2024', 'Use os capítulos da descrição para escolher zona e ato.');
const bunkerCollect = video('mEyNxhZSeMI', 'Bunker: notas, bolsas, mapas, ventilações e correntes', 'Dapin Helper', 'The Bunker · Hard/Shell Shock', 'Referência de exploração; dificuldade e distribuição de certos itens diferem da rota Easy do guia. Códigos pertencem à campanha gravada.');
const experiments = (seconds, title) => video('DI5ddMLmkgY', title, 'Game Achiever', 'Amnesia: The Bunker · gravação 2023', 'Abre no capítulo indicado pelo autor. Recursos e códigos podem variar na sua campanha.', seconds);
const bedrock = (id, title) => video(id, title, 'ComplexNeko', 'Minecraft Bedrock · gravação 2024', 'Referência de mecânica Bedrock; não usa a lista de avanços Java. Confira controles e versão no PS5.');
const royal2020 = (id, title, channel, note = 'Gravação de Royal para PS4 (2020), usada como referência de mecânica na edição PS5.') => video(id, title, channel, 'Persona 5 Royal · PS4 (2020)', note);

export const trophyVideos = {
  'sonic-x-shadow-generations': {
    'psn-18': [video('z9riUNmzHKI', 'Time Eater sem dano — Can’t Touch This', 'AMHarbinger', 'Sonic X Shadow Generations · versão 2024', 'Demonstração do confronto completo; contém spoilers do chefe final de Sonic.')],
    'psn-19': [video('UrgX3CRijuM', 'Rotas de rank S — Sonic Clássico e Moderno', 'InsipidCjs', 'Sonic Generations original · gravação 2017', 'Referência de trajetos da versão original. Remaster de 2024 pode mudar comandos, habilidades e avaliação; siga os requisitos do texto.')],
    'psn-22': [sonicCollect], 'psn-23': [sonicCollect],
    'psn-35': [video('v4lvgHfGnTI', 'Chefe final de Shadow sem dano — Untouchable', 'Stickman Guides', 'Shadow Generations · versão 2024', 'Contém o confronto final completo e sua condição sem dano.')],
    'psn-36': [shadow], 'psn-38': [shadow],
    'psn-39': [video('z7Df2ddfsGE', 'Localização das 96 Collection Boxes', 'Stickman Guides', 'Shadow Generations · White Space', 'Use os capítulos para localizar a caixa faltante. Algumas exigem chaves e progressão de poderes.')],
    'psn-40': [shadow],
  },
  'persona-5-royal': {
    'psn-25': [royal2020('c27jufIfGmk', 'Talent Thief — obtenção do acessório', 'ZestraX', 'Royal PS4 (2020). Demonstração do objetivo; o requisito PSN é um acessório de habilidade, apesar de a descrição externa usar “Skill Card”.')],
    'psn-32': [royal2020('D5KfmAFxNxs', 'Reaper — alternativa em dificuldade Safe', '', 'A demonstração usa Safe. Salve em outro slot antes: não é possível elevar a dificuldade depois naquele estado do jogo. Não utiliza o exploit de gripe do original.')],
    'psn-34': [royal2020('oY2z4qQOfsw', 'Group Guillotine — liberar e fazer a fusão de grupo', 'The Commissioner of Games')],
    'psn-35': [royal2020('2Q3-YiYnNkU', 'Lockdown e incenso — Intensive Training', 'The Commissioner of Games')],
    'psn-52': [royal2020('-eculvzLENA', 'Maid café — caminho até o menu especial', 'ZestraX')],
  },
  'minecraft-playstation-5-edition': {
    'psn-12': [video('e6sY_QxJjUM', 'On A Rail — demonstração da viagem', 'Jpresgrave_03', 'Minecraft PS5 · gravação 2025', 'Mostra o objetivo na edição PS5. Planeje os materiais e o deslocamento de 500 blocos pelas instruções do guia.')],
    'psn-16': [bedrock('75LcFKqnmU0', 'When Pigs Fly — queda montado no porco')],
    'psn-21': [bedrock('jNKejJmtTgI', 'Sniper Duel — posicionamento e distância')],
    'psn-23': [bedrock('wTvsuOCj6cI', 'Return to Sender — devolver a bola de fogo')],
    'psn-26': [video('8Cy8RwoqPQM', 'Localizar a fortaleza e entrar no End', 'Prowl8413', 'Minecraft Bedrock 1.21', 'Abre no capítulo de localização da fortaleza; sementes do vídeo não são necessárias.', 415)],
    'psn-27': [video('8Cy8RwoqPQM', 'Preparação e combate ao Ender Dragon', 'Prowl8413', 'Minecraft Bedrock 1.21', 'O autor também demonstra ressurgimento. Para o jogo base, concentre-se na preparação e na primeira vitória; não precisa ressuscitar o dragão.', 153)],
    'psn-29': [bedrock('cAgShrLiRh8', 'Overkill — preparar dano em um único golpe')],
    'psn-49': [bedrock('co188vI-EC0', 'Zombie Doctor — fraqueza e maçã dourada')],
  },
  'amnesia-the-bunker': {
    'psn-9': [bunkerCollect], 'psn-10': [bunkerCollect],
    'psn-11': [video('xCvROZs9OlQ', 'Rota comentada para Toot Sweet', 'Neon Slice', 'Amnesia: The Bunker · gravação 2023', 'Referência de rota, não garantia de tempo na sua campanha. Códigos e recursos variam; use a margem conservadora do texto.')],
    'psn-13': [bunkerCollect], 'psn-16': [bunkerCollect],
    'psn-17': [video('MmOjawOR2tk', 'Life Preserver — salvar o prisioneiro', 'Ben-Gun', 'Amnesia: The Bunker', 'Demonstra a sequência de pegar o alicate e voltar ao controle. Faça save antes da tentativa.')],
    'psn-21': [video('zlBuY55wj-c', 'Beast Master — destruir a ponte sob a criatura', 'Ben-Gun', 'Amnesia: The Bunker', 'Contém spoilers do confronto final. Leve uma granada e prepare a distração.')],
    'psn-23': [experiments(2073, 'Trickster — demonstração com armadilha')],
    'psn-35': [bunkerCollect],
    'psn-38': [experiments(2853, 'Cut It Off — bloquear a abertura da criatura')],
    'psn-39': [experiments(2775, 'Extreme Ratter — concentrar os ratos para a explosão')],
  },
  'grand-theft-auto-vi': {
    'psn-16': [video('R4vmjPSuMBw', 'The Shootist — ouros nos desafios de tiro', 'HarryNinetyFour', 'GTA VI · gravação dezembro/2026', 'Use os capítulos por percurso e dificuldade. O contador da versão instalada prevalece.')],
    'psn-17': [video('BD-IhOcQKoM', 'Top Fun — circuitos e rotas dos drones', 'Guia do ED', 'GTA VI · gravação dezembro/2026', 'O vídeo também cobre provas para 100%. A condição deste troféu é vencer em cada local; confira a diferença no texto.')],
    'psn-35': [video('yGVVlVUvg5Q', 'Gunslinger — cinco inimigos em um Combat Focus', 'PS5Trophies', 'GTA VI · PS5', 'Demonstra um grupo de inimigos e o uso de arma explosiva durante a mesma ativação.')],
    'psn-36': [video('RMWPZ3cSF3A', 'Catch Me If You Can — acesso e decolagem no VCIA', 'PowerPyx', 'GTA VI · gravação novembro/2026', 'Mostra o avião ligado à ponte de embarque e a distância após decolar.')],
    'psn-37': [video('P4Pr2JMn3Ek', 'Challenging Tank — localização do Rhino', 'PS5Trophies', 'GTA VI · PS5', 'Demonstra a aproximação à base e o uso do tanque; salve antes de alterar seu perfil criminal.')],
    'psn-38': [video('wsZFaiVqLFk', 'Sneakthief — rota furtiva pela joalheria', 'Gatabud', 'GTA VI · gravação 24/12/2026', 'Relato do autor em Richardson Jewelry. Códigos e comportamento podem mudar; não é uma correção garantida de bugs.')],
    'psn-44': [video('tsWwtBxLY5g', 'Capital Offense — Banshee e vitrine do showroom', 'PowerPyx', 'GTA VI · gravação novembro/2026', 'Requer o desbloqueio do Key Cloner na sua campanha.')],
    'psn-45': [video('MQP7zzd5KGo', 'Let’s Go Bowling — os três objetos de valor', 'PowerPyx', 'GTA VI · gravação novembro/2026', 'Demonstra relógio, espingarda e cofre; finalize a fuga para conferir o registro.')],
    'psn-46': [video('h2R5s3lgP5E', 'Personal Best — ciclo de treinos da dupla', 'Everton Santos Play', 'GTA VI · gravação 28/12/2026', 'Mostra conteúdo do capítulo 4. Persistem relatos de condições divergentes; o vídeo não garante resolver falha no contador.')],
    'psn-48': [video('N5chdGZVzGQ', 'Bad Luck, I Guess — retorno ao roubo do prólogo', 'PowerPyx', 'GTA VI · gravação novembro/2026', 'Faça como Lucia sozinha e preserve a condição de fuga a pé descrita no guia.')],
    'psn-49': [video('KtFwhvi-G3M', 'The Truth Is Out There — localização do evento noturno', 'PowerPyx', 'GTA VI · gravação novembro/2026', 'Contém spoilers. O aparecimento é aleatório; há relatos de registros por outros eventos.')],
    'psn-50': [video('KMbw-uobKrk', 'Ten Pin — ataques corpo a corpo de veículo', 'PowerPyx', 'GTA VI · gravação novembro/2026', 'É o desafio de ataques a partir de veículo, não uma partida de boliche.')],
  },
};

export function attachTrophyVideos(roadmap, slug) {
  for (const [id, videos] of Object.entries(trophyVideos[slug] || {})) {
    const trophy = roadmap.trophies.find(t => t.id === id);
    if (!trophy) throw new Error(`Vídeo associado a troféu inexistente: ${slug}/${id}`);
    trophy.videos = videos.map(v => ({ ...v }));
    // Evita repetir o mesmo vídeo na seção de referências de texto.
    const ids = new Set(videos.map(v => new URL(v.url).searchParams.get('v')));
    trophy.references = trophy.references?.filter(r => {
      try { const u = new URL(r.url); return !u.hostname.endsWith('youtube.com') || !ids.has(u.searchParams.get('v')); }
      catch { return true; }
    });
  }
  return roadmap;
}
