export const PSN_SYNC_INTERVAL = 5 * 60 * 1000;
export const PSN_FOCUS_COOLDOWN = 60 * 1000;

export function mergePsnLibrary(previous, games, replaceDemo = false) {
  const next = replaceDemo ? {} : { ...previous };
  for (const game of games) {
    const existing = next[game.id];
    next[game.id] = {
      ...existing, game,
      status: game.platinum ? 'completed' : existing?.status === 'backlog' ? 'backlog' : 'playing',
      baseline: Array.isArray(game.completed) ? 0 : game.earned || 0,
      completed: game.completed || [],
      favorite: existing?.favorite || false,
      platinum: Boolean(game.platinum),
    };
  }
  return next;
}

export function createPsnSyncSession({ load, apply, busy, error, now = Date.now, timeout = 90_000 }) {
  let flight = null, version = 0, lastAttempt = -Infinity;
  return {
    run(username, { background = false } = {}) {
      if (flight) return flight.promise;
      if (background && now() - lastAttempt < PSN_FOCUS_COOLDOWN) return Promise.resolve(null);
      lastAttempt = now();
      const currentVersion = version;
      const controller = new AbortController();
      busy(true);
      const timer = setTimeout(() => controller.abort(), timeout);
      const current = { controller, promise: null };
      current.promise = Promise.resolve().then(() => load(username, controller.signal)).then(data => {
        if (currentVersion !== version) return null;
        error('');
        apply(data, { background });
        return data;
      }).catch(cause => {
        if (currentVersion !== version) return null;
        const message = controller.signal.aborted
          ? 'A sincronização demorou demais. Seu progresso anterior foi preservado. Tente atualizar novamente.'
          : cause.message || 'Não foi possível atualizar as conquistas. Seu progresso anterior foi preservado.';
        error(message);
        throw new Error(message);
      }).finally(() => {
        clearTimeout(timer);
        if (flight === current) { flight = null; busy(false); }
      });
      flight = current;
      return current.promise;
    },
    cancel() {
      version += 1;
      flight?.controller.abort();
      flight = null;
      lastAttempt = -Infinity;
      busy(false);
    },
  };
}

export function startPsnAutoSync({ sync, document, window }) {
  let active = true;
  const refresh = () => {
    if (active && document.visibilityState === 'visible' && window.navigator.onLine !== false)
      Promise.resolve().then(() => active ? sync() : null).catch(() => {});
  };
  // Adiar o primeiro ciclo permite limpar a montagem de verificação do React StrictMode.
  const first = window.setTimeout(refresh, 0);
  const interval = window.setInterval(refresh, PSN_SYNC_INTERVAL);
  window.addEventListener('focus', refresh);
  window.addEventListener('online', refresh);
  document.addEventListener('visibilitychange', refresh);
  return () => {
    active = false;
    window.clearTimeout(first);
    window.clearInterval(interval);
    window.removeEventListener('focus', refresh);
    window.removeEventListener('online', refresh);
    document.removeEventListener('visibilitychange', refresh);
  };
}
