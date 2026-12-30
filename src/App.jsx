import React, { useState, useEffect, useRef } from "react";
import { createPsnSyncSession, mergePsnLibrary, startPsnAutoSync } from './psn-sync.mjs';
import { JourneyBackup, LinkPsnGame } from './JourneyTools.jsx';
import { readJourneyNotes, persistJourney } from './journey.mjs';
import { linkedGameId, linkRawgToPsn } from './game-identity.mjs';
import RoadmapChat from './RoadmapChat.jsx';
import {
  Trophy,
  PlayCircle,
  LayoutDashboard,
  Compass,
  Library,
  Route,
  Heart,
  Search,
  ArrowUpRight,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  Plus,
  Check,
  Clock,
  Target,
  Sparkles,
  Settings,
  Gamepad2,
  Bell,
  X,
  SlidersHorizontal,
  MoreHorizontal,
  ShieldCheck,
  Flame,
  ExternalLink,
  Loader2,
  LogOut,
  Menu,
  Eye,
  EyeOff,
  Link2,
  Download,
  Trash2,
  BookOpen,
  Flag,
  CheckCheck,
  RefreshCw,
} from "lucide-react";
import {
  games,
  initialLibrary,
  img,
  difficultyLabel,
  previewRoadmaps,
} from "./data";

const navItems = [
  ["dashboard", "Visão geral", LayoutDashboard],
  ["explore", "Explorar jogos", Compass],
  ["library", "Minha biblioteca", Library],
  ["roadmaps", "Meus roadmaps", Route],
  ["favorites", "Favoritos", Heart],
];
function useSaved(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value]);
  return [value, setValue];
}
const normalize = (t) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const percent = (entry, game) =>
  !game.total
    ? 0
    : Math.min(
        100,
        Math.round(
          (((entry?.baseline || 0) + (entry?.completed?.length || 0)) /
            (game.total || 1)) *
            100,
        ),
      );
async function api(path, body, options = {}) {
  const res = await fetch(
    path,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          signal: options.signal,
        }
      : options,
  );
  const data = await res.json();
  if (!res.ok)
    throw new Error(
      data.error || "Não foi possível concluir. Tente novamente.",
    );
  return data;
}
function IconButton({ label, children, ...props }) {
  return (
    <button className="icon-button" aria-label={label} title={label} {...props}>
      {children}
    </button>
  );
}
function Pill({ children, tone = "" }) {
  return <span className={`pill ${tone}`}>{children}</span>;
}

