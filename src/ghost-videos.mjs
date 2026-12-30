const video = (id, title, channel, edition, note) => ({
  title, channel, edition, note, url: `https://www.youtube.com/watch?v=${id}`,
  checkedAt: '2026-12-29', verification: 'title-description',
});
export const ghostVideos = {
  'ghost-duels': [video('2U5c5f9_kb8', 'Localização e confrontos dos duelos', 'PowerPyx', 'Ghost of Tsushima · PS4 (2020)', 'Referência do jogo base para a edição PS5. O vídeo revela os adversários e confrontos da história.')],
  'ghost-tales': [video('xNVc13Y55T0', 'Helping Sword Hand — encontrar os contos restantes', 'Trophäen Detektiv', 'Ghost of Tsushima · PS5', 'Use como índice de contos e personagens; este guia demonstrativo continua cobrindo apenas oito conquistas selecionadas.')],
  'ghost-fall': [video('eIKAahVAY0E', 'Have a Nice Fall — posicionar e empurrar o inimigo', 'PowerPyx', 'Ghost of Tsushima · PS4 (2020)', 'Referência de combate do jogo base, aplicável como demonstração para PS5; confira os comandos da sua configuração.')],
  'ghost-cooper': [video('u0JbLREQ1O8', 'Cooper Clan Cosplayer — localização das peças do conjunto', 'PowerPyx', 'Ghost of Tsushima · PS4 (2020)', 'Contém áreas da região final. Use os nomes das peças e os requisitos do guia para conferir a edição PS5.')],
  'ghost-bow': [video('q-neqJy91lg', 'Honor the Unseen — dez altares escondidos', 'PowerPyx', 'Ghost of Tsushima · PS4 (2020)', 'Demonstra posições e gesto de reverência no jogo base. Não é um guia dos altares de Iki.')],
};
