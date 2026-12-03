
(() => {
    "use strict";

    /* =====================================================
       VANGUARD ESPORTS — STATISTICS ENGINE
       VERSION 3.0
    ===================================================== */

    const DB = window.VANGUARD_STATISTICS || {};

    const TEAMS = DB.teams || {};
    const TOURNAMENTS = Array.isArray(DB.tournaments)
        ? DB.tournaments
        : [];

    const MAP_IMAGES = DB.mapImages || {};

    const $ = (selector, root = document) =>
        root.querySelector(selector);

    const $$ = (selector, root = document) =>
        [...root.querySelectorAll(selector)];

    const state = {
        view: "home",
        team: null,
        tournament: null,
        match: null,
        player: null,
        playerReturnView: "players"
    };

    const VIEWS = [
        "home",
        "teams",
        "team",
        "tournament",
        "match",
        "overall",
        "players",
        "player"
    ];

    const STAT_FIELDS = [
        "kills",
        "deaths",
        "assists",
        "rating",
        "adr",
        "kast",
        "hs",
        "impact"
    ];

    /* =====================================================
       BASIC HELPERS
    ===================================================== */

    function escapeHTML(value) {
        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    function numberOrNull(value) {
        if (value === null || value === undefined || value === "") {
            return null;
        }

        const number = Number(value);

        return Number.isFinite(number) ? number : null;
    }

    function formatNumber(value, digits = 0) {
        const number = numberOrNull(value);

        if (number === null) return "—";

        return number.toFixed(digits);
    }

    function formatPercent(value) {
        const number = numberOrNull(value);

        if (number === null) return "—";

        // Поддерживаем и 56, и 0.56.
        const percent = Math.abs(number) <= 1
            ? number * 100
            : number;

        return `${percent.toFixed(1)}%`;
    }

    function formatDate(value) {
        if (!value) return "Дата не указана";

        const raw = String(value).trim();

        // YYYY-MM отображаем как месяц и год,
        // не преобразуя его в последний день предыдущего месяца.
        const monthMatch = raw.match(/^(\d{4})-(\d{2})$/);

        if (monthMatch) {
            const year = Number(monthMatch[1]);
            const month = Number(monthMatch[2]);

            if (month < 1 || month > 12) {
                return raw;
            }

            const date = new Date(year, month - 1, 1);

            return date.toLocaleDateString("ru-RU", {
                month: "long",
                year: "numeric"
            });
        }

        // YYYY-MM-DD разбираем локально, без UTC-сдвига.
        const dateMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);

        if (dateMatch) {
            const date = new Date(
                Number(dateMatch[1]),
                Number(dateMatch[2]) - 1,
                Number(dateMatch[3])
            );

            if (Number.isNaN(date.getTime())) return raw;

            return date.toLocaleDateString("ru-RU", {
                day: "2-digit",
                month: "long",
                year: "numeric"
            });
        }

        const parsed = new Date(raw);

        if (Number.isNaN(parsed.getTime())) {
            return raw;
        }

        return parsed.toLocaleDateString("ru-RU", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });
    }

    function normalizeOutcome(value) {
        const result = String(value || "").toLowerCase().trim();

        if (
            ["win", "won", "w", "victory", "победа"].includes(result)
        ) {
            return "win";
        }

        if (
            ["loss", "lost", "l", "defeat", "поражение"].includes(result)
        ) {
            return "loss";
        }

        if (
            ["draw", "tie", "ничья"].includes(result)
        ) {
            return "draw";
        }

        return "";
    }

    function resultLabel(outcome) {
        const normalized = normalizeOutcome(outcome);

        if (normalized === "win") return "Победа";
        if (normalized === "loss") return "Поражение";
        if (normalized === "draw") return "Ничья";

        return "Результат";
    }

    function resultClass(outcome) {
        return normalizeOutcome(outcome);
    }

    function getTeam(teamId) {
        return TEAMS[teamId] || null;
    }

    function getTeamName(teamId) {
        const team = getTeam(teamId);

        return team?.name || String(teamId || "Vanguard");
    }

    function getAllTeams() {
        return Object.values(TEAMS);
    }

    function getTeamId(team) {
        if (!team) return "";

        if (typeof team === "string") {
            return team;
        }

        return team.id || "";
    }

    function getTournamentName(tournament) {
        return tournament?.name || tournament?.title || "Турнир";
    }

    function getMatchName(match) {
        return match?.opponent || match?.name || "Соперник";
    }

    function getMatchResult(match) {
        return String(match?.result ?? "—");
    }

    function isTechnicalMatch(match) {
        return Boolean(match?.technical);
    }

    function isTechnicalMap(map) {
        return Boolean(map?.technical);
    }

    /* =====================================================
       DATABASE NORMALIZATION
    ===================================================== */

    /*
       Поддерживаются два варианта структуры:
       1. Турнир содержит matches[].
       2. Запись турнира сама является матчем.

       Исходная база не изменяется.
    */

    function getAllMatches() {
        const result = [];

        TOURNAMENTS.forEach((entry, index) => {
            if (!entry || typeof entry !== "object") return;

            if (Array.isArray(entry.matches)) {
                entry.matches.forEach((match, matchIndex) => {
                    if (!match || typeof match !== "object") return;

                    result.push({
                        ...match,
                        id: match.id || `${entry.id || index}-${matchIndex}`,
                        name: match.name || entry.name || entry.title,
                        team: match.team || entry.team,
                        _tournamentId: entry.id || `${index}`,
                        _tournamentName: entry.name || entry.title || "Турнир",
                        _tournamentStage: entry.stage || ""
                    });
                });

                return;
            }

            if (Array.isArray(entry.maps) || entry.opponent) {
                result.push({
                    ...entry,
                    id: entry.id || `match-${index}`,
                    _tournamentId: entry.tournamentId || entry.id || `tournament-${index}`,
                    _tournamentName: entry.name || entry.tournament || "Турнир"
                });
            }
        });

        return result;
    }

    const MATCHES = getAllMatches();

    function getTeamMatches(teamId) {
        return MATCHES.filter(match => getTeamId(match.team) === teamId);
    }

    function getTournamentMatches(tournamentId) {
        return MATCHES.filter(match =>
            String(match._tournamentId) === String(tournamentId)
        );
    }

    function getMatchById(matchId) {
        return MATCHES.find(match =>
            String(match.id) === String(matchId)
        ) || null;
    }

    function getTournamentGroups(teamId = null) {
        const groups = new Map();

        MATCHES.forEach(match => {
            if (teamId && getTeamId(match.team) !== teamId) {
                return;
            }

            const key = String(match._tournamentId || match.name || "unknown");

            if (!groups.has(key)) {
                groups.set(key, {
                    id: key,
                    name: match._tournamentName || match.name || "Турнир",
                    team: getTeamId(match.team),
                    matches: []
                });
            }

            groups.get(key).matches.push(match);
        });

        return [...groups.values()];
    }

    /* =====================================================
       PLAYER DATA
    ===================================================== */

    function getMatchPlayerRows(match) {
        const rows = [];

        if (!Array.isArray(match?.maps)) return rows;

        match.maps.forEach(map => {
            if (!Array.isArray(map?.players)) return;

            map.players.forEach(player => {
                if (!player || !player.name) return;

                rows.push({
                    ...player,
                    map: map.name || "Карта",
                    matchId: match.id,
                    match,
                    technical: isTechnicalMap(map)
                });
            });
        });

        return rows.filter(row => !row.technical);
    }

    function getAllPlayerRows() {
        const rows = [];

        MATCHES.forEach(match => {
            rows.push(...getMatchPlayerRows(match));
        });

        return rows;
    }

    function getAllPlayerNames() {
        const names = new Set();

        getAllTeams().forEach(team => {
            (team.roster || []).forEach(name => {
                if (name) names.add(String(name));
            });
        });

        getAllPlayerRows().forEach(player => {
            if (player.name) names.add(String(player.name));
        });

        return [...names].sort((a, b) =>
            a.localeCompare(b, "en", { sensitivity: "base" })
        );
    }

    /*
       История игрока определяется по фактическому участию
       в матчах, а не только по текущему roster[].
    */

    function getPlayerTeams(playerName) {
        const teams = new Map();

        getAllTeams().forEach(team => {
            if ((team.roster || []).includes(playerName)) {
                teams.set(team.id, team);
            }
        });

        getAllPlayerRows().forEach(row => {
            if (row.name !== playerName) return;

            const teamId = getTeamId(row.match?.team);
            const team = getTeam(teamId);

            if (team && !teams.has(teamId)) {
                teams.set(teamId, team);
            }
        });

        return [...teams.values()];
    }

    function getPlayerMatches(playerName) {
        return MATCHES.filter(match =>
            getMatchPlayerRows(match).some(row => row.name === playerName)
        );
    }

    function getPlayerRows(playerName) {
        return getAllPlayerRows().filter(row =>
            row.name === playerName
        );
    }

    /* =====================================================
       STATISTICS CALCULATIONS
    ===================================================== */

    function sumField(rows, field) {
        const values = rows
            .map(row => numberOrNull(row[field]))
            .filter(value => value !== null);

        if (!values.length) return null;

        return values.reduce((sum, value) => sum + value, 0);
    }

    function averageField(rows, field) {
        const values = rows
            .map(row => numberOrNull(row[field]))
            .filter(value => value !== null);

        if (!values.length) return null;

        return values.reduce((sum, value) => sum + value, 0) / values.length;
    }

    function getPlayerStats(playerName) {
        const rows = getPlayerRows(playerName);

        if (!rows.length) {
            return {
                rows: [],
                matches: 0,
                maps: 0,
                kills: null,
                deaths: null,
                assists: null,
                kd: null,
                rating: null,
                adr: null,
                kast: null,
                hs: null,
                impact: null
            };
        }

        const kills = sumField(rows, "kills");
        const deaths = sumField(rows, "deaths");
        const assists = sumField(rows, "assists");

        return {
            rows,
            matches: getPlayerMatches(playerName).length,
            maps: new Set(rows.map(row => `${row.matchId}:${row.map}`)).size,
            kills,
            deaths,
            assists,
            kd: kills !== null && deaths !== null && deaths > 0
                ? kills / deaths
                : null,
            rating: averageField(rows, "rating"),
            adr: averageField(rows, "adr"),
            kast: averageField(rows, "kast"),
            hs: averageField(rows, "hs"),
            impact: averageField(rows, "impact")
        };
    }

    function getMatchStats(match) {
        const rows = getMatchPlayerRows(match);

        const kills = sumField(rows, "kills");
        const deaths = sumField(rows, "deaths");
        const assists = sumField(rows, "assists");

        return {
            rows,
            players: new Set(rows.map(row => row.name)).size,
            maps: (match.maps || []).filter(map => !isTechnicalMap(map)).length,
            kills,
            deaths,
            assists,
            kd: kills !== null && deaths !== null && deaths > 0
                ? kills / deaths
                : null
        };
    }

    function getTeamStats(teamId) {
        const matches = getTeamMatches(teamId);

        const wins = matches.filter(match =>
            normalizeOutcome(match.outcome) === "win"
        ).length;

        const losses = matches.filter(match =>
            normalizeOutcome(match.outcome) === "loss"
        ).length;

        const draws = matches.filter(match =>
            normalizeOutcome(match.outcome) === "draw"
        ).length;

        const rows = matches.flatMap(match => getMatchPlayerRows(match));

        const playedMaps = matches.reduce((total, match) => {
            return total + (match.maps || []).filter(map =>
                !isTechnicalMap(map)
            ).length;
        }, 0);

        return {
            matches: matches.length,
            wins,
            losses,
            draws,
            playedMaps,
            winRate: wins + losses + draws
                ? wins / (wins + losses + draws) * 100
                : null,
            kills: sumField(rows, "kills"),
            deaths: sumField(rows, "deaths"),
            assists: sumField(rows, "assists")
        };
    }

    function getOverallStats() {
        const rows = getAllPlayerRows();

        const wins = MATCHES.filter(match =>
            normalizeOutcome(match.outcome) === "win"
        ).length;

        const losses = MATCHES.filter(match =>
            normalizeOutcome(match.outcome) === "loss"
        ).length;

        const draws = MATCHES.filter(match =>
            normalizeOutcome(match.outcome) === "draw"
        ).length;

        const maps = MATCHES.reduce((total, match) => {
            return total + (match.maps || []).filter(map =>
                !isTechnicalMap(map)
            ).length;
        }, 0);

        return {
            matches: MATCHES.length,
            wins,
            losses,
            draws,
            maps,
            players: getAllPlayerNames().length,
            kills: sumField(rows, "kills"),
            deaths: sumField(rows, "deaths"),
            assists: sumField(rows, "assists"),
            winRate: wins + losses + draws
                ? wins / (wins + losses + draws) * 100
                : null
        };
    }

    /* =====================================================
       VIEW MANAGEMENT
    ===================================================== */

    function showView(view) {
        if (!VIEWS.includes(view)) return;

        state.view = view;

        $$(".stats-view").forEach(section => {
            section.classList.toggle(
                "active",
                section.id === `stats-${view}`
            );
        });

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    /* =====================================================
       INTRO
    ===================================================== */

    function initializeIntro() {
        const intro = $("#statsIntro");
        const enter = $("#introEnter");

        if (!intro) return;

        const closeIntro = () => {
            intro.classList.add("hidden");

            window.setTimeout(() => {
                intro.remove();
            }, 750);
        };

        if (enter) {
            enter.addEventListener("click", closeIntro);
        }

        // Не блокируем страницу, если пользователь не нажал кнопку.
        window.setTimeout(closeIntro, 1800);
    }

    /* =====================================================
       FOOTER
    ===================================================== */

    function initializeFooter() {
        const year = $("#currentYear");

        if (year) {
            year.textContent = new Date().getFullYear();
        }
    }

    /* =====================================================
       TEAMS LIST
    ===================================================== */

    function renderTeams() {
        const container = $("#team-list");

        if (!container) return;

        const teams = getAllTeams();

        if (!teams.length) {
            container.innerHTML = emptyState(
                "СОСТАВЫ НЕ НАЙДЕНЫ",
                "В базе пока нет зарегистрированных составов."
            );

            return;
        }

        container.innerHTML = teams.map((team, index) => {
            const stats = getTeamStats(team.id);
            const rosterCount = (team.roster || []).length;

            return `
                <article
                    class="stats-team-card"
                    data-team="${escapeHTML(team.id)}"
                    role="button"
                    tabindex="0"
                >
                    <small>TEAM / ${String(index + 1).padStart(2, "0")}</small>

                    <h3>${escapeHTML(team.name)}</h3>

                    <p>
                        ${rosterCount} игроков
                        · ${stats.matches} матчей
                    </p>

                    <span class="stats-team-card-arrow">↗</span>
                </article>
            `;
        }).join("");
    }

    function openTeam(teamId) {
        const team = getTeam(teamId);

        if (!team) return;

        state.team = teamId;
        renderTeamDetail(team);
        showView("team");
    }

    /* =====================================================
       TEAM DETAIL
    ===================================================== */

    function renderTeamDetail(team) {
        const container = $("#team-detail");

        if (!container) return;

        const stats = getTeamStats(team.id);
        const matches = getTeamMatches(team.id);
        const tournaments = getTournamentGroups(team.id);

        const roster = team.roster || [];

        container.innerHTML = `
            <div class="stats-detail-header">
                <span class="stats-detail-eyebrow">
                    VANGUARD / TEAM PROFILE
                </span>

                <h2>${escapeHTML(team.name)}</h2>

                <p>Официальная статистика состава Vanguard Esports.</p>
            </div>

            <div class="stats-subheading">
                <h3>ПОКАЗАТЕЛИ</h3>
                <span>TEAM OVERVIEW</span>
            </div>

            <div class="stats-numbers">
                ${numberCard("МАТЧИ", stats.matches)}
                ${numberCard("ПОБЕДЫ", stats.wins)}
                ${numberCard("ПОРАЖЕНИЯ", stats.losses)}
                ${numberCard("WIN RATE", formatPercent(stats.winRate))}
            </div>

            <div class="stats-numbers">
                ${numberCard("КАРТЫ", stats.playedMaps)}
                ${numberCard("KILLS", formatNumber(stats.kills))}
                ${numberCard("DEATHS", formatNumber(stats.deaths))}
                ${numberCard("ASSISTS", formatNumber(stats.assists))}
            </div>

            <div class="stats-subheading">
                <h3>СОСТАВ</h3>
                <span>${roster.length} PLAYERS</span>
            </div>

            <div class="stats-roster">
                ${roster.length
                    ? roster.map(name => `
                        <div
                            class="stats-roster-player stats-player-link"
                            data-player="${escapeHTML(name)}"
                        >
                            ${escapeHTML(name)}
                        </div>
                    `).join("")
                    : emptyState("НЕТ ДАННЫХ", "Состав пока не указан.")
                }
            </div>

            <div class="stats-subheading">
                <h3>ТУРНИРЫ</h3>
                <span>${tournaments.length} ENTRIES</span>
            </div>

            <div class="stats-tournament-list">
                ${tournaments.length
                    ? tournaments.map(tournament =>
                        tournamentCard(tournament)
                    ).join("")
                    : emptyState(
                        "ТУРНИРОВ ПОКА НЕТ",
                        "В базе пока нет турнирных матчей этого состава."
                    )
                }
            </div>

            <div class="stats-subheading">
                <h3>ПОСЛЕДНИЕ МАТЧИ</h3>
                <span>${matches.length} MATCHES</span>
            </div>

            <div class="stats-match-list">
                ${matches.length
                    ? [...matches].reverse().map(match =>
                        matchCard(match)
                    ).join("")
                    : emptyState(
                        "МАТЧЕЙ ПОКА НЕТ",
                        "Статистика матчей появится после внесения результатов."
                    )
                }
            </div>
        `;
    }

    /* =====================================================
       TOURNAMENTS
    ===================================================== */

    function tournamentCard(tournament) {
        const matches = tournament.matches || [];

        return `
            <article
                class="stats-tournament-card"
                data-tournament="${escapeHTML(tournament.id)}"
                role="button"
                tabindex="0"
            >
                <div>
                    <h4>${escapeHTML(tournament.name)}</h4>
                    <p>${matches.length} матчей · ${escapeHTML(getTeamName(tournament.team))}</p>
                </div>

                <span>↗</span>
            </article>
        `;
    }

    function openTournament(tournamentId) {
        const tournament = getTournamentGroups(state.team).find(item =>
            String(item.id) === String(tournamentId)
        );

        if (!tournament) return;

        state.tournament = tournamentId;

        renderTournamentDetail(tournament);
        showView("tournament");
    }

    function renderTournamentDetail(tournament) {
        const container = $("#tournament-detail");

        if (!container) return;

        const matches = tournament.matches || [];

        const wins = matches.filter(match =>
            normalizeOutcome(match.outcome) === "win"
        ).length;

        const losses = matches.filter(match =>
            normalizeOutcome(match.outcome) === "loss"
        ).length;

        container.innerHTML = `
            <div class="stats-detail-header">
                <span class="stats-detail-eyebrow">
                    TOURNAMENT / ${escapeHTML(getTeamName(tournament.team))}
                </span>

                <h2>${escapeHTML(tournament.name)}</h2>

                <p>Матчи и результаты выступления состава.</p>
            </div>

            <div class="stats-numbers">
                ${numberCard("МАТЧИ", matches.length)}
                ${numberCard("ПОБЕДЫ", wins)}
                ${numberCard("ПОРАЖЕНИЯ", losses)}
                ${numberCard("КАРТЫ", matches.reduce((total, match) =>
                    total + (match.maps || []).filter(map =>
                        !isTechnicalMap(map)
                    ).length, 0
                ))}
            </div>

            <div class="stats-subheading">
                <h3>РЕЗУЛЬТАТЫ</h3>
                <span>TOURNAMENT MATCHES</span>
            </div>

            <div class="stats-match-list">
                ${matches.length
                    ? [...matches].reverse().map(match =>
                        matchCard(match)
                    ).join("")
                    : emptyState("НЕТ МАТЧЕЙ", "Матчи турнира пока не добавлены.")
                }
            </div>
        `;
    }

    /* =====================================================
       MATCH CARDS
    ===================================================== */

    function matchCard(match) {
        const outcome = normalizeOutcome(match.outcome);
        const technical = isTechnicalMatch(match);

        const resultText = technical
            ? "Технический результат"
            : resultLabel(outcome);

        return `
            <article
                class="stats-match-card"
                data-match="${escapeHTML(match.id)}"
                role="button"
                tabindex="0"
            >
                <div class="stats-match-info">
                    <h4>Vanguard vs ${escapeHTML(getMatchName(match))}</h4>

                    <p>
                        ${escapeHTML(match.stage || "Матч")}
                        · ${escapeHTML(formatDate(match.date))}
                    </p>

                    <span class="stats-match-result ${technical ? "technical" : resultClass(outcome)}">
                        ${escapeHTML(resultText)}
                    </span>
                </div>

                <div class="stats-match-score">
                    ${escapeHTML(getMatchResult(match))}
                </div>
            </article>
        `;
    }

    function openMatch(matchId) {
        const match = getMatchById(matchId);

        if (!match) return;

        state.match = matchId;

        renderMatchDetail(match);
        showView("match");
    }

    /* =====================================================
       MATCH DETAIL
    ===================================================== */

    function renderMatchDetail(match) {
        const container = $("#match-detail");

        if (!container) return;

        const maps = Array.isArray(match.maps) ? match.maps : [];
        const technicalMatch = isTechnicalMatch(match);
        const matchStats = getMatchStats(match);

        const playedMaps = maps.filter(map => !isTechnicalMap(map));
        const technicalMaps = maps.filter(map => isTechnicalMap(map));

        container.innerHTML = `
            <div class="stats-match-header">
                <span class="stats-detail-eyebrow">
                    ${escapeHTML(getTeamName(getTeamId(match.team)))}
                    / MATCH REPORT
                </span>

                <div class="stats-match-teams">
                    <div class="stats-match-team">
                        ${escapeHTML(getTeamName(getTeamId(match.team)))}
                    </div>

                    <div class="stats-match-vs">VS</div>

                    <div class="stats-match-team">
                        ${escapeHTML(getMatchName(match))}
                    </div>
                </div>

                <h2>${escapeHTML(getMatchResult(match))}</h2>

                <p>
                    ${escapeHTML(match.name || "Турнир")}
                    · ${escapeHTML(match.stage || "Матч")}
                </p>

                <p>${escapeHTML(formatDate(match.date))}</p>

                ${technicalMatch
                    ? `<span class="stats-match-result technical">ТЕХНИЧЕСКИЙ РЕЗУЛЬТАТ</span>`
                    : `<span class="stats-match-result ${resultClass(match.outcome)}">${escapeHTML(resultLabel(match.outcome))}</span>`
                }

                ${match.note
                    ? `<p>${escapeHTML(match.note)}</p>`
                    : ""
                }
            </div>

            <div class="stats-subheading">
                <h3>МАТЧЕВАЯ СТАТИСТИКА</h3>
                <span>OVERVIEW</span>
            </div>

            <div class="stats-numbers">
                ${numberCard("СЫГРАНО КАРТ", matchStats.maps)}
                ${numberCard("ИГРОКИ", matchStats.players)}
                ${numberCard("KILLS", formatNumber(matchStats.kills))}
                ${numberCard("DEATHS", formatNumber(matchStats.deaths))}
            </div>

            <div class="stats-subheading">
                <h3>КАРТЫ</h3>
                <span>${playedMaps.length} PLAYED</span>
            </div>

            <div class="stats-map-list">
                ${playedMaps.length
                    ? playedMaps.map(map => renderMapCard(map)).join("")
                    : emptyState(
                        "НЕТ СТАТИСТИКИ КАРТ",
                        technicalMatch
                            ? "Матч завершён техническим результатом. Сыгранные карты не зарегистрированы."
                            : "Данные по картам пока не добавлены."
                    )
                }
            </div>

            ${technicalMaps.length
                ? `
                    <div class="stats-subheading">
                        <h3>ТЕХНИЧЕСКИЕ РЕЗУЛЬТАТЫ</h3>
                        <span>TECHNICAL</span>
                    </div>

                    <div class="stats-match-list">
                        ${technicalMaps.map(map => `
                            <div class="stats-match-card">
                                <div class="stats-match-info">
                                    <h4>${escapeHTML(map.name || "Карта")}</h4>
                                    <p>${escapeHTML(map.note || "Технический результат")}</p>
                                </div>

                                <div class="stats-match-score">
                                    ${escapeHTML(map.score || "ТП")}
                                </div>
                            </div>
                        `).join("")}
                    </div>
                `
                : ""
            }
        `;
    }

    /* =====================================================
       MAP DETAILS
    ===================================================== */

    function renderMapCard(map) {
        const image = MAP_IMAGES[map.name] || "";
        const style = image
            ? `style="--map-image: url('${escapeHTML(image)}')"`
            : "";

        const players = Array.isArray(map.players)
            ? map.players
            : [];

        const table = players.length
            ? `
                <div class="stats-table-wrap">
                    <table class="stats-table">
                        <thead>
                            <tr>
                                <th>Игрок</th>
                                <th>K</th>
                                <th>D</th>
                                <th>A</th>
                                <th>Rating</th>
                                <th>ADR</th>
                                <th>KAST</th>
                                <th>HS</th>
                            </tr>
                        </thead>

                        <tbody>
                            ${players.map(player => `
                                <tr>
                                    <td>
                                        <span
                                            class="stats-player-link"
                                            data-player="${escapeHTML(player.name)}"
                                        >
                                            ${escapeHTML(player.name)}
                                        </span>
                                    </td>

                                    <td>${formatNumber(player.kills)}</td>
                                    <td>${formatNumber(player.deaths)}</td>
                                    <td>${formatNumber(player.assists)}</td>
                                    <td>${formatNumber(player.rating, 2)}</td>
                                    <td>${formatNumber(player.adr, 1)}</td>
                                    <td>${formatPercent(player.kast)}</td>
                                    <td>${formatPercent(player.hs)}</td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            `
            : emptyState(
                "НЕТ ИНДИВИДУАЛЬНОЙ СТАТИСТИКИ",
                "Для этой карты показатели игроков не внесены."
            );

        return `
            <div class="stats-map-card" ${style}>
                <h4>${escapeHTML(map.name || "Карта")}</h4>
                <p>
                    ${escapeHTML(map.score || "—")}
                    ${map.mvp ? ` · MVP: ${escapeHTML(map.mvp)}` : ""}
                </p>

                ${map.note
                    ? `<p>${escapeHTML(map.note)}</p>`
                    : ""
                }
            </div>

            <div class="stats-map-player-table">
                ${table}
            </div>
        `;
    }

    /* =====================================================
       OVERALL STATISTICS
    ===================================================== */

    function renderOverall() {
        const container = $("#overall-detail");

        if (!container) return;

        const stats = getOverallStats();

        container.innerHTML = `
            <div class="stats-detail-header">
                <span class="stats-detail-eyebrow">
                    VANGUARD ESPORTS / ORGANIZATION
                </span>

                <h2>ОБЩАЯ СТАТИСТИКА</h2>

                <p>
                    Сводные показатели всех составов
                    на основании зарегистрированных матчей.
                </p>
            </div>

            <div class="stats-subheading">
                <h3>ОРГАНИЗАЦИЯ</h3>
                <span>ALL TEAMS</span>
            </div>

            <div class="stats-overall-grid">
                ${numberCard("МАТЧИ", stats.matches)}
                ${numberCard("ПОБЕДЫ", stats.wins)}
                ${numberCard("ПОРАЖЕНИЯ", stats.losses)}
                ${numberCard("WIN RATE", formatPercent(stats.winRate))}
                ${numberCard("КАРТЫ", stats.maps)}
                ${numberCard("ИГРОКИ", stats.players)}
                ${numberCard("KILLS", formatNumber(stats.kills))}
                ${numberCard("DEATHS", formatNumber(stats.deaths))}
            </div>

            <div class="stats-subheading">
                <h3>СОСТАВЫ</h3>
                <span>TEAM COMPARISON</span>
            </div>

            <div class="stats-table-wrap">
                <table class="stats-table">
                    <thead>
                        <tr>
                            <th>Состав</th>
                            <th>Матчи</th>
                            <th>Победы</th>
                            <th>Поражения</th>
                            <th>Карты</th>
                            <th>Win rate</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${getAllTeams().map(team => {
                            const teamStats = getTeamStats(team.id);

                            return `
                                <tr>
                                    <td>${escapeHTML(team.name)}</td>
                                    <td>${teamStats.matches}</td>
                                    <td>${teamStats.wins}</td>
                                    <td>${teamStats.losses}</td>
                                    <td>${teamStats.playedMaps}</td>
                                    <td>${formatPercent(teamStats.winRate)}</td>
                                </tr>
                            `;
                        }).join("")}
                    </tbody>
                </table>
            </div>
        `;
    }

    /* =====================================================
       PLAYERS LIST
    ===================================================== */

    function renderPlayers() {
        const container = $("#players-detail");

        if (!container) return;

        const names = getAllPlayerNames();

        if (!names.length) {
            container.innerHTML = emptyState(
                "ИГРОКИ НЕ НАЙДЕНЫ",
                "В базе пока нет игроков."
            );

            return;
        }

        const players = names.map(name => ({
            name,
            stats: getPlayerStats(name),
            teams: getPlayerTeams(name)
        }));

        players.sort((a, b) => {
            const ratingA = a.stats.rating ?? -Infinity;
            const ratingB = b.stats.rating ?? -Infinity;

            if (ratingA !== ratingB) {
                return ratingB - ratingA;
            }

            return a.name.localeCompare(b.name);
        });

        container.innerHTML = `
            <div class="stats-detail-header">
                <span class="stats-detail-eyebrow">
                    VANGUARD / PLAYER DATABASE
                </span>

                <h2>ИГРОКИ</h2>

                <p>
                    Индивидуальная статистика игроков
                    и история выступлений за составы организации.
                </p>
            </div>

            <div class="stats-subheading">
                <h3>БАЗА ИГРОКОВ</h3>
                <span>${players.length} PLAYERS</span>
            </div>

            <div class="stats-players-grid">
                ${players.map(player => `
                    <article
                        class="stats-player-card"
                        data-player="${escapeHTML(player.name)}"
                        role="button"
                        tabindex="0"
                    >
                        <small>PLAYER PROFILE</small>

                        <strong>${escapeHTML(player.name)}</strong>

                        <span>
                            ${player.stats.matches} матчей
                            ${player.stats.rating !== null
                                ? ` · Rating ${formatNumber(player.stats.rating, 2)}`
                                : ""
                            }
                        </span>
                    </article>
                `).join("")}
            </div>
        `;
    }

    /* =====================================================
       PLAYER PROFILE
    ===================================================== */

    function openPlayer(playerName) {
        if (!playerName) return;

        state.playerReturnView = state.view === "player"
            ? state.playerReturnView
            : state.view;

        state.player = playerName;

        renderPlayerProfile(playerName);
        showView("player");
    }

    function renderPlayerProfile(playerName) {
        const container = $("#player-detail");

        if (!container) return;

        const stats = getPlayerStats(playerName);
        const teams = getPlayerTeams(playerName);
        const matches = getPlayerMatches(playerName);

        const rows = stats.rows;

        const history = matches.map(match => {
            const teamName = getTeamName(getTeamId(match.team));

            return `
                <article
                    class="stats-match-card"
                    data-match="${escapeHTML(match.id)}"
                    role="button"
                    tabindex="0"
                >
                    <div class="stats-match-info">
                        <h4>${escapeHTML(match.name || "Турнир")} — ${escapeHTML(getMatchName(match))}</h4>

                        <p>
                            ${escapeHTML(teamName)}
                            · ${escapeHTML(formatDate(match.date))}
                        </p>
                    </div>

                    <div class="stats-match-score">
                        ${escapeHTML(getMatchResult(match))}
                    </div>
                </article>
            `;
        }).reverse().join("");

        container.innerHTML = `
            <div class="stats-player-profile">
                <span class="stats-detail-eyebrow">
                    VANGUARD / PLAYER PROFILE
                </span>

                <h2>${escapeHTML(playerName)}</h2>

                <p>
                    Индивидуальная статистика на основании
                    доступных записей в базе Vanguard Esports.
                </p>

                <div class="stats-player-teams">
                    ${teams.length
                        ? teams.map(team => `
                            <span class="stats-player-team-tag">
                                ${escapeHTML(team.name)}
                            </span>
                        `).join("")
                        : `<span class="stats-player-team-tag">История состава не указана</span>`
                    }
                </div>
            </div>

            <div class="stats-subheading">
                <h3>ПОКАЗАТЕЛИ</h3>
                <span>PLAYER PERFORMANCE</span>
            </div>

            <div class="stats-player-numbers">
                ${numberCard("МАТЧИ", stats.matches)}
                ${numberCard("КАРТЫ", stats.maps)}
                ${numberCard("KILLS", formatNumber(stats.kills))}
                ${numberCard("DEATHS", formatNumber(stats.deaths))}
                ${numberCard("ASSISTS", formatNumber(stats.assists))}
                ${numberCard("K/D", formatNumber(stats.kd, 2))}
                ${numberCard("RATING", formatNumber(stats.rating, 2))}
                ${numberCard("ADR", formatNumber(stats.adr, 1))}
                ${numberCard("KAST", formatPercent(stats.kast))}
                ${numberCard("HS", formatPercent(stats.hs))}
                ${numberCard("IMPACT", formatNumber(stats.impact, 2))}
            </div>

            <div class="stats-subheading">
                <h3>ИСТОРИЯ МАТЧЕЙ</h3>
                <span>${matches.length} MATCHES</span>
            </div>

            <div class="stats-match-list">
                ${history || emptyState(
                    "НЕТ МАТЧЕЙ",
                    "Для этого игрока пока нет индивидуальных записей."
                )}
            </div>

            <div class="stats-subheading">
                <h3>ИСТОРИЯ КАРТ</h3>
                <span>${rows.length} PLAYER RECORDS</span>
            </div>

            ${rows.length
                ? `
                    <div class="stats-table-wrap">
                        <table class="stats-table">
                            <thead>
                                <tr>
                                    <th>Карта</th>
                                    <th>Состав</th>
                                    <th>K</th>
                                    <th>D</th>
                                    <th>A</th>
                                    <th>Rating</th>
                                    <th>ADR</th>
                                    <th>KAST</th>
                                    <th>HS</th>
                                </tr>
                            </thead>

                            <tbody>
                                ${rows.map(row => `
                                    <tr>
                                        <td>${escapeHTML(row.map)}</td>
                                        <td>${escapeHTML(getTeamName(getTeamId(row.match?.team)))}</td>
                                        <td>${formatNumber(row.kills)}</td>
                                        <td>${formatNumber(row.deaths)}</td>
                                        <td>${formatNumber(row.assists)}</td>
                                        <td>${formatNumber(row.rating, 2)}</td>
                                        <td>${formatNumber(row.adr, 1)}</td>
                                        <td>${formatPercent(row.kast)}</td>
                                        <td>${formatPercent(row.hs)}</td>
                                    </tr>
                                `).join("")}
                            </tbody>
                        </table>
                    </div>
                `
                : emptyState(
                    "НЕТ ИНДИВИДУАЛЬНЫХ ПОКАЗАТЕЛЕЙ",
                    "Для этого игрока пока не зарегистрированы статистические данные."
                )
            }
        `;
    }

    /* =====================================================
       UI HELPERS
    ===================================================== */

    function numberCard(label, value) {
        return `
            <div class="stats-number-card">
                <span>${escapeHTML(label)}</span>
                <strong>${escapeHTML(value)}</strong>
            </div>
        `;
    }

    function emptyState(title, description) {
        return `
            <div class="stats-empty">
                <h3>${escapeHTML(title)}</h3>
                <p>${escapeHTML(description)}</p>
            </div>
        `;
    }

    /* =====================================================
       NAVIGATION
    ===================================================== */

    function goBack(destination) {
        if (destination === "players") {
            if (state.playerReturnView === "team") {
                openTeam(state.team);
                return;
            }

            if (state.playerReturnView === "match") {
                openMatch(state.match);
                return;
            }

            if (state.playerReturnView === "tournament") {
                openTournament(state.tournament);
                return;
            }

            if (state.playerReturnView === "overall") {
                renderOverall();
                showView("overall");
                return;
            }

            renderPlayers();
            showView("players");
            return;
        }

        if (destination === "team") {
            if (state.team) {
                openTeam(state.team);
            } else {
                renderTeams();
                showView("teams");
            }

            return;
        }

        if (destination === "tournament") {
            if (state.tournament) {
                const tournament = getTournamentGroups(state.team).find(item =>
                    String(item.id) === String(state.tournament)
                );

                if (tournament) {
                    renderTournamentDetail(tournament);
                    showView("tournament");
                } else {
                    openTeam(state.team);
                }
            } else {
                openTeam(state.team);
            }

            return;
        }

        if (destination === "home") {
            showView("home");
            return;
        }

        showView(destination);
    }

    /* =====================================================
       EVENT DELEGATION
    ===================================================== */

    function handleClick(event) {
        const target = event.target.closest(
            "[data-open], [data-back], [data-team], [data-tournament], [data-match], [data-player]"
        );

        if (!target) return;

        if (target.dataset.open) {
            const destination = target.dataset.open;

            if (destination === "teams") {
                renderTeams();
                showView("teams");
            }

            if (destination === "overall") {
                renderOverall();
                showView("overall");
            }

            if (destination === "players") {
                renderPlayers();
                showView("players");
            }

            return;
        }

        if (target.dataset.back) {
            goBack(target.dataset.back);
            return;
        }

        if (target.dataset.team) {
            openTeam(target.dataset.team);
            return;
        }

        if (target.dataset.tournament) {
            openTournament(target.dataset.tournament);
            return;
        }

        if (target.dataset.match) {
            openMatch(target.dataset.match);
            return;
        }

        if (target.dataset.player) {
            openPlayer(target.dataset.player);
        }
    }

    function handleKeyboard(event) {
        if (
            event.key !== "Enter" &&
            event.key !== " "
        ) {
            return;
        }

        const target = event.target.closest(
            '[role="button"][data-team], [role="button"][data-tournament], [role="button"][data-match], [role="button"][data-player]'
        );

        if (!target) return;

        event.preventDefault();
        target.click();
    }

    /* =====================================================
       INITIALIZATION
    ===================================================== */

    function initialize() {
        initializeIntro();
        initializeFooter();

        document.addEventListener("click", handleClick);
        document.addEventListener("keydown", handleKeyboard);

        // Главная статистики доступна сразу.
        showView("home");

        console.info(
            "[VANGUARD STATISTICS] Engine 3.0 initialized",
            {
                teams: getAllTeams().length,
                matches: MATCHES.length,
                players: getAllPlayerNames().length
            }
        );
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialize);
    } else {
        initialize();
    }

})();
