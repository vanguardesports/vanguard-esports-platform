
/* =========================================
   VANGUARD ESPORTS
   STATISTICS ENGINE
========================================= */

(() => {
    "use strict";

    /* =====================================
       DATABASE
    ===================================== */

    const DB = window.VANGUARD_STATISTICS || {};

    if (!window.VANGUARD_STATISTICS) {
        console.error("[VANGUARD] Statistics database not found.");
    }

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
        player: null
    };

    const views = [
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

    const format = value =>
        value === undefined ||
        value === null ||
        value === ""
            ? "—"
            : value;

    const getTeam = id => TEAMS[id] || null;

    const getTeamMatches = id =>
        MATCHES.filter(match => match.team === id);

    const getAllMaps = matches =>
        matches.flatMap(match =>
            (Array.isArray(match.maps) ? match.maps : []).map(map => ({
                ...map,
                matchId: match.id,
                tournament: match.name,
                opponent: match.opponent,
                matchDate: match.date
            }))
        );

    const getPlayersFromMaps = matches => {
        const players = new Set();

        getAllMaps(matches).forEach(map => {
            (Array.isArray(map.players) ? map.players : [])
                .forEach(player => {
                    if (player.name) {
                        players.add(player.name);
                    }
                });
        });

        return [...players];
    };

    const getPlayerMaps = (name, matches = MATCHES) =>
        getAllMaps(matches).filter(map =>
            (map.players || []).some(player => player.name === name)
        );

    const getPlayerRows = (name, matches = MATCHES) =>
        getAllMaps(matches).flatMap(map =>
            (Array.isArray(map.players) ? map.players : [])
                .filter(player => player.name === name)
                .map(player => ({
                    ...player,
                    map: map.name,
                    score: map.score,
                    outcome: map.outcome,
                    opponent: map.opponent,
                    tournament: map.tournament,
                    matchId: map.matchId
                }))
        );

    const sum = (rows, key) =>
        rows.reduce(
            (total, row) => total + (Number(row[key]) || 0),
            0
        );

    const average = (rows, key) => {
        const valid = rows
            .map(row => Number(row[key]))
            .filter(value => Number.isFinite(value));

        if (!valid.length) return "—";

        return (
            valid.reduce((total, value) => total + value, 0) /
            valid.length
        ).toFixed(2);
    };

    const getWinCount = matches =>
        matches.filter(match => match.outcome === "win").length;

    const getLossCount = matches =>
        matches.filter(match => match.outcome === "loss").length;

    const getPlayerTotals = (name, matches = MATCHES) => {
        const rows = getPlayerRows(name, matches);

        return {
            maps: rows.length,
            kills: sum(rows, "kills"),
            deaths: sum(rows, "deaths"),
            assists: sum(rows, "assists"),
            adr: average(rows, "adr"),
            rating: average(rows, "rating"),
            kast: average(rows, "kast"),
            hs: average(rows, "hs"),
            impact: average(rows, "impact")
        };
    };

    const getTeamTotals = matches => {
        const maps = getAllMaps(matches);
        const playerRows = maps.flatMap(map => map.players || []);

        return {
            matches: matches.length,
            wins: getWinCount(matches),
            losses: getLossCount(matches),
            maps: maps.length,
            kills: sum(playerRows, "kills"),
            deaths: sum(playerRows, "deaths"),
            assists: sum(playerRows, "assists"),
            players: new Set(
                playerRows.map(player => player.name).filter(Boolean)
            ).size
        };
    };

    function safeRender(name, callback) {
        try {
            callback();
        } catch (error) {
            console.error(`[VANGUARD] ${name} rendering error:`, error);
        }
    }

    /* =====================================
       VIEW NAVIGATION
    ===================================== */

    const showView = name => {
        if (!views.includes(name)) return;

        state.view = name;

        views.forEach(view => {
            const element = document.getElementById(`stats-${view}`);

            if (element) {
                element.classList.toggle("active", view === name);
            }
        });

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const backTo = name => showView(name);

    /* =====================================
       TEAM SELECTION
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
            const roster = team.roster || [];

            return `
                <button
                    class="stats-team-card"
                    data-team="${escapeHTML(team.id)}"
                    type="button"
                >
                    <span class="stats-team-card-index">
                        ${String(index + 1).padStart(2, "0")} / VANGUARD ESPORTS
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
                            <span>·</span>
                            ${totals.wins} ПОБЕД
                        </span>

                        <span class="stats-team-card-arrow">↗</span>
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
       TEAM OVERVIEW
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
                    Официальные результаты, турниры и индивидуальные показатели состава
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
                                            ${tournamentMatches.length} МАТЧЕЙ
                                            · ${getWinCount(tournamentMatches)} ПОБЕД
                                        </p>
                                    </div>

                                    <span class="stats-tournament-result">↗</span>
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

        bindPlayerLinks(container);
    }

    function numberCard(label, value) {
        return `
            <div class="stats-number-card">
                <span>${escapeHTML(label)}</span>
                <strong>${format(value)}</strong>
            </div>
        `;
    }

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
                        >
                            ${escapeHTML(name)}
                        </span>
                    </td>

                    <td>${totals.maps || "—"}</td>
                    <td>${totals.kills || "—"}</td>
                    <td>${totals.deaths || "—"}</td>
                    <td>${totals.assists || "—"}</td>
                    <td>${totals.rating}</td>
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

        safeRender("Tournament detail", renderTournamentDetail);
        showView("tournament");
    }

    function renderTournamentDetail() {
        const container = $("#tournament-detail");
        const team = getTeam(state.team);

        if (!container || !team) return;

        const matches = getTeamMatches(team.id).filter(
            match => match.name === state.tournament
        );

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
                ${numberCard("МАТЧИ", matches.length)}
                ${numberCard("ПОБЕДЫ", getWinCount(matches))}
                ${numberCard("ПОРАЖЕНИЯ", getLossCount(matches))}
                ${numberCard("ТУРНИР", "—")}
            </div>

            <h2 class="stats-section-title">МАТЧИ</h2>

            <div class="stats-match-list">
                ${matches.length
                    ? matches.map(match => renderMatchCard(match)).join("")
                    : emptyState("НЕТ МАТЧЕЙ", "Матчи турнира пока не добавлены.")
                }
            </div>
        `;
    }

    function renderMatchCard(match) {
        const resultClass = match.outcome === "win"
            ? "stats-win"
            : "stats-loss";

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
                        ${escapeHTML(getTeam(match.team)?.name || "Vanguard")}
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
                    <strong>${escapeHTML(match.opponent)}</strong>
                    <span>${escapeHTML(match.stage || "")}</span>
                </div>
            </button>
        `;
    }

    /* =====================================
       MATCH DETAILS
    ===================================== */

    function openMatch(id) {
        const match = MATCHES.find(item => item.id === id);
        if (!match) return;

        state.match = id;

        safeRender("Match detail", () => renderMatchDetail(match));
        showView("match");
    }

    function renderMatchDetail(match) {
        const container = $("#match-detail");
        if (!container) return;

        const team = getTeam(match.team);
        const maps = Array.isArray(match.maps) ? match.maps : [];

        const mapsHTML = maps.length
            ? maps.map(map => renderMapCard(map)).join("")
            : emptyState(
                "НЕТ ИНДИВИДУАЛЬНОЙ СТАТИСТИКИ",
                match.note || "Данные по картам и игрокам пока отсутствуют."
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
                        ${escapeHTML(match.name)} /
                        ${escapeHTML(match.stage || "")}
                    </span>

                    <h2>
                        ${escapeHTML(team?.name || "Vanguard")}
                        <span>VS</span>
                        ${escapeHTML(match.opponent)}
                    </h2>

                    <p>${escapeHTML(match.date || "Дата не указана")}</p>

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
                    <div class="stats-empty">
                        <strong>ТЕХНИЧЕСКИЙ РЕЗУЛЬТАТ</strong>
                        <p>
                            ${escapeHTML(match.note || "Техническое решение организаторов.")}
                        </p>
                    </div>
                `
                : ""
            }

            <div class="stats-overall-section">
                <h3>КАРТЫ МАТЧА</h3>

                <div class="stats-maps-list">
                    ${mapsHTML}
                </div>
            </div>
        `;

        bindPlayerLinks(container);
    }

    function renderMapCard(map) {
        const image = MAP_IMAGES[map.name];

        const imageStyle = image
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
                                        ${player.kast !== undefined
                                            ? `${player.kast}%`
                                            : "—"}
                                    </td>

                                    <td>
                                        ${player.hs !== undefined
                                            ? `${player.hs}%`
                                            : "—"}
                                    </td>

                                    <td>
                                        ${player.impact !== undefined
                                            ? `${player.impact}%`
                                            : "—"}
                                    </td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            `
            : emptyState(
                map.technical ? "ТЕХНИЧЕСКАЯ КАРТА" : "СТАТИСТИКА ОТСУТСТВУЕТ",
                map.note || (
                    map.technical
                        ? "Карта завершена техническим решением."
                        : "Для этой карты индивидуальные показатели не предоставлены."
                )
            );

        return `
            <article class="stats-map-card">
                <div class="stats-map-visual" ${imageStyle}>
                    <div>
                        <h3>${escapeHTML(map.name)}</h3>
                        <p>MAP PERFORMANCE</p>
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
                                    ${map.mvpRating ? ` · ${escapeHTML(map.mvpRating)}` : ""}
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

        const matches = MATCHES;
        const totals = getTeamTotals(matches);
        const players = getPlayersFromMaps(matches);

        const bestPlayers = players
            .map(name => ({
                name,
                ...getPlayerTotals(name)
            }))
            .filter(player => player.maps > 0)
            .sort((a, b) => {
                const ratingA = Number(a.rating);
                const ratingB = Number(b.rating);

                if (!Number.isFinite(ratingA)) return 1;
                if (!Number.isFinite(ratingB)) return -1;

                return ratingB - ratingA;
            });

        container.innerHTML = `
            <div class="stats-heading">
                <span class="stats-eyebrow">
                    VANGUARD / ORGANIZATION DATA
                </span>

                <h1 class="stats-title">ОБЩАЯ СТАТИСТИКА</h1>

                <p class="stats-description">
                    Совокупные показатели организации по внесённым матчам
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
                                                >
                                                    ${escapeHTML(player.name)}
                                                </span>
                                            </td>

                                            <td>${player.maps}</td>
                                            <td>${player.kills}</td>
                                            <td>${player.deaths}</td>
                                            <td>${player.assists}</td>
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
            (team.roster || []).forEach(name => names.add(name));
        });

        getPlayersFromMaps(MATCHES).forEach(name => {
            names.add(name);
        });

        return [...names].sort((a, b) => a.localeCompare(b));
    }

    function getPlayerTeams(name) {
        return Object.values(TEAMS)
            .filter(team => (team.roster || []).includes(name))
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
                    Личная статистика игроков по всем матчам, включая выступления в качестве стенд-ина
                </p>
            </div>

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
                                ${escapeHTML(teams.join(" / ") || "PLAYER HISTORY")}
                            </p>

                            <h3>${escapeHTML(name)}</h3>

                            <strong>${totals.rating}</strong>

                            <p>
                                СРЕДНИЙ RATING · ${totals.maps} КАРТ
                            </p>
                        </button>
                    `;
                }).join("")}
            </div>
        `;
    }

    /* =====================================
       PLAYER PROFILE
    ===================================== */

    function openPlayer(name) {
        state.player = name;

        safeRender("Player profile", () => renderPlayerProfile(name));
        showView("player");
    }

    function renderPlayerProfile(name) {
        const container = $("#player-detail");
        if (!container) return;

        const totals = getPlayerTotals(name);
        const rows = getPlayerRows(name);
        const teams = getPlayerTeams(name);

        const matchIds = [
            ...new Set(rows.map(row => row.matchId).filter(Boolean))
        ];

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
                    <span class="stats-eyebrow">PLAYER PROFILE</span>

                    <h2>${escapeHTML(name)}</h2>

                    <p>
                        ${escapeHTML(teams.join(" / ") || "Исторические выступления")}
                    </p>
                </div>

                <div class="stats-profile-content">
                    <div class="stats-overview">
                        ${numberCard("МАТЧИ", matchIds.length)}
                        ${numberCard("КАРТЫ", totals.maps)}
                        ${numberCard("KILLS", totals.kills)}
                        ${numberCard("DEATHS", totals.deaths)}
                    </div>

                    <div class="stats-overview">
                        ${numberCard("ASSISTS", totals.assists)}
                        ${numberCard("RATING", totals.rating)}
                        ${numberCard("ADR", totals.adr)}

                        ${numberCard(
                            "K/D",
                            totals.deaths
                                ? (totals.kills / totals.deaths).toFixed(2)
                                : "—"
                        )}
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
       PLAYER LINKS
    ===================================== */

    function bindPlayerLinks(container) {
        $$("[data-player]", container).forEach(element => {
            element.addEventListener("click", event => {
                event.stopPropagation();
                openPlayer(element.dataset.player);
            });
        });
    }

    /* =====================================
       INTRO SCREEN
    ===================================== */

    function initializeIntro() {
        const intro = $("#statsIntro");
        const enterButton = $("#introEnter");

        if (!intro || !enterButton) return;

        enterButton.addEventListener("click", () => {
            document.body.classList.add("stats-entered");
            intro.classList.add("is-hidden");

            safeRender("Teams", renderTeams);
            showView("teams");
        });
    }

    /* =====================================
       EVENT HANDLING
    ===================================== */

    document.addEventListener("click", event => {
        const target = event.target;

        if (!(target instanceof Element)) return;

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

        const backButton = target.closest("[data-back]");

        if (backButton) {
            backTo(backButton.dataset.back);
            return;
        }

        const teamButton = target.closest("[data-team]");

        if (teamButton) {
            openTeam(teamButton.dataset.team);
            return;
        }

        const tournamentButton = target.closest("[data-tournament]");

        if (tournamentButton) {
            openTournament(tournamentButton.dataset.tournament);
            return;
        }

        const matchButton = target.closest("[data-match]");

        if (matchButton) {
            openMatch(matchButton.dataset.match);
            return;
        }

        const playerButton = target.closest("[data-player]");

        if (playerButton) {
            openPlayer(playerButton.dataset.player);
        }
    });

    /* =====================================
       INITIALIZATION
    ===================================== */

    function initialize() {
        // Сначала подключаем заставку и навигацию.
        // Ошибки отрисовки не смогут заблокировать кнопку входа.
        initializeIntro();

        // Каждый раздел запускается независимо.
        safeRender("Teams", renderTeams);
        safeRender("Overall", renderOverall);
        safeRender("Players", renderPlayers);

        if (!$("#statsIntro")) {
            document.body.classList.add("stats-entered");
            showView("teams");
        } else {
            showView("home");
        }

        console.log("[VANGUARD] Statistics system initialized.");
        console.log(`[VANGUARD] ${MATCHES.length} match records loaded.`);
        console.log(`[VANGUARD] ${Object.keys(TEAMS).length} teams loaded.`);
        console.log(`[VANGUARD] ${getAllPlayerNames().length} players found.`);
    }

    initialize();

})();
