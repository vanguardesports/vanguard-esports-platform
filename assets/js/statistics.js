
/* =========================================
   VANGUARD ESPORTS
   STATISTICS ENGINE
   Version: 2.0
========================================= */

(() => {
    "use strict";

    /* =====================================
       DATABASE
    ===================================== */

    const DB = window.VANGUARD_STATISTICS || {};

    const TEAMS = DB.teams && typeof DB.teams === "object"
        ? DB.teams
        : {};

    const MATCHES = Array.isArray(DB.tournaments)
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

    /* =====================================
       VALIDATION
    ===================================== */

    if (!window.VANGUARD_STATISTICS) {
        console.error("[VANGUARD] Statistics database not found.");
    }

    /* =====================================
       HELPERS
    ===================================== */

    const escapeHTML = value =>
        String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);

    const format = value => {
        if (
            value === undefined ||
            value === null ||
            value === ""
        ) {
            return "—";
        }

        return value;
    };

    const formatNumber = value => {
        const number = Number(value);

        if (!Number.isFinite(number)) {
            return "—";
        }

        return Number.isInteger(number)
            ? String(number)
            : number.toFixed(2);
    };

    const formatAverage = (rows, key) => {
        const values = rows
            .map(row => row[key])
            .filter(value =>
                value !== undefined &&
                value !== null &&
                value !== "" &&
                Number.isFinite(Number(value))
            )
            .map(Number);

        if (!values.length) return "—";

        const result = values.reduce(
            (total, value) => total + value,
            0
        ) / values.length;

        return result.toFixed(2);
    };

    const sum = (rows, key) =>
        rows.reduce((total, row) => {
            const value = row?.[key];

            if (
                value === undefined ||
                value === null ||
                value === "" ||
                !Number.isFinite(Number(value))
            ) {
                return total;
            }

            return total + Number(value);
        }, 0);

    const getTeam = id =>
        TEAMS[id] || null;

    const getTeamMatches = id =>
        MATCHES.filter(match => match.team === id);

    const getMatchById = id =>
        MATCHES.find(match => match.id === id) || null;

    const getMapList = match =>
        Array.isArray(match?.maps)
            ? match.maps
            : [];

    const isTechnicalMap = map =>
        Boolean(
            map?.technical ||
            String(map?.score || "").trim().toUpperCase() === "ТП"
        );

    const isPlayedMap = map =>
        !isTechnicalMap(map);

    const getAllMaps = matches =>
        matches.flatMap(match =>
            getMapList(match).map(map => ({
                ...map,
                matchId: match.id,
                tournament: match.name,
                opponent: match.opponent,
                matchDate: match.date,
                team: match.team,
                matchOutcome: match.outcome,
                stage: match.stage
            }))
        );

    const getPlayedMaps = matches =>
        getAllMaps(matches).filter(isPlayedMap);

    const getPlayersFromMaps = matches => {
        const players = new Set();

        getPlayedMaps(matches).forEach(map => {
            (Array.isArray(map.players) ? map.players : [])
                .forEach(player => {
                    if (player?.name) {
                        players.add(player.name);
                    }
                });
        });

        return [...players];
    };

    const getPlayerRows = (name, matches = MATCHES) =>
        getPlayedMaps(matches).flatMap(map =>
            (Array.isArray(map.players) ? map.players : [])
                .filter(player => player?.name === name)
                .map(player => ({
                    ...player,
                    map: map.name,
                    score: map.score,
                    outcome: map.outcome,
                    opponent: map.opponent,
                    tournament: map.tournament,
                    matchId: map.matchId,
                    matchDate: map.matchDate,
                    team: map.team,
                    stage: map.stage
                }))
        );

    const getPlayerMatches = (name, matches = MATCHES) => {
        const rows = getPlayerRows(name, matches);

        return [
            ...new Set(
                rows.map(row => row.matchId).filter(Boolean)
            )
        ];
    };

    const getWinCount = matches =>
        matches.filter(match => match.outcome === "win").length;

    const getLossCount = matches =>
        matches.filter(match => match.outcome === "loss").length;

    const getTechnicalCount = matches =>
        matches.filter(match => match.technical).length;

    /* =====================================
       PLAYER TOTALS
    ===================================== */

    const getPlayerTotals = (name, matches = MATCHES) => {
        const rows = getPlayerRows(name, matches);

        const kills = sum(rows, "kills");
        const deaths = sum(rows, "deaths");
        const assists = sum(rows, "assists");

        return {
            maps: rows.length,
            matches: getPlayerMatches(name, matches).length,

            kills,
            deaths,
            assists,

            kd: deaths > 0
                ? (kills / deaths).toFixed(2)
                : "—",

            adr: formatAverage(rows, "adr"),
            rating: formatAverage(rows, "rating"),
            kast: formatAverage(rows, "kast"),
            hs: formatAverage(rows, "hs"),
            impact: formatAverage(rows, "impact")
        };
    };

    /* =====================================
       TEAM TOTALS
    ===================================== */

    const getTeamTotals = matches => {
        const maps = getPlayedMaps(matches);

        const playerRows = maps.flatMap(map =>
            Array.isArray(map.players)
                ? map.players
                : []
        );

        const players = new Set(
            playerRows
                .map(player => player?.name)
                .filter(Boolean)
        );

        return {
            matches: matches.length,
            wins: getWinCount(matches),
            losses: getLossCount(matches),
            technical: getTechnicalCount(matches),

            maps: maps.length,

            kills: sum(playerRows, "kills"),
            deaths: sum(playerRows, "deaths"),
            assists: sum(playerRows, "assists"),

            players: players.size
        };
    };

    /* =====================================
       DATE HELPERS
    ===================================== */

    const formatDate = value => {
        if (!value) return "ДАТА НЕ УКАЗАНА";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return String(value);
        }

        return new Intl.DateTimeFormat("ru-RU", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        }).format(date);
    };

    /* =====================================
       SAFE RENDER
    ===================================== */

    function safeRender(name, callback) {
        try {
            callback();
        } catch (error) {
            console.error(
                `[VANGUARD] ${name} rendering error:`,
                error
            );
        }
    }

    /* =====================================
       EMPTY STATE
    ===================================== */

    function emptyState(title, description) {
        return `
            <div class="stats-empty">
                <strong>${escapeHTML(title)}</strong>
                <p>${escapeHTML(description)}</p>
            </div>
        `;
    }

    /* =====================================
       NUMBER CARD
    ===================================== */

    function numberCard(label, value) {
        return `
            <div class="stats-number-card">
                <span>${escapeHTML(label)}</span>
                <strong>${escapeHTML(format(value))}</strong>
            </div>
        `;
    }

    /* =====================================
       NAVIGATION
    ===================================== */

    function showView(name) {
        if (!VIEWS.includes(name)) return;

        state.view = name;

        VIEWS.forEach(view => {
            const element = document.getElementById(
                `stats-${view}`
            );

            if (element) {
                element.classList.toggle(
                    "active",
                    view === name
                );
            }
        });

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    /* =====================================
       TEAM LIST
    ===================================== */

    function renderTeams() {
        const container = $("#team-list");

        if (!container) return;

        const teams = Object.values(TEAMS);

        if (!teams.length) {
            container.innerHTML = emptyState(
                "НЕТ СОСТАВОВ",
                "Данные составов пока не добавлены."
            );
            return;
        }

        container.innerHTML = teams.map((team, index) => {
            const matches = getTeamMatches(team.id);
            const totals = getTeamTotals(matches);
            const roster = Array.isArray(team.roster)
                ? team.roster
                : [];

            return `
                <button
                    class="stats-team-card"
                    data-team="${escapeHTML(team.id)}"
                    type="button"
                >
                    <span class="stats-team-card-index">
                        ${String(index + 1).padStart(2, "0")}
                        / VANGUARD ESPORTS
                    </span>

                    <div class="stats-team-card-content">
                        <span class="stats-team-card-label">
                            OFFICIAL ROSTER
                        </span>

                        <h3>${escapeHTML(team.name)}</h3>

                        <div class="stats-team-card-roster">
                            ${roster.map(name => `
                                <span>${escapeHTML(name)}</span>
                            `).join("")}
                        </div>
                    </div>

                    <div class="stats-team-card-footer">
                        <span>
                            ${totals.matches} МАТЧЕЙ
                            ·
                            ${totals.wins} ПОБЕД
                        </span>

                        <span class="stats-team-card-arrow">
                            ↗
                        </span>
                    </div>
                </button>
            `;
        }).join("");
    }

    function openTeam(id) {
        if (!getTeam(id)) return;

        state.team = id;
        state.tournament = null;
        state.match = null;

        safeRender("Team detail", renderTeamDetail);
        showView("team");
    }

    /* =====================================
       TEAM DETAIL
    ===================================== */

    function renderTeamDetail() {
        const container = $("#team-detail");
        const team = getTeam(state.team);

        if (!container || !team) return;

        const matches = getTeamMatches(team.id);
        const totals = getTeamTotals(matches);

        const tournamentNames = [
            ...new Set(matches.map(match => match.name))
        ];

        container.innerHTML = `
            <div class="stats-heading">
                <span class="stats-eyebrow">
                    TEAM PERFORMANCE / DATABASE
                </span>

                <h1 class="stats-title">
                    ${escapeHTML(team.name)}
                </h1>

                <p class="stats-description">
                    Официальные результаты, турниры
                    и индивидуальные показатели состава
                </p>
            </div>

            <div class="stats-overview">
                ${numberCard("МАТЧИ", totals.matches)}
                ${numberCard("ПОБЕДЫ", totals.wins)}
                ${numberCard("ПОРАЖЕНИЯ", totals.losses)}
                ${numberCard("СЫГРАНО КАРТ", totals.maps)}
            </div>

            <div class="stats-overall-section">
                <h3>ТУРНИРЫ</h3>

                <div class="stats-tournament-list">
                    ${tournamentNames.length
                        ? tournamentNames.map(name => {
                            const tournamentMatches = matches.filter(
                                match => match.name === name
                            );

                            return `
                                <button
                                    class="stats-tournament-card"
                                    data-tournament="${escapeHTML(name)}"
                                    type="button"
                                >
                                    <div>
                                        <h3>${escapeHTML(name)}</h3>

                                        <p>
                                            ${tournamentMatches.length}
                                            МАТЧЕЙ
                                            ·
                                            ${getWinCount(tournamentMatches)}
                                            ПОБЕД
                                        </p>
                                    </div>

                                    <span class="stats-tournament-result">
                                        ↗
                                    </span>
                                </button>
                            `;
                        }).join("")
                        : emptyState(
                            "НЕТ ТУРНИРОВ",
                            "Данные этого состава пока не добавлены."
                        )
                    }
                </div>
            </div>

            <div class="stats-overall-section">
                <h3>ИГРОКИ СОСТАВА</h3>

                ${renderTeamPlayerTable(team, matches)}
            </div>
        `;
    }

    /* =====================================
       TEAM PLAYER TABLE
    ===================================== */

    function renderTeamPlayerTable(team, matches) {
        const names = new Set([
            ...(team.roster || []),
            ...getPlayersFromMaps(matches)
        ]);

        const rows = [...names].map(name => {
            const totals = getPlayerTotals(name, matches);

            return `
                <tr>
                    <td>
                        <span
                            class="stats-player-name"
                            data-player="${escapeHTML(name)}"
                            role="button"
                            tabindex="0"
                        >
                            ${escapeHTML(name)}
                        </span>
                    </td>

                    <td>${format(totals.maps || "—")}</td>
                    <td>${format(totals.kills)}</td>
                    <td>${format(totals.deaths)}</td>
                    <td>${format(totals.assists)}</td>
                    <td>${format(totals.rating)}</td>
                </tr>
            `;
        }).join("");

        return `
            <div class="stats-table-wrap">
                <table class="stats-table">
                    <thead>
                        <tr>
                            <th>ИГРОК</th>
                            <th>КАРТЫ</th>
                            <th>K</th>
                            <th>D</th>
                            <th>A</th>
                            <th>RATING</th>
                        </tr>
                    </thead>

                    <tbody>${rows}</tbody>
                </table>
            </div>
        `;
    }

    /* =====================================
       TOURNAMENT
    ===================================== */

    function openTournament(name) {
        state.tournament = name;

        safeRender(
            "Tournament detail",
            renderTournamentDetail
        );

        showView("tournament");
    }

    function renderTournamentDetail() {
        const container = $("#tournament-detail");
        const team = getTeam(state.team);

        if (!container || !team) return;

        const matches = getTeamMatches(team.id).filter(
            match => match.name === state.tournament
        );

        const totals = getTeamTotals(matches);

        container.innerHTML = `
            <div class="stats-heading">
                <span class="stats-eyebrow">
                    TOURNAMENT / ${escapeHTML(team.name)}
                </span>

                <h1 class="stats-title">
                    ${escapeHTML(state.tournament)}
                </h1>

                <p class="stats-description">
                    История выступлений ${escapeHTML(team.name)}
                </p>
            </div>

            <div class="stats-overview">
                ${numberCard("МАТЧИ", totals.matches)}
                ${numberCard("ПОБЕДЫ", totals.wins)}
                ${numberCard("ПОРАЖЕНИЯ", totals.losses)}
                ${numberCard("СЫГРАНО КАРТ", totals.maps)}
            </div>

            <h2 class="stats-section-title">МАТЧИ</h2>

            <div class="stats-match-list">
                ${matches.length
                    ? matches.map(match =>
                        renderMatchCard(match)
                    ).join("")
                    : emptyState(
                        "НЕТ МАТЧЕЙ",
                        "Матчи турнира пока не добавлены."
                    )
                }
            </div>
        `;
    }

    /* =====================================
       MATCH CARD
    ===================================== */

    function renderMatchCard(match) {
        const resultClass = match.outcome === "win"
            ? "stats-win"
            : match.outcome === "loss"
                ? "stats-loss"
                : "";

        const status = match.outcome === "win"
            ? "ПОБЕДА"
            : match.outcome === "loss"
                ? "ПОРАЖЕНИЕ"
                : "РЕЗУЛЬТАТ";

        return `
            <button
                class="stats-match-card ${resultClass}"
                data-match="${escapeHTML(match.id)}"
                type="button"
            >
                <div class="stats-match-team">
                    <strong>
                        ${escapeHTML(
                            getTeam(match.team)?.name || "Vanguard"
                        )}
                    </strong>

                    <span>VANGUARD ESPORTS</span>
                </div>

                <div>
                    <div class="stats-match-score">
                        ${escapeHTML(match.result)}
                    </div>

                    <div class="stats-match-status">
                        ${status}
                    </div>
                </div>

                <div class="stats-match-team">
                    <strong>
                        ${escapeHTML(match.opponent)}
                    </strong>

                    <span>
                        ${escapeHTML(match.stage || "")}
                    </span>
                </div>
            </button>
        `;
    }

    /* =====================================
       MATCH DETAIL
    ===================================== */

    function openMatch(id) {
        const match = getMatchById(id);

        if (!match) return;

        state.match = id;

        safeRender(
            "Match detail",
            () => renderMatchDetail(match)
        );

        showView("match");
    }

    function renderMatchDetail(match) {
        const container = $("#match-detail");

        if (!container) return;

        const team = getTeam(match.team);
        const maps = getMapList(match);

        const playedMaps = maps.filter(isPlayedMap);
        const technicalMaps = maps.filter(isTechnicalMap);

        const mapsHTML = maps.length
            ? maps.map(map => renderMapCard(map)).join("")
            : emptyState(
                "НЕТ ДАННЫХ ПО КАРТАМ",
                match.note ||
                "Данные по картам пока не добавлены."
            );

        const status = match.outcome === "win"
            ? "ПОБЕДА"
            : match.outcome === "loss"
                ? "ПОРАЖЕНИЕ"
                : "РЕЗУЛЬТАТ";

        container.innerHTML = `
            <div class="stats-match-header">
                <div>
                    <span class="stats-eyebrow">
                        ${escapeHTML(match.name)}
                        /
                        ${escapeHTML(match.stage || "")}
                    </span>

                    <h2>
                        ${escapeHTML(team?.name || "Vanguard")}
                        <span>VS</span>
                        ${escapeHTML(match.opponent)}
                    </h2>

                    <p>${escapeHTML(formatDate(match.date))}</p>

                    <span class="stats-label ${escapeHTML(match.outcome || "")}">
                        ${status}
                    </span>
                </div>

                <div class="stats-match-header-score">
                    ${escapeHTML(match.result)}
                </div>
            </div>

            ${match.technical
                ? `
                    <div class="stats-empty stats-technical-result">
                        <strong>ТЕХНИЧЕСКИЙ РЕЗУЛЬТАТ</strong>

                        <p>
                            ${escapeHTML(
                                match.note ||
                                "Техническое решение организаторов."
                            )}
                        </p>
                    </div>
                `
                : ""
            }

            <div class="stats-overview">
                ${numberCard("КАРТ В СПИСКЕ", maps.length)}
                ${numberCard("СЫГРАНО КАРТ", playedMaps.length)}
                ${numberCard("ТЕХНИЧЕСКИХ КАРТ", technicalMaps.length)}
                ${numberCard("СТАТУС", status)}
            </div>

            <div class="stats-overall-section">
                <h3>КАРТЫ МАТЧА</h3>

                <div class="stats-maps-list">
                    ${mapsHTML}
                </div>
            </div>
        `;

        bindPlayerLinks(container);
    }

    /* =====================================
       MAP CARD
    ===================================== */

    function renderMapCard(map) {
        const image = MAP_IMAGES[map.name];

        const imageStyle = image
            ? `style="--map-image: url('${escapeHTML(image)}')"`
            : "";

        const players = Array.isArray(map.players)
            ? map.players
            : [];

        const technical = isTechnicalMap(map);

        const table = players.length && !technical
            ? `
                <div class="stats-table-wrap">
                    <table class="stats-table">
                        <thead>
                            <tr>
                                <th>ИГРОК</th>
                                <th>K</th>
                                <th>D</th>
                                <th>A</th>
                                <th>RATING</th>
                                <th>ADR</th>
                                <th>KAST</th>
                                <th>HS%</th>
                                <th>IMPACT</th>
                            </tr>
                        </thead>

                        <tbody>
                            ${players.map(player => `
                                <tr>
                                    <td>
                                        <span
                                            class="stats-player-name"
                                            data-player="${escapeHTML(player.name)}"
                                            role="button"
                                            tabindex="0"
                                        >
                                            ${escapeHTML(player.name)}
                                        </span>
                                    </td>

                                    <td>${format(player.kills)}</td>
                                    <td>${format(player.deaths)}</td>
                                    <td>${format(player.assists)}</td>
                                    <td>${format(player.rating)}</td>
                                    <td>${format(player.adr)}</td>
                                    <td>
                                        ${player.kast !== undefined &&
                                          player.kast !== null
                                            ? `${format(player.kast)}%`
                                            : "—"}
                                    </td>
                                    <td>
                                        ${player.hs !== undefined &&
                                          player.hs !== null
                                            ? `${format(player.hs)}%`
                                            : "—"}
                                    </td>
                                    <td>${format(player.impact)}</td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            `
            : emptyState(
                technical
                    ? "ТЕХНИЧЕСКАЯ КАРТА"
                    : "СТАТИСТИКА ОТСУТСТВУЕТ",
                map.note || (
                    technical
                        ? "Карта завершена техническим решением."
                        : "Для этой карты индивидуальные показатели не предоставлены."
                )
            );

        return `
            <article class="stats-map-card">
                <div class="stats-map-visual" ${imageStyle}>
                    <div>
                        <h3>${escapeHTML(map.name)}</h3>

                        <p>
                            ${technical
                                ? "TECHNICAL RESULT"
                                : "MAP PERFORMANCE"}
                        </p>
                    </div>

                    <div class="stats-map-score">
                        ${escapeHTML(map.score)}
                    </div>
                </div>

                <div class="stats-map-content">
                    ${map.mvp
                        ? `
                            <div class="stats-map-mvp">
                                <span>MAP MVP</span>

                                <strong>
                                    ${escapeHTML(map.mvp)}

                                    ${map.mvpRating !== undefined &&
                                      map.mvpRating !== null
                                        ? ` · ${escapeHTML(map.mvpRating)}`
                                        : ""}
                                </strong>
                            </div>
                        `
                        : ""
                    }

                    ${table}
                </div>
            </article>
        `;
    }

    /* =====================================
       OVERALL ORGANIZATION
    ===================================== */

    function renderOverall() {
        const container = $("#overall-detail");

        if (!container) return;

        const totals = getTeamTotals(MATCHES);
        const players = getPlayersFromMaps(MATCHES);

        const technicalMatches = MATCHES.filter(
            match => match.technical
        ).length;

        const bestPlayers = players
            .map(name => ({
                name,
                ...getPlayerTotals(name)
            }))
            .filter(player =>
                player.maps > 0 &&
                player.rating !== "—"
            )
            .sort((a, b) =>
                Number(b.rating) - Number(a.rating)
            );

        container.innerHTML = `
            <div class="stats-heading">
                <span class="stats-eyebrow">
                    VANGUARD / ORGANIZATION DATA
                </span>

                <h1 class="stats-title">
                    ОБЩАЯ СТАТИСТИКА
                </h1>

                <p class="stats-description">
                    Совокупные показатели организации
                    по внесённым матчам
                </p>
            </div>

            <div class="stats-overview">
                ${numberCard("МАТЧИ", totals.matches)}
                ${numberCard("ПОБЕДЫ", totals.wins)}
                ${numberCard("ПОРАЖЕНИЯ", totals.losses)}
                ${numberCard("СЫГРАНО КАРТ", totals.maps)}
            </div>

            <div class="stats-overview">
                ${numberCard("УБИЙСТВА", totals.kills)}
                ${numberCard("СМЕРТИ", totals.deaths)}
                ${numberCard("АССИСТЫ", totals.assists)}
                ${numberCard("ИГРОКИ", players.length)}
            </div>

            <div class="stats-overview">
                ${numberCard("ТЕХНИЧЕСКИЕ МАТЧИ", technicalMatches)}
                ${numberCard("СОСТАВЫ", Object.keys(TEAMS).length)}
            </div>

            <div class="stats-overall-section">
                <h3>ЛУЧШИЕ ПО РЕЙТИНГУ</h3>

                ${bestPlayers.length
                    ? `
                        <div class="stats-table-wrap">
                            <table class="stats-table">
                                <thead>
                                    <tr>
                                        <th>ИГРОК</th>
                                        <th>КАРТЫ</th>
                                        <th>K</th>
                                        <th>D</th>
                                        <th>A</th>
                                        <th>K/D</th>
                                        <th>RATING</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    ${bestPlayers.map(player => `
                                        <tr>
                                            <td>
                                                <span
                                                    class="stats-player-name"
                                                    data-player="${escapeHTML(player.name)}"
                                                    role="button"
                                                    tabindex="0"
                                                >
                                                    ${escapeHTML(player.name)}
                                                </span>
                                            </td>

                                            <td>${player.maps}</td>
                                            <td>${player.kills}</td>
                                            <td>${player.deaths}</td>
                                            <td>${player.assists}</td>
                                            <td>${player.kd}</td>
                                            <td>${player.rating}</td>
                                        </tr>
                                    `).join("")}
                                </tbody>
                            </table>
                        </div>
                    `
                    : emptyState(
                        "НЕТ ДАННЫХ",
                        "Статистика появится после добавления матчей."
                    )
                }
            </div>
        `;

        bindPlayerLinks(container);
    }

    /* =====================================
       PLAYER DATABASE
    ===================================== */

    function getAllPlayerNames() {
        const names = new Set();

        Object.values(TEAMS).forEach(team => {
            (team.roster || []).forEach(name => {
                if (name) names.add(name);
            });
        });

        getPlayersFromMaps(MATCHES).forEach(name => {
            names.add(name);
        });

        return [...names].sort((a, b) =>
            a.localeCompare(b)
        );
    }

    function getPlayerTeams(name) {
        return Object.values(TEAMS)
            .filter(team =>
                (team.roster || []).includes(name)
            )
            .map(team => team.name);
    }

    function renderPlayers() {
        const container = $("#players-detail");

        if (!container) return;

        const players = getAllPlayerNames();

        container.innerHTML = `
            <div class="stats-heading">
                <span class="stats-eyebrow">
                    PLAYER DATABASE / VANGUARD
                </span>

                <h1 class="stats-title">ИГРОКИ</h1>

                <p class="stats-description">
                    Личная статистика игроков по всем матчам,
                    включая исторические выступления и стенд-ины
                </p>
            </div>

            ${players.length
                ? `
                    <div class="stats-player-grid">
                        ${players.map(name => {
                            const totals = getPlayerTotals(name);
                            const teams = getPlayerTeams(name);

                            return `
                                <button
                                    class="stats-player-card"
                                    data-player="${escapeHTML(name)}"
                                    type="button"
                                >
                                    <p>
                                        ${escapeHTML(
                                            teams.join(" / ") ||
                                            "PLAYER HISTORY"
                                        )}
                                    </p>

                                    <h3>${escapeHTML(name)}</h3>

                                    <strong>${escapeHTML(totals.rating)}</strong>

                                    <p>
                                        СРЕДНИЙ RATING
                                        ·
                                        ${totals.maps} КАРТ
                                    </p>
                                </button>
                            `;
                        }).join("")}
                    </div>
                `
                : emptyState(
                    "НЕТ ИГРОКОВ",
                    "Игроки появятся после добавления составов и матчей."
                )
            }
        `;
    }

    /* =====================================
       PLAYER PROFILE
    ===================================== */

    function openPlayer(name) {
        if (!name) return;

        state.player = name;
        state.playerReturnView = state.view === "player"
            ? state.playerReturnView
            : state.view;

        safeRender(
            "Player profile",
            () => renderPlayerProfile(name)
        );

        showView("player");
    }

    function renderPlayerProfile(name) {
        const container = $("#player-detail");

        if (!container) return;

        const totals = getPlayerTotals(name);
        const rows = getPlayerRows(name);
        const teams = getPlayerTeams(name);

        const history = rows.map(row => `
            <tr>
                <td>${escapeHTML(row.tournament)}</td>
                <td>${escapeHTML(row.opponent)}</td>
                <td>${escapeHTML(row.map)}</td>
                <td>${format(row.kills)}</td>
                <td>${format(row.deaths)}</td>
                <td>${format(row.assists)}</td>
                <td>${format(row.rating)}</td>
            </tr>
        `).join("");

        const teamLabel = teams.length
            ? teams.join(" / ")
            : "Исторические выступления";

        container.innerHTML = `
            <div class="stats-heading">
                <span class="stats-eyebrow">
                    PLAYER PERFORMANCE / CAREER
                </span>

                <h1 class="stats-title">
                    ${escapeHTML(name)}
                </h1>

                <p class="stats-description">
                    История индивидуальных выступлений игрока Vanguard Esports
                </p>
            </div>

            <div class="stats-profile">
                <div class="stats-profile-main">
                    <span class="stats-eyebrow">
                        PLAYER PROFILE
                    </span>

                    <h2>${escapeHTML(name)}</h2>

                    <p>${escapeHTML(teamLabel)}</p>
                </div>

                <div class="stats-profile-content">
                    <div class="stats-overview">
                        ${numberCard("МАТЧИ", totals.matches)}
                        ${numberCard("КАРТЫ", totals.maps)}
                        ${numberCard("KILLS", totals.kills)}
                        ${numberCard("DEATHS", totals.deaths)}
                    </div>

                    <div class="stats-overview">
                        ${numberCard("ASSISTS", totals.assists)}
                        ${numberCard("K/D", totals.kd)}
                        ${numberCard("RATING", totals.rating)}
                        ${numberCard("ADR", totals.adr)}
                    </div>

                    <div class="stats-overview">
                        ${numberCard("KAST", totals.kast === "—" ? "—" : `${totals.kast}%`)}
                        ${numberCard("HS%", totals.hs === "—" ? "—" : `${totals.hs}%`)}
                        ${numberCard("IMPACT", totals.impact)}
                    </div>
                </div>
            </div>

            <div class="stats-overall-section">
                <h3>ИСТОРИЯ ВЫСТУПЛЕНИЙ</h3>

                ${rows.length
                    ? `
                        <div class="stats-table-wrap">
                            <table class="stats-table">
                                <thead>
                                    <tr>
                                        <th>ТУРНИР</th>
                                        <th>СОПЕРНИК</th>
                                        <th>КАРТА</th>
                                        <th>K</th>
                                        <th>D</th>
                                        <th>A</th>
                                        <th>RATING</th>
                                    </tr>
                                </thead>

                                <tbody>${history}</tbody>
                            </table>
                        </div>
                    `
                    : emptyState(
                        "ПОКА НЕТ СТАТИСТИКИ",
                        "Индивидуальные показатели игрока ещё не внесены."
                    )
                }
            </div>
        `;
    }

    /* =====================================
       PLAYER LINKS
    ===================================== */

    function bindPlayerLinks(container) {
        $$("[data-player]", container).forEach(element => {
            if (element.dataset.playerBound === "true") return;

            element.dataset.playerBound = "true";

            element.addEventListener("click", event => {
                event.stopPropagation();
                openPlayer(element.dataset.player);
            });

            if (element.tagName !== "BUTTON") {
                element.addEventListener("keydown", event => {
                    if (
                        event.key === "Enter" ||
                        event.key === " "
                    ) {
                        event.preventDefault();
                        event.stopPropagation();

                        openPlayer(element.dataset.player);
                    }
                });
            }
        });
    }

    /* =====================================
       INTRO
    ===================================== */

    function initializeIntro() {
        const intro = $("#statsIntro");
        const enterButton = $("#introEnter");

        if (!intro || !enterButton) {
            document.body.classList.add("stats-entered");
            return;
        }

        enterButton.addEventListener("click", () => {
            document.body.classList.add("stats-entered");
            intro.classList.add("is-hidden");

            showView("home");
        });
    }

    /* =====================================
       FOOTER
    ===================================== */

    function initializeFooter() {
        const year = $("#currentYear");

        if (year) {
            year.textContent = new Date().getFullYear();
        }
    }

    /* =====================================
       GLOBAL EVENT HANDLING
    ===================================== */

    document.addEventListener("click", event => {
        const target = event.target;

        if (!(target instanceof Element)) return;

        /* OPEN SECTION */

        const openButton = target.closest("[data-open]");

        if (openButton) {
            const destination = openButton.dataset.open;

            if (destination === "teams") {
                safeRender("Teams", renderTeams);
                showView("teams");
            }

            if (destination === "overall") {
                safeRender("Overall", renderOverall);
                showView("overall");
            }

            if (destination === "players") {
                safeRender("Players", renderPlayers);
                showView("players");
            }

            return;
        }

        /* BACK BUTTON */

        const backButton = target.closest("[data-back]");

        if (backButton) {
            const destination = backButton.dataset.back;

            if (destination === "teams") {
                safeRender("Teams", renderTeams);
            }

            if (destination === "team") {
                safeRender("Team detail", renderTeamDetail);
            }

            if (destination === "tournament") {
                safeRender(
                    "Tournament detail",
                    renderTournamentDetail
                );
            }

            if (destination === "players") {
                safeRender("Players", renderPlayers);
            }

            showView(destination);
            return;
        }

        /* TEAM */

        const teamButton = target.closest("[data-team]");

        if (teamButton) {
            openTeam(teamButton.dataset.team);
            return;
        }

        /* TOURNAMENT */

        const tournamentButton = target.closest("[data-tournament]");

        if (tournamentButton) {
            openTournament(
                tournamentButton.dataset.tournament
            );
            return;
        }

        /* MATCH */

        const matchButton = target.closest("[data-match]");

        if (matchButton) {
            openMatch(matchButton.dataset.match);
            return;
        }

        /* PLAYER */

        const playerButton = target.closest("[data-player]");

        if (playerButton) {
            openPlayer(playerButton.dataset.player);
        }
    });

    /* =====================================
       INITIALIZATION
    ===================================== */

    function initialize() {
        initializeIntro();
        initializeFooter();

        safeRender("Teams", renderTeams);
        safeRender("Overall", renderOverall);
        safeRender("Players", renderPlayers);

        if ($("#statsIntro")) {
            showView("home");
        } else {
            showView("teams");
        }

        console.log(
            "[VANGUARD] Statistics system initialized."
        );

        console.log(
            `[VANGUARD] ${MATCHES.length} match records loaded.`
        );

        console.log(
            `[VANGUARD] ${Object.keys(TEAMS).length} teams loaded.`
        );

        console.log(
            `[VANGUARD] ${getAllPlayerNames().length} players found.`
        );
    }

    initialize();

})();