export default function App() {
  const [view, setView] = useState("dashboard"),
    [query, setQuery] = useState(""),
    [searching, setSearching] = useState(false),
    [catalog, setCatalog] = useState(games),
    [selected, setSelected] = useState(null),
    [modal, setModal] = useState(null),
    [mobileNav, setMobileNav] = useState(false),
    [toast, setToast] = useState("");
  const [library, setLibrary] = useSaved("platina-library-v1", initialLibrary),
    [roadmaps, setRoadmaps] = useSaved("platina-roadmaps-v1", {}),
    [profile, setProfile] = useSaved("platina-profile-v1", null),
    [demo, setDemo] = useSaved("platina-demo-v1", true),
    [spoilers, setSpoilers] = useSaved("platina-spoilers-v1", false);
  const [filters, setFilters] = useState(false),
    [genre, setGenre] = useState("Todos"),
    [difficulty, setDifficulty] = useState("Todas"),
    [tab, setTab] = useState("all"),
    [sort, setSort] = useState("recent"),
    [notifications, setNotifications] = useState(false),
    [connectionBusy, setConnectionBusy] = useState(false),
    [syncError, setSyncError] = useState(''),
    [status, setStatus] = useState({}),
    [searchError, setSearchError] = useState(""),
    [journeyRevision, setJourneyRevision] = useState(0);
  const [chatThreads,setChatThreads]=useState({}),[chatFocus,setChatFocus]=useState(null);
  const searchRef = useRef(null);
  const syncCallbacks = useRef(null);
  const syncSession = useRef(null);
  if (!syncSession.current) syncSession.current = createPsnSyncSession({
    load: (username, signal) => api('/api/psn/connect', { username }, { signal }),
    apply: (data, options) => syncCallbacks.current(data, options),
    busy: setConnectionBusy,
    error: setSyncError,
  });
  const sidebarRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const [isMobile, setIsMobile] = useState(
    () => window.matchMedia("(max-width: 760px)").matches,
  );
  useEffect(() => {
    const media = window.matchMedia("(max-width: 760px)");
    const update = () => {
      setIsMobile(media.matches);
      if (!media.matches) setMobileNav(false);
    };
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (!mobileNav || !isMobile) return;
    const drawer = sidebarRef.current;
    const items = () =>
      [...drawer.querySelectorAll("button,a[href],input,select")].filter(
        (el) => !el.disabled,
      );
    items()[0]?.focus();
    const trap = (e) => {
      if (e.key !== "Tab") return;
      const list = items();
      if (e.shiftKey && document.activeElement === list[0]) {
        e.preventDefault();
        list.at(-1)?.focus();
      } else if (!e.shiftKey && document.activeElement === list.at(-1)) {
        e.preventDefault();
        list[0]?.focus();
      }
    };
    drawer.addEventListener("keydown", trap);
    return () => {
      drawer.removeEventListener("keydown", trap);
      if (window.matchMedia("(max-width: 760px)").matches)
        mobileMenuRef.current?.focus();
    };
  }, [mobileNav, isMobile]);
  useEffect(() => {
    api("/api/status")
      .then(setStatus)
      .catch(() => {});
    api("/api/roadmaps/published")
      .then(({ items = [] }) => {
        setRoadmaps((prev) => {
          const next = { ...prev };
          for (const { game, roadmap } of items) {
            const current = next[game.id];
            if (
              !current ||
              current.preview ||
              (current.source === "session-research" &&
                (current.revision || "") < (roadmap.revision || ""))
            )
              next[game.id] = roadmap;
          }
          return next;
        });
        setCatalog((prev) => {
          const next = [...prev];
          for (const { game } of items) {
            const index = next.findIndex((g) => g.id === game.id);
            if (index === -1) next.push(game);
            else next[index] = { ...next[index], ...game };
          }
          return next;
        });
      })
      .catch(() => {});
  }, []);
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(""), 4000);
      return () => clearTimeout(t);
    }
  }, [toast]);
  useEffect(() => {
    if (!profile?.onlineId || !status.psn) return;
    const stop = startPsnAutoSync({
      sync: () => syncSession.current.run(profile.onlineId, { background: true }),
      document, window,
    });
    return () => { stop(); syncSession.current.cancel(); };
  }, [profile?.onlineId, status.psn]);
  useEffect(() => {
    const fn = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (!modal && !mobileNav) searchRef.current?.focus();
      }
      if (e.key === "Escape") {
        setModal(null);
        setNotifications(false);
        setMobileNav(false);
      }
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [modal, mobileNav]);
  useEffect(() => {
    if (!query.trim() || !status.catalog) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      setSearchError("");
      try {
        const res = await fetch(`/api/games?q=${encodeURIComponent(query)}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setCatalog((prev) => [
          ...prev,
          ...data.games.filter((g) => !prev.some((p) => p.id === g.id)),
        ]);
      } catch (e) {
        if (e.name !== "AbortError") setSearchError(e.message);
      } finally {
        setSearching(false);
      }
    }, 500);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [query, status.catalog]);
  const hiddenCatalogIds = new Set(Object.values(library).flatMap((entry) => entry.linkedRawgIds || []));
  const allGames = [
    ...catalog,
    ...Object.values(library)
      .map((v) => v.game)
      .filter((g) => g && !catalog.some((c) => c.id === g.id)),
  ].filter((game) => !hiddenCatalogIds.has(game.id));
  const myGames = allGames.filter((g) => library[g.id]);
  const activeGames = myGames.filter((g) => library[g.id].status === "playing");
  const earned = myGames.reduce(
    (n, g) =>
      n +
      (library[g.id].baseline || 0) +
      (library[g.id].completed?.length || 0),
    0,
  );
  const platinum = myGames.filter(
    (g) => library[g.id].platinum || percent(library[g.id], g) === 100,
  ).length;
  const go = (v) => {
    setView(v);
    setQuery("");
    setTab("all");
    setMobileNav(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const openGame = (g) => {
    const canonical = linkedGameId(library, g.id);
    if (canonical !== g.id) g = library[canonical].game;
    setSelected(g);
    setView("game");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const addGame = (g) => {
    const canonical = linkedGameId(library, g.id);
    if (canonical !== g.id) g = library[canonical].game;
    setLibrary((prev) => ({
      ...prev,
      [g.id]: prev[g.id] || {
        status: "playing",
        baseline: 0,
        completed: [],
        favorite: false,
        game: g,
      },
    }));
    setToast(`${g.title} está na sua biblioteca.`);
  };
  const favorite = (g) => {
    const canonical = linkedGameId(library, g.id);
    if (canonical !== g.id) g = library[canonical].game;
    setLibrary((prev) => ({
      ...prev,
      [g.id]: {
        ...(prev[g.id] || {
          status: "backlog",
          baseline: 0,
          completed: [],
          game: g,
        }),
        favorite: !prev[g.id]?.favorite,
      },
    }));
  };
  const toggleTrophy = (g, id) => {
    if (!library[g.id]) addGame(g);
    setLibrary((prev) => {
      const entry = prev[g.id] || {
        status: "playing",
        baseline: 0,
        completed: [],
        game: g,
      };
      return {
        ...prev,
        [g.id]: {
          ...entry,
          completed: entry.completed.includes(id)
            ? entry.completed.filter((x) => x !== id)
            : [...entry.completed, id],
        },
      };
    });
  };
  syncCallbacks.current = (data, { background }) => {
      setProfile(data.profile);
      setLibrary((prev) => mergePsnLibrary(prev, data.games, demo));
      setCatalog((prev) => [
        ...prev,
        ...data.games.filter((g) => !prev.some((p) => p.id === g.id)),
      ]);
      setDemo(false);
      if (!background) {
        setModal(null);
        setToast(`Conquistas atualizadas. ${data.games.length} jogos de PS5 sincronizados.${data.skipped ? ` ${data.skipped} não responderam; o progresso anterior deles foi mantido.` : ''}`);
      }
      if (data.skipped) setSyncError(`${data.skipped} jogos não responderam à PSN nesta atualização. O progresso anterior deles foi mantido.`);
  };
  const connect = (username) => syncSession.current.run(username);
  const currentJourney = () => ({ library, roadmaps, profile, notes: readJourneyNotes(localStorage), preferences: { spoilers, demo } });
  const applyJourney = (next) => {
    setLibrary(next.library); setRoadmaps(next.roadmaps); setProfile(next.profile);
    setDemo(Boolean(next.preferences.demo)); setSpoilers(Boolean(next.preferences.spoilers));
    setJourneyRevision((previous) => previous + 1);
  };
  const clearDemo = () => {
    syncSession.current.cancel();
    setDemo(false);
    setLibrary({});
    setProfile(null);
    setModal(null);
    setToast("Biblioteca pronta para a sua jornada.");
    go("explore");
  };
  const displayList = () => {
    let list =
      view === "explore"
        ? allGames
        : view === "favorites"
          ? myGames.filter((g) => library[g.id].favorite)
          : myGames;
    if (query)
      list = list.filter((g) =>
        normalize(g.title + " " + g.edition).includes(normalize(query)),
      );
    if (genre !== "Todos") list = list.filter((g) => g.genre === genre);
    if (difficulty !== "Todas")
      list = list.filter((g) =>
        difficulty === "easy"
          ? g.difficulty <= 3
          : difficulty === "medium"
            ? g.difficulty > 3 && g.difficulty <= 5
            : g.difficulty > 5,
      );
    if (tab !== "all") list = list.filter((g) => library[g.id]?.status === tab);
    if (sort === "name")
      list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "difficulty")
      list = [...list].sort(
        (a, b) => (a.difficulty ?? 99) - (b.difficulty ?? 99),
      );
    if (sort === "progress")
      list = [...list].sort(
        (a, b) => percent(library[b.id], b) - percent(library[a.id], a),
      );
    return list;
  };

  function GameCard({ game, compact = false }) {
    const entry = library[game.id];
    return (
      <article className={`game-card ${compact ? "compact" : ""}`}>
        <div className="game-art">
          <button
            className="art-button"
            onClick={() => openGame(game)}
            aria-label={`Ver ${game.title}`}
          >
            <img src={img(game)} alt={`Arte de ${game.title}`} loading="lazy" />
            <span className="art-shade" />
          </button>
          <span className="platform-tag">{game.platform === "PS4" ? "PS4 · no PS5" : "PS5"}</span>
          <button
            className={`favorite-button ${entry?.favorite ? "is-favorite" : ""}`}
            aria-label={
              entry?.favorite
                ? "Remover dos favoritos"
                : "Adicionar aos favoritos"
            }
            onClick={() => favorite(game)}
          >
            <Heart size={16} fill={entry?.favorite ? "currentColor" : "none"} />
          </button>
          {entry?.status === "playing" && (
            <span className="playing-label">
              <span />
              Em andamento
            </span>
          )}
          {entry?.status === "completed" && (
            <span className="playing-label platinum-label">
              <Trophy size={12} />
              Platinado
            </span>
          )}
          <button className="art-cta" onClick={() => openGame(game)}>
            Ver jogo <ArrowUpRight size={16} />
          </button>
        </div>
        <div className="game-info">
          <button className="game-name" onClick={() => openGame(game)}>
            {game.title}
          </button>
          <span className="game-edition">{game.edition}</span>
          {entry && entry.status !== "backlog" ? (
            <>
              <div className="card-progress-meta">
                <span>
                  <Trophy size={12} />
                  {(entry.baseline || 0) + (entry.completed?.length || 0)}{" "}
                  <span>/ {game.total} troféus</span>
                </span>
                <b>{percent(entry, game)}%</b>
              </div>
              <div className="progress-track">
                <span style={{ width: `${percent(entry, game)}%` }} />
              </div>
            </>
          ) : (
            <div className="card-bottom">
              <span>
                <Clock size={12} />
                {game.hours ? `${game.hours} h` : "A pesquisar"}
              </span>
              <button
                onClick={() => addGame(game)}
                aria-label={`Adicionar ${game.title}`}
              >
                <Plus size={16} />
                Adicionar
              </button>
            </div>
          )}
        </div>
      </article>
    );
  }

  function Dashboard() {
    const hero = activeGames[0] || games[0];
    const heroEntry = library[hero.id];
    return (
      <>
        <div className="page-intro">
          <div>
            <div className="welcome-line">
              Seu próximo grande momento está chegando{" "}
              <span className="small-spark">✦</span>
            </div>
            <h1>
              Cada conquista conta<span>.</span>
            </h1>
            <p>Menos tempo procurando. Mais perto da sua próxima platina.</p>
          </div>
          <button className="button primary" onClick={() => go("explore")}>
            <Plus size={17} />
            Adicionar jogo
          </button>
        </div>
        <div className="stats-strip">
          {[
            [
              Trophy,
              "Platinas conquistadas",
              String(platinum).padStart(2, "0"),
              "Seu próximo grande objetivo",
              "mint",
            ],
            [
              Gamepad2,
              "Em andamento",
              String(activeGames.length).padStart(2, "0"),
              "Uma jornada de cada vez",
              "",
            ],
            [
              Target,
              "Troféus conquistados",
              String(earned).padStart(2, "0"),
              "Cada um faz a diferença",
              "",
            ],
            [
              Route,
              "Roadmaps salvos",
              String(Object.keys(roadmaps).length).padStart(2, "0"),
              "Seu caminho até a platina",
              "",
            ],
          ].map(([Icon, label, num, sub, tone]) => (
            <div className={`stat-item ${tone}`} key={label}>
              <div className="stat-top">
                <span>{label}</span>
                <Icon size={17} />
              </div>
              <strong>{num}</strong>
              <span className="stat-sub">{sub}</span>
            </div>
          ))}
        </div>
        <div className="dashboard-columns">
          <div className="dashboard-main">
            <SectionTitle action={() => go("library")} label="Minha biblioteca">
              Continue sua jornada
            </SectionTitle>
            <section className="journey-hero">
              <img
                className="journey-background"
                src={
                  hero.id === "ghost" ? "/images/ghost-hero.webp" : img(hero)
                }
                alt={`Cenário de ${hero.title}`}
              />
              <div className="journey-shade" />
              <div className="journey-content">
                <Pill tone="hero-pill">
                  <span className="status-dot" />
                  {heroEntry ? "EM ANDAMENTO" : "SUA PRÓXIMA AVENTURA"}
                </Pill>
                <h2>{hero.title}</h2>
                <p>
                  {hero.edition} <span>•</span> PS5
                </p>
                <div className="hero-facts">
                  <span>
                    <Target size={14} />
                    {hero.difficulty ?? "–"}/10 de dificuldade
                  </span>
                  <span>
                    <Clock size={14} />
                    {hero.hours ?? "–"} horas
                  </span>
                </div>
                <div className="hero-progress">
                  <div>
                    <span>
                      <Trophy size={13} />{" "}
                      {heroEntry
                        ? (heroEntry.baseline || 0) +
                          (heroEntry.completed?.length || 0)
                        : 0}{" "}
                      de {hero.total} troféus
                    </span>
                    <strong>{heroEntry ? percent(heroEntry, hero) : 0}%</strong>
                  </div>
                  <div className="progress-track">
                    <span
                      style={{
                        width: `${heroEntry ? percent(heroEntry, hero) : 0}%`,
                      }}
                    />
                  </div>
                </div>
                <button
                  className="button primary"
                  onClick={() => openGame(hero)}
                >
                  <Route size={16} />
                  Continuar roadmap
                  <ArrowRight size={16} />
                </button>
              </div>
              <span className="hero-watermark">O caminho é seu.</span>
            </section>
            <SectionTitle action={() => go("library")} label="Ver biblioteca">
              Na sua mira <span className="count-label">{myGames.length}</span>
            </SectionTitle>
            <div className="game-grid dashboard-game-grid">
              {(myGames.length ? myGames : games.slice(0, 3))
                .slice(0, 3)
                .map((g) => (
                  <GameCard key={g.id} game={g} compact />
                ))}
            </div>
            <div className="discover-banner">
              <div className="discover-symbol">
                <Compass size={26} />
              </div>
              <div>
                <h3>Qual vai ser a próxima?</h3>
                <p>Encontre uma nova história para completar.</p>
              </div>
              <button
                className="button secondary"
                onClick={() => go("explore")}
              >
                Explorar jogos
                <ArrowUpRight size={15} />
              </button>
            </div>
          </div>
          <aside className="dashboard-aside">
            <section className="agent-card">
              <div className="agent-icon">
                <Sparkles size={23} />
              </div>
              <Pill tone="mint">SEU COPILOTO DE PLATINAS</Pill>
              <h2>
                O plano perfeito.
                <br />
                Para o seu próximo 100%.
              </h2>
              <p>
                Da primeira missão ao último troféu. Um roadmap feito para o seu
                jogo, com pesquisa e direção.
              </p>
              <button
                className="button primary"
                onClick={() => setModal("agent")}
              >
                <Sparkles size={16} />
                Criar meu roadmap
                <ArrowUpRight size={16} />
              </button>
              <div className="agent-footnote">
                <ShieldCheck size={12} />
                Fontes visíveis. Jornada no seu ritmo.
              </div>
            </section>
            <section className="challenge-section">
              <SectionTitle
                action={() => {
                  openGame(games[0]);
                  setTimeout(
                    () =>
                      document
                        .getElementById("trophies")
                        ?.scrollIntoView({ behavior: "smooth" }),
                    150,
                  );
                }}
                label="Ver guia"
              >
                De olho no desafio <Flame size={16} />
              </SectionTitle>
              <p className="section-caption">
                Conquistas que merecem um plano.
              </p>
              {previewRoadmaps.ghost.trophies
                .filter((t) => t.hard)
                .slice(0, 3)
                .map((t, i) => (
                  <button
                    className="challenge-item"
                    key={t.id}
                    onClick={() => {
                      setSelected(games[0]);
                      setModal({ trophy: t, game: games[0] });
                    }}
                  >
                    <span className={`trophy-tile ${t.type}`}>
                      {t.image ? (
                        <img src={t.image} alt="" />
                      ) : (
                        <Trophy size={21} />
                      )}
                    </span>
                    <span>
                      <strong>{t.name}</strong>
                      <small>Ghost of Tsushima</small>
                      <span className="challenge-type">
                        {
                          [
                            "Todos os duelos",
                            "Todos os contos",
                            "Desafio de combate",
                          ][i]
                        }
                      </span>
                    </span>
                    <ChevronRight size={15} />
                  </button>
                ))}
            </section>
            <div className="daily-tip">
              <div>
                <BookOpen size={16} />
                <strong>Dica de caçador</strong>
              </div>
              <p>
                Antes de começar um jogo, confira os troféus perdíveis. Cinco
                minutos de leitura podem salvar uma segunda campanha.
              </p>
              <span>PLANEJAR TAMBÉM É JOGAR</span>
            </div>
          </aside>
        </div>
      </>
    );
  }
  function Collection() {
    const list = displayList();
    const titles = {
      explore: [
        "Explore seu próximo desafio",
        "Grandes histórias. Novas conquistas. Encontre o jogo que combina com a sua jornada.",
      ],
      library: [
        "Sua coleção. Sua jornada.",
        "Todos os seus jogos, do primeiro troféu à tão sonhada platina.",
      ],
      favorites: [
        "Os seus favoritos",
        "Aquelas jornadas que você quer manter por perto.",
      ],
    };
    return (
      <>
        <div className="page-intro">
          <div>
            <h1>{query ? `Resultados para “${query}”` : titles[view]?.[0]}</h1>
            <p>{titles[view]?.[1]}</p>
          </div>
          {view !== "explore" && (
            <button className="button primary" onClick={() => go("explore")}>
              <Plus size={16} />
              Adicionar jogo
            </button>
          )}
        </div>
        {view === "explore" && (
          <div className="catalog-feature">
            <Compass size={32} />
            <div>
              <h3>Uma platina para cada tipo de jogador.</h3>
              <p>
                Uma aventura rápida ou o desafio de uma vida? O próximo passo é
                seu.
              </p>
            </div>
            <Pill tone="mint">PLAYSTATION 5</Pill>
          </div>
        )}
        <div className="collection-toolbar">
          <div className="tabs">
            {view === "library" ? (
              [
                ["all", "Todos", myGames.length],
                ["playing", "Em andamento", activeGames.length],
                [
                  "backlog",
                  "Para jogar",
                  myGames.filter((g) => library[g.id].status === "backlog")
                    .length,
                ],
                ["completed", "Platinados", platinum],
              ].map(([id, label, n]) => (
                <button
                  className={tab === id ? "active" : ""}
                  key={id}
                  onClick={() => setTab(id)}
                >
                  {label}
                  <span>{n}</span>
                </button>
              ))
            ) : (
              <span className="results-count">
                {list.length} jogos{" "}
                {searching && <Loader2 className="spin" size={14} />}
              </span>
            )}
          </div>
          <div className="toolbar-actions">
            <select
              aria-label="Ordenar jogos"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="recent">Adicionados recentemente</option>
              <option value="name">Nome: A a Z</option>
              <option value="difficulty">Menor dificuldade</option>
              <option value="progress">Maior progresso</option>
            </select>
            <button
              className={`button secondary small ${filters ? "selected" : ""}`}
              onClick={() => setFilters(!filters)}
            >
              <SlidersHorizontal size={14} />
              Filtros
            </button>
          </div>
        </div>
        {filters && (
          <div className="filter-panel">
            <label>
              Gênero
              <select
                aria-label="Filtrar por gênero"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
              >
                {[
                  "Todos",
                  "Ação e aventura",
                  "RPG",
                  "RPG de ação",
                  "Plataforma",
                  "Roguelike",
                  "Aventura",
                ].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <label>
              Dificuldade
              <select
                aria-label="Filtrar por dificuldade"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
              >
                <option value="Todas">Todas</option>
                <option value="easy">Tranquila · até 3/10</option>
                <option value="medium">Moderada · 4–5/10</option>
                <option value="hard">Desafiadora · 6–10/10</option>
              </select>
            </label>
            <button
              className="text-button"
              onClick={() => {
                setGenre("Todos");
                setDifficulty("Todas");
              }}
            >
              Limpar filtros
            </button>
          </div>
        )}
        {searchError && <div className="notice">{searchError}</div>}
        <div className="game-grid collection-grid">
          {list.map((g) => (
            <GameCard key={g.id} game={g} />
          ))}
        </div>
        {!list.length && (
          <Empty
            icon={Search}
            title="Nenhum jogo por aqui"
            text={
              query
                ? "Tente outro nome ou limpe os filtros. O catálogo inicial tem 12 jogos; a busca ampliada requer a integração RAWG."
                : "Explore o catálogo e adicione sua próxima aventura."
            }
            action={() => {
              setQuery("");
              setGenre("Todos");
              setDifficulty("Todas");
              go("explore");
            }}
            label="Explorar catálogo"
          />
        )}
        {view === "explore" && (
          <p className="catalog-note">
            <ShieldCheck size={14} />
            {status.catalog
              ? "Busca conectada ao catálogo RAWG. A cobertura depende do provedor."
              : "Catálogo inicial com 12 jogos. A busca ampliada está preparada para conexão com a RAWG."}{" "}
            Estimativas de tempo e dificuldade variam por jogador.
          </p>
        )}
      </>
    );
  }
  function RoadmapList() {
    const list = allGames.filter((g) => roadmaps[g.id]);
    return (
      <>
        <div className="page-intro">
          <div>
            <h1>Um plano. Cada conquista.</h1>
            <p>Seus roadmaps, sempre prontos para o próximo passo.</p>
          </div>
          <button className="button primary" onClick={() => setModal("agent")}>
            <Sparkles size={16} />
            Criar roadmap
          </button>
        </div>
        {list.length ? (
          <div className="roadmap-list">
            {list.map((g) => (
              <button
                className="roadmap-list-item"
                key={g.id}
                onClick={() => openGame(g)}
              >
                <img src={img(g)} alt="" />
                <div>
                  <h3>{g.title}</h3>
                  <p>
                    {roadmaps[g.id].phases?.length} etapas ·{" "}
                    {roadmaps[g.id].trophies?.length} conquistas detalhadas
                  </p>
                  <Pill tone="mint">Roadmap salvo</Pill>
                </div>
                <ArrowUpRight />
              </button>
            ))}
          </div>
        ) : (
          <Empty
            icon={Route}
            title="Toda platina começa com um plano."
            text="Escolha um jogo e crie seu roadmap. Você também pode explorar o guia de exemplo de Ghost of Tsushima."
            action={() => setModal("agent")}
            label="Criar meu primeiro roadmap"
          />
        )}
        <div className="editorial-guide">
          <div>
            <Pill>GUIA DE EXEMPLO</Pill>
            <h2>O caminho do Fantasma</h2>
            <p>
              Conheça o formato: etapas claras, estratégias e desafios em
              destaque.
            </p>
          </div>
          <button
            className="button secondary"
            onClick={() => openGame(games[0])}
          >
            Explorar guia
            <ArrowRight size={16} />
          </button>
        </div>
      </>
    );
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Pular para o conteúdo
      </a>
      {mobileNav && (
        <button
          className="sidebar-backdrop"
          tabIndex={-1}
          aria-label="Fechar menu"
          onClick={() => setMobileNav(false)}
        />
      )}
      <aside
        ref={sidebarRef}
        inert={isMobile && !mobileNav ? true : undefined}
        role={isMobile && mobileNav ? "dialog" : undefined}
        aria-modal={isMobile && mobileNav ? true : undefined}
        aria-label="Navegação principal"
        className={`sidebar ${mobileNav ? "mobile-open" : ""}`}
      >
        <button
          className="brand"
          onClick={() => go("dashboard")}
          aria-label="Platina, início"
        >
          <span className="brand-mark">
            <Trophy size={24} strokeWidth={1.8} />
          </span>
          <span>
            platina<span className="brand-period">.</span>
          </span>
        </button>
        <div className="sidebar-caption">SUA JORNADA</div>
        <nav>
          {navItems.map(([id, label, Icon]) => (
            <button
              key={id}
              className={`nav-link ${view === id ? "active" : ""}`}
              onClick={() => go(id)}
            >
              <Icon size={19} />
              <span>{label}</span>
              {id === "library" && (
                <span className="nav-count">{myGames.length}</span>
              )}
              {id === "roadmaps" && <span className="new-indicator">IA</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="psn-mini-card">
            <span className="psn-mini-icon">
              <Gamepad2 size={21} />
            </span>
            <h3>
              {profile ? "PlayStation conectada" : "Sua PSN. Sua história."}
            </h3>
            <p>
              {profile
                ? `Jogando como ${profile.onlineId}`
                : "Traga suas conquistas para perto."}
            </p>
            <button onClick={() => setModal("psn")}>
              {profile ? "Gerenciar conexão" : "Conectar PlayStation"}
              <ArrowUpRight size={14} />
            </button>
          </div>
          <button
            className="nav-link settings-link"
            onClick={() => setModal("settings")}
          >
            <Settings size={18} />
            <span>Configurações</span>
          </button>
          <div className="sidebar-footer">
            <span className="online-dot" />
            Feito para quem vai além.
          </div>
        </div>
      </aside>
      <div
        className="workspace"
        inert={isMobile && mobileNav ? true : undefined}
      >
        <header className="topbar">
          <div className="topbar-context">
            <IconButton
              label="Abrir menu"
              ref={mobileMenuRef}
              aria-expanded={mobileNav}
              className="icon-button mobile-menu"
              onClick={() => setMobileNav(true)}
            >
              <Menu size={21} />
            </IconButton>
            <span>Meu espaço</span>
            <ChevronRight size={13} />
            <strong>
              {view === "game"
                ? "Detalhes do jogo"
                : navItems.find((n) => n[0] === view)?.[1]}
            </strong>
          </div>
          <div className="topbar-tools">
            <div className="search-box">
              <Search size={16} />
              <input
                ref={searchRef}
                aria-label="Buscar jogos de PS5"
                placeholder="Buscar um jogo..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (view !== "explore") setView("explore");
                }}
              />
              {query ? (
                <button aria-label="Limpar busca" onClick={() => setQuery("")}>
                  <X size={13} />
                </button>
              ) : (
                <kbd>⌘ K</kbd>
              )}
            </div>
            <div className="notification-container">
              <IconButton
                label="Notificações"
                onClick={() => setNotifications(!notifications)}
              >
                <Bell size={19} />
                <span className="notification-dot" />
              </IconButton>
              {notifications && (
                <div className="notifications-popover">
                  <h3>Seu espaço de conquistas</h3>
                  <p>
                    {profile
                      ? "Sua biblioteca reflete a última importação da PSN."
                      : "Conecte sua PlayStation para importar sua biblioteca e acompanhar suas conquistas."}
                  </p>
                  <button
                    className="text-button"
                    onClick={() => {
                      setNotifications(false);
                      setModal("psn");
                    }}
                  >
                    Gerenciar conexão
                    <ArrowRight size={14} />
                  </button>
                </div>
              )}
            </div>
            <span className="topbar-divider" />
            <button className="profile-button" onClick={() => setModal("psn")}>
              <span className="avatar">
                {profile?.avatar ? (
                  <img src={profile.avatar} alt="" />
                ) : (
                  <Gamepad2 size={19} />
                )}
              </span>
              <span>
                <strong>{profile?.onlineId || "Seu espaço"}</strong>
                <small>
                  {profile
                    ? "PlayStation conectada"
                    : "Vamos à próxima platina"}
                </small>
              </span>
              <ChevronDown size={13} />
            </button>
          </div>
        </header>
        <main id="main-content" className="main-content">
          {profile && (
            <section className="psn-sync-strip" aria-label="Sincronização de conquistas">
              <div>
                <strong>{connectionBusy ? 'Atualizando suas conquistas…' : 'Conquistas conectadas à PSN'}</strong>
                <small>{profile.importedAt ? `Última atualização: ${new Date(profile.importedAt).toLocaleString('pt-BR')}. ` : ''}Atualiza ao abrir, ao voltar à aba e a cada 5 minutos.</small>
              </div>
              <button className="button secondary" disabled={connectionBusy || !status.psn} onClick={() => connect(profile.onlineId).catch(() => {})}>
                {connectionBusy ? <Loader2 size={16} className="spin" /> : <RefreshCw size={16} />}
                Atualizar conquistas
              </button>
            </section>
          )}
          {profile && syncError && <p className="psn-sync-error" role="alert">{syncError}</p>}
          {demo && (
            <div className="demo-bar">
              <span>
                <span className="status-dot" />
                Explore uma jornada de exemplo
              </span>
              <button onClick={() => setModal("psn")}>
                Conectar minha PSN
                <ArrowUpRight size={12} />
              </button>
            </div>
          )}
          {view === "dashboard" ? (
            <Dashboard />
          ) : ["explore", "library", "favorites"].includes(view) ? (
            <Collection />
          ) : view === "roadmaps" ? (
            <RoadmapList />
          ) : view === "game" ? (
            <GameDetail
              key={`${selected?.id}-${journeyRevision}`}
              selected={selected}
              roadmaps={roadmaps}
              library={library}
              spoilers={spoilers}
              setSpoilers={setSpoilers}
              toggleTrophy={toggleTrophy}
              setModal={setModal}
              addGame={addGame}
              favorite={favorite}
              setLibrary={setLibrary}
              setRoadmaps={setRoadmaps}
              setToast={setToast}
              go={go}
              demo={demo}
              chatThreads={chatThreads}
              setChatThreads={setChatThreads}
              chatFocus={chatFocus}
            />
          ) : null}
          <footer className="main-footer">
            <span>
              <Trophy size={13} />
              Cada conquista tem uma história.
            </span>
            <span>
              Catálogo ampliado:
              <a href="https://rawg.io" target="_blank" rel="noopener noreferrer">RAWG</a>
            </span>
            <span>
              Platina © {new Date().getFullYear()}
              <span>·</span>Projeto independente, sem vínculo com a Sony.
            </span>
          </footer>
        </main>
      </div>
      {toast && (
        <div role="status" className="toast">
          <CheckCheck size={18} />
          {toast}
          <button aria-label="Fechar aviso" onClick={() => setToast("")}>
            <X size={15} />
          </button>
        </div>
      )}
      {modal && (
        <Dialog
          onClose={() => setModal(null)}
          title={
            modal === "psn"
              ? "Sua PlayStation, conectada."
              : modal === "settings"
                ? "Do seu jeito."
                : modal.link
                  ? "Unir catálogo e conquistas"
                : modal.trophy
                  ? "Cada detalhe faz a diferença."
                  : modal.remove
                    ? "Remover da sua jornada?"
                    : "Seu próximo 100% começa aqui."
          }
        >
          {modal === "psn" ? (
            <ConnectForm
              connected={profile}
              ready={status.psn}
              busy={connectionBusy}
              connect={connect}
              disconnect={() => {
                syncSession.current.cancel();
                setSyncError('');
                setProfile(null);
                setModal(null);
                setToast("Perfil desconectado. Biblioteca preservada.");
              }}
            />
          ) : modal === "settings" ? (
            <div className="settings-content">
              <p>
                Personalize a sua jornada. Suas preferências ficam salvas neste
                navegador.
              </p>
              <label className="setting-row">
                <span>
                  <strong>Revelar spoilers</strong>
                  <small>
                    Exibir nomes e descrições de troféus de história.
                  </small>
                </span>
                <input
                  type="checkbox"
                  checked={spoilers}
                  onChange={(e) => setSpoilers(e.target.checked)}
                />
              </label>
              <div className="integration-row">
                <span>PlayStation Network</span>
                <Pill tone={status.psn ? "mint" : ""}>
                  {status.psn ? "Servidor pronto" : "Configuração pendente"}
                </Pill>
              </div>
              <div className="integration-row">
                <span>Pesquisa de roadmap com IA</span>
                <Pill tone={status.ai ? "mint" : ""}>
                  {status.ai ? "Chave configurada" : "Configuração pendente"}
                </Pill>
              </div>
              <div className="integration-row">
                <span>Catálogo ampliado RAWG</span>
                <Pill tone={status.catalog ? "mint" : ""}>
                  {status.catalog ? "Disponível" : "12 jogos locais"}
                </Pill>
              </div>
              <JourneyBackup getCurrent={currentJourney} onRestored={applyJourney} notify={setToast}/>
              {demo && (
                <button
                  className="text-button danger"
                  onClick={() => setModal("clear-demo")}
                >
                  Apagar exemplos e começar do zero
                </button>
              )}
            </div>
          ) : modal === "clear-demo" ? (
            <>
              <p>
                Os três jogos e o progresso de exemplo serão removidos. Seus
                roadmaps salvos serão preservados.
              </p>
              <button className="button primary" onClick={clearDemo}>
                Começar minha jornada
              </button>
            </>
          ) : modal.link ? (
            <LinkPsnGame source={modal.link} library={library} onLink={(source, targetId) => {
              const before = currentJourney(), next = linkRawgToPsn(before, source, targetId);
              persistJourney(localStorage, next, before);
              applyJourney(next); setModal(null); openGame(next.library[targetId].game);
              setToast('Jogo vinculado à PSN. Progresso, favoritos e anotações preservados.');
            }}/>
          ) : modal.trophy ? (
            <TrophyDetail
              trophy={modal.trophy}
              game={modal.game}
              spoilers={spoilers}
              setSpoilers={setSpoilers}
              completed={library[modal.game.id]?.completed?.includes(
                modal.trophy.id,
              )}
              toggle={() => toggleTrophy(modal.game, modal.trophy.id)}
              onChat={() => {
                const game=modal.game, trophy=modal.trophy;
                setModal(null);openGame(game);setChatFocus({gameId:game.id,trophyId:trophy.id,nonce:Date.now()});
              }}
            />
          ) : modal.remove ? (
            <>
              <p>
                O jogo e seu progresso manual serão removidos da biblioteca. O
                roadmap salvo será preservado.
              </p>
              <button
                className="button danger-button"
                onClick={() => {
                  setLibrary((prev) => {
                    const copy = { ...prev };
                    delete copy[modal.remove.id];
                    return copy;
                  });
                  setModal(null);
                  setToast("Jogo removido da biblioteca.");
                }}
              >
                Remover jogo
              </button>
            </>
          ) : (
            <AgentForm
              initial={modal.agent}
              allGames={allGames}
              ready={status.ai}
              saved={roadmaps}
              onGenerated={(g, roadmap) => {
                const enriched = {
                  ...g,
                  total: roadmap.trophies.length,
                  difficulty: roadmap.difficulty,
                  hours: roadmap.hours,
                };
                setRoadmaps((prev) => ({ ...prev, [g.id]: roadmap }));
                setCatalog((prev) =>
                  prev.map((x) => (x.id === g.id ? enriched : x)),
                );
                setLibrary((prev) => ({
                  ...prev,
                  [g.id]: {
                    ...(prev[g.id] || {
                      status: "playing",
                      baseline: 0,
                      completed: [],
                      favorite: false,
                    }),
                    game: enriched,
                  },
                }));
                setModal(null);
                openGame(enriched);
                setToast("Seu roadmap está pronto e salvo.");
              }}
              onPreview={() => {
                setModal(null);
                openGame(games[0]);
              }}
            />
          )}
        </Dialog>
      )}
    </div>
  );
}

function SectionTitle({ children, action, label = "Ver todos", icon = true }) {
  return (
    <div className="section-heading">
      <h2>{children}</h2>
      {action && (
        <button className="text-button" onClick={action}>
          {label}
          {icon && <ArrowRight size={15} />}
        </button>
      )}
    </div>
  );
}

function GameDetail({
  selected,
  roadmaps,
  library,
  spoilers,
  setSpoilers,
  toggleTrophy,
  setModal,
  addGame,
  favorite,
  setLibrary,
  setRoadmaps,
  setToast,
  go,
  demo,
  chatThreads,
  setChatThreads,
  chatFocus,
}) {
  const g = selected;
  if (!g) return null;
  const roadmap =
    roadmaps[g.id] ||
    previewRoadmaps[g.id] ||
    (g.trophies
      ? {
          summary:
            "Sua lista oficial de troféus, importada da PlayStation Network. Pesquise um roadmap para acrescentar etapas e estratégias detalhadas.",
          warning:
            "Lista oficial da PSN. Para orientações por conquista, use Pesquisar novo roadmap.",
          phases: [],
          trophies: g.trophies,
          sources: [
            {
              title: "PlayStation Network · sua biblioteca conectada",
              url: "https://www.playstation.com/",
            },
          ],
          officialList: true,
        }
      : null);
  const entry = library[g.id];
  const [phase, setPhase] = useState(0);
  const [trophyFilter, setTrophyFilter] = useState("all");
  const [notes, setNotes] = useSaved(`platina-notes-${g.id}`, "");
  const trophyList = (roadmap?.trophies || []).filter(
    (t) =>
      trophyFilter === "all" ||
      (trophyFilter === "hard"
        ? t.hard
        : trophyFilter === "remaining"
          ? !entry?.completed?.includes(t.id)
          : entry?.completed?.includes(t.id)),
  );
  return (
    <>
      <button className="back-link" onClick={() => go("library")}>
        Minha biblioteca
        <ChevronRight size={13} />
        {g.title}
      </button>
      <section className="game-detail-hero">
        <img src={img(g)} alt={`Arte de ${g.title}`} />
        <div className="detail-shade" />
        <div>
          <Pill>{g.platform === "PS4" ? "PS4 · compatível com PS5" : "PS5"}</Pill>
          <h1>{g.title}</h1>
          <p>
            {g.edition} · {g.genre} · {g.year}
          </p>
          <div className="detail-actions">
            {!entry ? (
              <button className="button primary" onClick={() => addGame(g)}>
                <Plus size={17} />
                Adicionar à minha lista
              </button>
            ) : (
              <Pill tone="mint">
                <Check size={14} />
                Na minha biblioteca
              </Pill>
            )}
            <button className="button secondary" onClick={() => favorite(g)}>
              <Heart
                size={16}
                fill={entry?.favorite ? "currentColor" : "none"}
              />
              {entry?.favorite ? "Favorito" : "Favoritar"}
            </button>
            <button
              className="button primary"
              onClick={() => setModal({ agent: g })}
            >
              <Sparkles size={16} />
              {roadmap ? "Pesquisar novo roadmap" : "Gerar roadmap com IA"}
            </button>
            {g.rawgId && <button className="button secondary" onClick={() => setModal({ link: g })}><Link2 size={16}/> Vincular à minha PSN</button>}
          </div>
        </div>
      </section>
      <div className="detail-stats">
        {[
          [
            Target,
            "Dificuldade",
            g.difficulty ? `${g.difficulty}/10` : "A pesquisar",
          ],
          [Clock, "Tempo estimado", g.hours ? `${g.hours} h` : "A pesquisar"],
          [Trophy, "Troféus do jogo base", g.total || "A importar"],
          [Flag, "Campanhas mínimas", roadmap?.playthroughs || "A pesquisar"],
        ].map(([Icon, label, val]) => (
          <div key={label}>
            <Icon size={20} />
            <span>
              <small>{label}</small>
              <strong>{val}</strong>
            </span>
          </div>
        ))}
      </div>
      <div className="detail-columns">
        <main>
          <SectionTitle>Seu caminho até a platina</SectionTitle>
          {roadmap ? (
            <>
              <p className="roadmap-summary">{roadmap.summary}</p>
              {roadmap.source === "session-research" && (
                <div className="notice">
                  <BookOpen size={18} />
                  <span>
                    <b>Guia pesquisado nesta sessão.</b> Disponível para leitura
                    e acompanhamento sem chamar a API de geração paga. Novos
                    guias podem ser preparados com ajuda nesta conversa.
                  </span>
                </div>
              )}
              {roadmap.preview && (
                <div className="notice">
                  <BookOpen size={18} />
                  <span>
                    <b>Guia editorial de exemplo.</b> Contém 8 conquistas
                    selecionadas, de um total de 52. Gere o roadmap completo com
                    o agente ou importe a lista da PSN.
                  </span>
                </div>
              )}
              <div className="notice subtle">
                <ShieldCheck size={18} />
                <span>
                  {roadmap.warning ||
                    "Confira as fontes e a versão do jogo antes de iniciar. O guia gerado por IA pode precisar de revisão."}
                </span>
              </div>
              <div className="phase-list">
                {roadmap.phases?.map((p, i) => (
                  <section
                    className={`phase ${phase === i ? "expanded" : ""}`}
                    key={i}
                  >
                    <button
                      className="phase-heading"
                      onClick={() => setPhase(phase === i ? -1 : i)}
                    >
                      <span className="phase-number">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span>
                        <small>
                          ETAPA {i + 1}
                          <span> · </span>
                          {p.time}
                        </small>
                        <strong>{p.title}</strong>
                      </span>
                      <ChevronDown size={18} />
                    </button>
                    {phase === i && (
                      <div className="phase-content">
                        <p>{p.description}</p>
                        <ul>
                          {p.tasks?.map((t, j) => (
                            <li key={j}>
                              <Check size={14} />
                              {t}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </section>
                ))}
              </div>
              <div id="trophies" className="trophy-section">
                <SectionTitle>
                  Conquista por conquista{" "}
                  <span className="count-label">
                    {roadmap.trophies?.length}
                  </span>
                </SectionTitle>
                <div className="trophy-toolbar">
                  <div className="tabs">
                    {[
                      ["all", "Todas"],
                      ["hard", "Desafios"],
                      ["remaining", "Pendentes"],
                      ["earned", "Conquistadas"],
                    ].map(([id, name]) => (
                      <button
                        key={id}
                        className={trophyFilter === id ? "active" : ""}
                        onClick={() => setTrophyFilter(id)}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                  <button
                    className="text-button"
                    onClick={() => setSpoilers(!spoilers)}
                  >
                    {spoilers ? <Eye size={15} /> : <EyeOff size={15} />}
                    Spoilers {spoilers ? "visíveis" : "ocultos"}
                  </button>
                </div>
                {trophyList.map((t) => (
                  <article
                    className={`trophy-row ${entry?.completed?.includes(t.id) ? "earned" : ""}`}
                    key={t.id}
                  >
                    <button
                      className={`trophy-check ${entry?.completed?.includes(t.id) ? "checked" : ""}`}
                      aria-label={`${entry?.completed?.includes(t.id) ? "Desmarcar" : "Marcar"} ${t.spoiler && !spoilers ? "Troféu oculto" : t.name}`}
                      onClick={() => toggleTrophy(g, t.id)}
                      disabled={!!g.npCommunicationId}
                    >
                      {entry?.completed?.includes(t.id) && <Check size={14} />}
                    </button>
                    <span className={`trophy-tile ${t.type}`}>
                      {t.image ? (
                        <img src={t.image} alt="" />
                      ) : (
                        <Trophy size={22} />
                      )}
                    </span>
                    <button
                      className="trophy-text"
                      onClick={() => setModal({ trophy: t, game: g })}
                    >
                      <strong>
                        {t.spoiler && !spoilers ? "Troféu oculto" : t.name}
                        {t.hard && <Flame size={13} />}
                      </strong>
                      <p>
                        {t.spoiler && !spoilers
                          ? "Detalhes protegidos para preservar a história."
                          : t.description}
                      </p>
                      <span>
                        {t.type === "gold"
                          ? "Ouro"
                          : t.type === "silver"
                            ? "Prata"
                            : t.type === "platinum"
                              ? "Platina"
                              : "Bronze"}{" "}
                        · {t.category}
                      </span>
                    </button>
                    <IconButton
                      label={`Abrir estratégia de ${t.spoiler && !spoilers ? "Troféu oculto" : t.name}`}
                      onClick={() => setModal({ trophy: t, game: g })}
                    >
                      <ChevronRight size={17} />
                    </IconButton>
                  </article>
                ))}
                {!trophyList.length && (
                  <p className="empty-inline">Nenhum troféu nesse filtro.</p>
                )}
              </div>
              <section className="sources">
                <h3>
                  <Link2 size={16} />
                  Fontes para conferir e aprofundar
                </h3>
                {roadmap.sources?.map((s, i) => (
                  <a
                    href={safeURL(s.url)}
                    target="_blank"
                    rel="noreferrer"
                    key={i}
                  >
                    {s.title}
                    <ExternalLink size={13} />
                  </a>
                ))}
                {roadmap.generatedAt && (
                  <small>
                    Pesquisado em{" "}
                    {new Date(roadmap.generatedAt).toLocaleDateString("pt-BR")}{" "}
                    · Revise os requisitos no jogo.
                  </small>
                )}
              </section>
              <RoadmapChat key={`${g.id}-${spoilers}`} game={g} roadmap={roadmap} spoilers={spoilers} threads={chatThreads} setThreads={setChatThreads} focusRequest={chatFocus}/>
            </>
          ) : (
            <Empty
              icon={Sparkles}
              title="Seu próximo passo começa aqui."
              text="O agente pesquisa a lista de troféus, organiza as etapas e traz estratégias com fontes. Configure a integração para gerar o seu guia."
              action={() => setModal({ agent: g })}
              label="Gerar roadmap com IA"
            />
          )}
        </main>
        <aside>
          <section className="detail-progress-panel">
            <Trophy size={25} />
            <h3>Sua jornada</h3>
            <strong className="big-progress">
              {percent(entry, g)}
              <small>%</small>
            </strong>
            <div className="progress-track">
              <span style={{ width: `${percent(entry, g)}%` }} />
            </div>
            <p>
              {(entry?.baseline || 0) + (entry?.completed?.length || 0)} de{" "}
              {g.total || "–"} troféus
            </p>
            {demo && <small>Progresso ilustrativo da demonstração</small>}
            {entry && (
              <label className="status-select-label">
                Na sua lista
                <select
                  value={entry.status}
                  onChange={(e) =>
                    setLibrary((prev) => ({
                      ...prev,
                      [g.id]: { ...prev[g.id], status: e.target.value },
                    }))
                  }
                >
                  <option value="playing">Em andamento</option>
                  <option value="backlog">Para jogar depois</option>
                  {percent(entry, g) === 100 && (
                    <option value="completed">Platinado</option>
                  )}
                </select>
              </label>
            )}
            <button
              className="text-button"
              onClick={() => {
                if (roadmap) {
                  setRoadmaps((prev) => ({ ...prev, [g.id]: roadmap }));
                  setToast("Roadmap salvo em Meus roadmaps.");
                } else setModal({ agent: g });
              }}
            >
              <Download size={14} />
              {roadmaps[g.id] ? "Roadmap salvo" : "Salvar roadmap"}
            </button>
            {entry && (
              <button
                className="text-button danger"
                onClick={() => setModal({ remove: g })}
              >
                <Trash2 size={13} />
                Remover da biblioteca
              </button>
            )}
          </section>
          <section className="notes-panel">
            <h3>Suas anotações</h3>
            <textarea
              placeholder="Um local para lembrar, uma estratégia para testar..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <small>Salvas automaticamente neste navegador.</small>
          </section>
          <div className="daily-tip">
            <div>
              <ShieldCheck size={16} />
              <strong>Sem pressa. Sem spoilers.</strong>
            </div>
            <p>
              Seu ritmo faz parte da jornada. A platina é uma conquista, mas a
              experiência vem primeiro.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}

function Empty({ icon: Icon, title, text, action, label }) {
  return (
    <div className="empty-state">
      <Icon size={35} />
      <h2>{title}</h2>
      <p>{text}</p>
      <button className="button primary" onClick={action}>
        {label}
        <ArrowRight size={15} />
      </button>
    </div>
  );
}
function Dialog({ title, children, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const el = ref.current;
    const focusables = () =>
      [...el.querySelectorAll("button,input,select,textarea,a[href]")].filter(
        (e) => !e.disabled,
      );
    focusables()[0]?.focus();
    const handle = (e) => {
      if (e.key === "Tab") {
        const list = focusables();
        if (e.shiftKey && document.activeElement === list[0]) {
          e.preventDefault();
          list.at(-1)?.focus();
        } else if (!e.shiftKey && document.activeElement === list.at(-1)) {
          e.preventDefault();
          list[0]?.focus();
        }
      }
    };
    el.addEventListener("keydown", handle);
    return () => {
      document.body.style.overflow = overflow;
      el.removeEventListener("keydown", handle);
      previous?.focus();
    };
  }, []);
  return (
    <div
      className="dialog-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        className="dialog"
        ref={ref}
      >
        <div className="dialog-heading">
          <h2 id="dialog-title">{title}</h2>
          <IconButton label="Fechar" onClick={onClose}>
            <X size={21} />
          </IconButton>
        </div>
        {children}
      </section>
    </div>
  );
}
function ConnectForm({ connected, ready, busy, connect, disconnect }) {
  const [username, setUsername] = useState(connected?.onlineId || ""),
    [error, setError] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setError("");
        try {
          await connect(username);
        } catch (e) {
          setError(e.message);
        }
      }}
    >
      <div className="connect-symbol">
        <Gamepad2 size={37} />
      </div>
      <p>
        Importe sua biblioteca de PS5 e veja suas conquistas em um só lugar.
      </p>
      {!ready && (
        <div className="notice">
          <ShieldCheck size={19} />
          <span>
            <b>A conexão precisa ser configurada no servidor.</b> O
            administrador deve definir PSN_NPSSO no arquivo .env. Sua senha
            PlayStation nunca é solicitada aqui.
          </span>
        </div>
      )}
      <label className="field-label">
        Sua ID online da PlayStation
        <input
          required
          minLength={3}
          maxLength={16}
          pattern="[A-Za-z][A-Za-z0-9_-]{2,15}"
          autoComplete="username"
          placeholder="Ex.: SeuNomeNaPSN"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
      </label>
      <p className="field-help">
        O perfil deve permitir a visualização dos jogos e troféus. Integração
        independente via API não oficial.
      </p>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button className="button primary full-width" disabled={busy || !ready}>
        {busy ? <Loader2 className="spin" size={17} /> : <Link2 size={17} />}{" "}
        {busy
          ? "Importando sua jornada..."
          : connected
            ? "Sincronizar novamente"
            : "Conectar e importar jogos"}
      </button>
      {connected && (
        <button
          className="text-button danger"
          type="button"
          onClick={disconnect}
        >
          <LogOut size={14} />
          Desconectar perfil
        </button>
      )}
      <div className="privacy-note">
        <ShieldCheck size={14} />
        Tokens ficam no servidor. Nenhuma senha é salva no navegador.
      </div>
    </form>
  );
}
function AgentForm({
  initial,
  allGames,
  ready,
  saved,
  onGenerated,
  onPreview,
}) {
  const [gameId, setGameId] = useState(initial?.id || allGames[0]?.id || ""),
    [style, setStyle] = useState("balanced"),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [stage, setStage] = useState(0);
  useEffect(() => {
    if (!busy) return;
    const t = setInterval(() => setStage((s) => Math.min(s + 1, 2)), 18000);
    return () => clearInterval(t);
  }, [busy]);
  const game = allGames.find((g) => g.id === gameId);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setError("");
        setBusy(true);
        setStage(0);
        try {
          const data = await api("/api/roadmap", { game, style });
          onGenerated(game, data.roadmap);
        } catch (e) {
          setError(e.message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="agent-form-icon">
        <Sparkles size={30} />
      </div>
      <p>
        Uma pesquisa para o seu jogo. Etapas organizadas, troféus explicados e
        fontes para consultar.
      </p>
      <label className="field-label">
        Qual é a próxima conquista?
        <select
          disabled={busy}
          value={gameId}
          onChange={(e) => setGameId(e.target.value)}
        >
          {allGames.map((g) => (
            <option key={g.id} value={g.id}>
              {g.title} · PS5
            </option>
          ))}
        </select>
      </label>
      <label className="field-label">
        Como você quer jogar?
        <select
          disabled={busy}
          value={style}
          onChange={(e) => setStyle(e.target.value)}
        >
          <option value="balanced">
            No meu ritmo · equilíbrio entre história e eficiência
          </option>
          <option value="efficient">
            Direto à platina · priorizar a rota mais eficiente
          </option>
          <option value="spoilerfree">
            História em primeiro lugar · evitar spoilers
          </option>
        </select>
      </label>
      <div className="agent-checklist">
        <span>
          <Check size={14} />
          Lista de troféus do jogo base
        </span>
        <span>
          <Check size={14} />
          Perdíveis e pontos de atenção
        </span>
        <span>
          <Check size={14} />
          Estratégias por conquista
        </span>
        <span>
          <Check size={14} />
          Fontes e imagens quando disponíveis
        </span>
      </div>
      {!ready && (
        <div className="notice">
          <span>
            Para pesquisar e gerar roadmaps, configure <b>OPENAI_API_KEY</b> no
            servidor. Enquanto isso, explore o guia de exemplo.
          </span>
        </div>
      )}
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      <button
        className="button primary full-width"
        disabled={busy || !ready || !game}
      >
        {busy ? <Loader2 className="spin" size={17} /> : <Sparkles size={17} />}{" "}
        {busy
          ? [
              "Pesquisando fontes e lista de troféus...",
              "Organizando etapas e estratégias...",
              "Conferindo requisitos e fontes...",
            ][stage]
          : "Pesquisar e gerar meu roadmap"}
      </button>
      {!ready && (
        <button
          type="button"
          className="button secondary full-width"
          onClick={onPreview}
        >
          Conhecer o guia de exemplo
          <ArrowRight size={15} />
        </button>
      )}
      <p className="field-help">
        A pesquisa usa a API da OpenAI e pode levar alguns minutos. Confira o
        guia no jogo: informações de IA podem conter erros.
      </p>
    </form>
  );
}
function TrophyDetail({
  trophy: t,
  game,
  spoilers,
  setSpoilers,
  completed,
  toggle,
  onChat,
}) {
  const hidden = t.spoiler && !spoilers;
  const videos = t.videos ?? previewRoadmaps[game.id]?.trophies.find(item => item.id === t.id)?.videos ?? [];
  return (
    <>
      <div className="trophy-detail-header">
        <span className={`trophy-tile large ${t.type}`}>
          {t.image ? <img src={t.image} alt="" /> : <Trophy size={32} />}
        </span>
        <div>
          <Pill>
            {t.type === "gold"
              ? "OURO"
              : t.type === "silver"
                ? "PRATA"
                : t.type === "platinum"
                  ? "PLATINA"
                  : "BRONZE"}
          </Pill>
          <h3>{hidden ? "Troféu oculto" : t.name}</h3>
          <p>{game.title}</p>
        </div>
      </div>
      {hidden ? (
        <div className="spoiler-panel">
          <EyeOff size={28} />
          <h3>Uma surpresa no seu caminho.</h3>
          <p>Esta conquista pode revelar acontecimentos da história.</p>
          <button
            className="button secondary"
            onClick={() => setSpoilers(true)}
          >
            <Eye size={16} />
            Revelar detalhes
          </button>
        </div>
      ) : (
        <>
          <p>{t.description}</p>
          {t.hard && (
            <figure
              className={`trophy-figure ${t.image && !t.screenshot ? "icon-figure" : ""}`}
            >
              <img
                src={t.screenshot || t.image || img(game)}
                alt={t.image ? `Ícone de ${t.name}` : `Arte de ${game.title}`}
              />
              <figcaption>
                {t.screenshot
                  ? "Cena promocional de treinamento · ilustração da mecânica de combate"
                  : t.image
                    ? "Ícone oficial da conquista · fonte indicada no roadmap"
                    : "Arte promocional do jogo · não representa a localização do troféu"}
              </figcaption>
            </figure>
          )}
          <h4 className="steps-title">O caminho para conquistar</h4>
          {onChat && <button className="button secondary" onClick={onChat}><Link2 size={15}/> Conversar sobre esta conquista</button>}
          <ol className="trophy-steps">
            {t.steps?.map((s, i) => (
              <li key={i}>
                <span>{i + 1}</span>
                <p>{s}</p>
              </li>
            ))}
          </ol>
          {t.tip && (
            <div className="notice">
              <Sparkles size={18} />
              <span>
                <b>Dica para a sua tentativa</b>
                <br />
                {t.tip}
              </span>
            </div>
          )}
          {videos.length > 0 && (
            <section className="trophy-videos" aria-label="Vídeos de apoio">
              <h4><PlayCircle size={17} /> Vídeos de apoio</h4>
              <p className="video-intro">Uma demonstração para acompanhar o passo a passo.</p>
              {videos.map((v) => (
                <article className="trophy-video" key={v.url}>
                  <a href={safeURL(v.url)} target="_blank" rel="noopener noreferrer" aria-label={`Assistir no YouTube: ${v.title}`}>
                    <span className="video-play"><PlayCircle size={22} /></span>
                    <span><strong>{v.title}</strong><small>{[v.channel, v.edition].filter(Boolean).join(' · ')}</small><span className="video-destination">Assistir no YouTube ↗</span></span>
                    <ExternalLink size={15} aria-hidden="true" />
                  </a>
                  {v.note && <p>{v.note}</p>}
                </article>
              ))}
            </section>
          )}
          {t.references?.length > 0 && (
            <section className="sources">
              <h3>
                <Link2 size={16} />
                Aprofundar esta conquista
              </h3>
              {t.references.map((s, i) => (
                <a
                  key={i}
                  href={safeURL(s.url)}
                  target="_blank"
                  rel="noreferrer"
                >
                  {s.title}
                  <ExternalLink size={13} />
                </a>
              ))}
            </section>
          )}
          <button
            className={`button ${completed ? "secondary" : "primary"} full-width`}
            disabled={!!game.npCommunicationId}
            onClick={toggle}
          >
            <Check size={16} />
            {game.npCommunicationId
              ? "Progresso sincronizado pela PSN"
              : completed
                ? "Conquistado · desmarcar"
                : "Marcar como conquistado"}
          </button>
        </>
      )}
    </>
  );
}
function safeURL(url) {
  try {
    const u = new URL(url);
    return ["http:", "https:"].includes(u.protocol) ? u.href : "#";
  } catch {
    return "#";
  }
}
