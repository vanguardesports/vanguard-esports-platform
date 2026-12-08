export type Player = { nick: string; role?: string; captain?: boolean; note?: string };
export type Team = { id: string; name: string; subtitle: string; players: Player[]; substitutes?: Player[]; status: string };

export const teams: Team[] = [
  {
    id: "main", name: "Vanguard Main", subtitle: "Основной состав организации",
    status: "MAIN ROSTER",
    players: [
      { nick: "eerrrr" }, { nick: "marszak" }, { nick: "Bonus_0" },
      { nick: "Katanafire", captain: true, role: "Captain" }, { nick: "dansik1" }
    ],
    substitutes: [{ nick: "Whyallmute" }, { nick: "R3vennnnn44" }]
  },
  {
    id: "academy", name: "Vanguard Academy", subtitle: "Академический состав",
    status: "ACADEMY",
    players: [
      { nick: "l1nex", captain: true, role: "Captain" }, { nick: "rodyaipoteka" },
      { nick: "QweeZ" }, { nick: "LunarX" }, { nick: "ShArikS" }
    ]
  },
  {
    id: "junior", name: "Vanguard Junior", subtitle: "Молодёжный состав",
    status: "JUNIOR",
    players: [{ nick: "Sirovim" }, { nick: "Hhaakyyyuuu" }, { nick: "Marcelinex00" }, { nick: "dark3n" }]
  },
  {
    id: "united", name: "Vanguard United", subtitle: "Соревновательный состав",
    status: "UNITED",
    players: [
      { nick: "Vanil4k", captain: true, role: "Captain" }, { nick: "hardp0wer" },
      { nick: "Hatr1" }, { nick: "Bloodik" }, { nick: "m1racle" }
    ],
    substitutes: [{ nick: "Sos1ska" }, { nick: "todoroki" }]
  }
];

export type Match = {
  id: string; date: string; event: string; team: string; opponent: string;
  score: string; result: "win" | "loss"; maps: string[]; note?: string;
  lineup?: string[]; mvp?: string; mvpLine?: string;
};

export const matches: Match[] = [
  {
    id: "academy-egx-final", date: "04.12.2026", event: "EGX League", team: "Academy",
    opponent: "DropDead", score: "3:0", result: "win",
    maps: ["Ancient 13:5", "Dust2 16:12 (OT)", "Anubis 13:6"],
    note: "Финал турнира. Vanguard Academy — чемпион EGX League."
  },
  {
    id: "united-egx-sf", date: "02.12.2026", event: "EGX League", team: "United",
    opponent: "DropDead", score: "0:2", result: "loss",
    maps: ["Ancient 3:13", "Nuke 10:13"], note: "Полуфинал."
  },
  {
    id: "main-heaven-r1", date: "05.12.2026", event: "Heaven Cup", team: "Main",
    opponent: "MUNCIA TEAM", score: "13:4", result: "win",
    maps: ["Mirage 13:4"], note: "Первый раунд. MVP — defo012, 26/9/7, ADR 149, rating 2.80.",
    lineup: ["defo012", "dansik1", "marszak", "Whyallmute", "Bonus_0"], mvp: "defo012",
    mvpLine: "26 / 9 / 7 · ADR 149 · Rating 2.80"
  },
  {
    id: "academy-nlk-fgs", date: "2026", event: "NLK", team: "Academy",
    opponent: "FGS", score: "2:0", result: "win",
    maps: ["Ancient 13:1", "Mirage — техническая победа"], note: "Вторую карту засчитали технически."
  },
  {
    id: "academy-nlk-veil", date: "2026", event: "NLK", team: "Academy",
    opponent: "Veil", score: "0:2", result: "loss",
    maps: ["Результат 0:2"], note: "Подробная карта и индивидуальная статистика не указаны."
  },
  {
    id: "united-egx-onyx", date: "2026", event: "EGX League", team: "United",
    opponent: "ONYX", score: "2:1", result: "win",
    maps: ["Cache", "Nuke", "Mirage"]
  }
];

export const news = [
  {
    date: "04.12.2026", category: "ACHIEVEMENT", title: "Vanguard Academy — чемпионы EGX League",
    description: "Академический состав завершил финал со счётом 3:0 и забрал чемпионский титул.",
    tag: "CHAMPIONS"
  },
  {
    date: "05.12.2026", category: "MATCH RESULT", title: "Уверенный старт Main в Heaven Cup",
    description: "Vanguard Main обыграл MUNCIA TEAM на Mirage со счётом 13:4.",
    tag: "VICTORY"
  },
  {
    date: "01.12.2026", category: "ORGANIZATION", title: "Vanguard Esports продолжает развитие",
    description: "Организация развивает соревновательные направления Main, Academy, Junior и United.",
    tag: "MORE THAN A TEAM"
  }
];

export const achievements = [
  { title: "EGX League — Champions", team: "Vanguard Academy", date: "04.12.2026", detail: "Победа в финале 3:0 против DropDead." },
  { title: "Heaven Cup — Round 1", team: "Vanguard Main", date: "05.12.2026", detail: "Победа над MUNCIA TEAM на Mirage 13:4." },
  { title: "EGX League — Top 4", team: "Vanguard United", date: "02.12.2026", detail: "Участие в полуфинале турнира." }
];

export const navigation = [
  { href: "/", label: "HOME" },
  { href: "/rosters/", label: "ROSTERS" },
  { href: "/news/", label: "NEWS" },
  { href: "/matches/", label: "MATCHES" },
  { href: "/statistics/", label: "STATISTICS" },
  { href: "/tournaments/", label: "TOURNAMENTS" },
  { href: "/about/", label: "ABOUT" },
  { href: "/contacts/", label: "CONTACTS" }
];

export const organization = {
  name: "Vanguard Esports",
  motto: "MORE THAN A TEAM",
  founded: "2026",
  website: "https://vanguard-esports.ru",
  telegram: "https://t.me/",
  discord: "https://discord.com/",
  email: "contact@vanguard-esports.ru"
};
