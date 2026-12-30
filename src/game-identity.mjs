export function linkedGameId(library, id) {
  return Object.entries(library).find(([, entry]) => entry.linkedRawgIds?.includes(id))?.[0] || id;
}

export function linkRawgToPsn(current, source, targetId) {
  const target = current.library[targetId], game = target?.game;
  if (!/^rawg-\d+$/.test(source?.id || '') || !game?.npCommunicationId || game.id !== `psn-${game.npCommunicationId}` || (game.platform && game.platform !== 'PS5') || (source.platform && source.platform !== 'PS5'))
    throw new Error('Escolha a mesma edição PS5 já importada da PSN.');
  const linked = linkedGameId(current.library, source.id);
  if (linked !== source.id && linked !== targetId) throw new Error('Este jogo já está vinculado a outra lista PSN.');
  const sourceRoadmap = current.roadmaps[source.id], targetRoadmap = current.roadmaps[targetId];
  if (sourceRoadmap && targetRoadmap) throw new Error('Os dois jogos têm roadmaps salvos. O vínculo foi cancelado para preservar os dois guias.');
  if (sourceRoadmap) {
    const official = new Map((game.trophies || []).map((t) => [t.id, t]));
    if (sourceRoadmap.trophies?.length !== official.size || !official.size || sourceRoadmap.trophies.some((t) => official.get(t.id)?.name !== t.name || official.get(t.id)?.type !== t.type))
      throw new Error('O roadmap do catálogo não corresponde à lista PSN. O vínculo foi cancelado para preservar o guia.');
  }
  const sourceEntry = current.library[source.id];
  const library = { ...current.library, [targetId]: {
    ...target,
    favorite: Boolean(target.favorite || sourceEntry?.favorite),
    linkedRawgIds: [...new Set([...(target.linkedRawgIds || []), source.id])],
  } };
  delete library[source.id];
  const roadmaps = { ...current.roadmaps };
  if (sourceRoadmap) { roadmaps[targetId] = sourceRoadmap; delete roadmaps[source.id]; }
  const notes = { ...current.notes }, sourceNote = notes[source.id]?.trim(), targetNote = notes[targetId]?.trim();
  if (sourceNote && sourceNote !== targetNote) notes[targetId] = targetNote ? `${targetNote}\n\nAnotações do catálogo:\n${sourceNote}` : sourceNote;
  return { ...current, library, roadmaps, notes };
}
