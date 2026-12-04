
/* =========================================
   VANGUARD ESPORTS
   STATISTICS DATABASE
   Updated: 2026-12-05
========================================= */

window.VANGUARD_STATISTICS = {

    teams: {
        academy: {
            id: "academy",
            name: "Vanguard Academy",
            roster: [
                "l1nex",
                "rodyaipoteka",
                "QweeZ",
                "LunarX",
                "ShArikS"
            ]
        },

        united: {
            id: "united",
            name: "Vanguard United",
            roster: [
                "Vanil4k",
                "hardp0wer",
                "Hatr1",
                "Bloodik",
                "m1racle"
            ]
        },

        main: {
            id: "main",
            name: "Vanguard Main",
            roster: [
                "eerrrr",
                "marszak",
                "Bonus_0",
                "Katanafire",
                "dansik1"
            ]
        },

        junior: {
            id: "junior",
            name: "Vanguard Junior",
            roster: [
                "Sirovim",
                "Hhaakyyyuuu",
                "Marcelinex00",
                "dark3n"
            ]
        }
    },

    tournaments: [

        /* =====================================
           ACADEMY — NLK LEAGUE
        ===================================== */

        {
            id: "academy-nlk-1",
            team: "academy",
            name: "NLK League",
            stage: "1/8 финала",
            date: "2026-11",
            opponent: "FGS Academy",
            result: "2:0",
            outcome: "win",

            maps: [
                {
                    name: "Ancient",
                    score: "13:1",
                    outcome: "win",
                    mvp: "rodyaipoteka",

                    players: [
                        {
                            name: "l1nex",
                            kills: 9,
                            deaths: 3,
                            assists: 6,
                            adr: 66,
                            hs: 56
                        },
                        {
                            name: "ShArikS",
                            kills: 13,
                            deaths: 7,
                            assists: 3,
                            adr: 85,
                            hs: 38
                        },
                        {
                            name: "rodyaipoteka",
                            kills: 18,
                            deaths: 4,
                            assists: 4,
                            adr: 140,
                            hs: 33
                        },
                        {
                            name: "QweeZ",
                            kills: 20,
                            deaths: 2,
                            assists: 3,
                            adr: 122,
                            hs: 35
                        },
                        {
                            name: "dark3n",
                            kills: 7,
                            deaths: 9,
                            assists: 7,
                            adr: 62,
                            hs: 43
                        }
                    ]
                },

                {
                    name: "Mirage",
                    score: "ТП",
                    outcome: "win",
                    technical: true,
                    note: "Техническая победа Vanguard Academy",
                    players: []
                }
            ]
        },

        {
            id: "academy-nlk-2",
            team: "academy",
            name: "NLK League",
            stage: "1/4 финала",
            date: "2026-11",
            opponent: "Veil Team",
            result: "0:2",
            outcome: "loss",

            maps: [
                {
                    name: "Nuke",
                    score: "5:13",
                    outcome: "loss",

                    players: [
                        {
                            name: "rodyaipoteka",
                            kills: 13,
                            deaths: 15,
                            assists: 2,
                            rating: 0.95,
                            adr: 66,
                            kast: 67,
                            hs: 46,
                            impact: 30
                        },
                        {
                            name: "l1nex",
                            kills: 9,
                            deaths: 15,
                            assists: 2,
                            rating: 0.71,
                            adr: 65,
                            kast: 61,
                            hs: 78,
                            impact: 18
                        },
                        {
                            name: "ShArikS",
                            kills: 11,
                            deaths: 17,
                            assists: 1,
                            rating: 0.65,
                            adr: 60,
                            kast: 50,
                            hs: 73,
                            impact: 24
                        },
                        {
                            name: "dark3n",
                            kills: 8,
                            deaths: 15,
                            assists: 3,
                            rating: 0.64,
                            adr: 67,
                            kast: 56,
                            hs: 63,
                            impact: 16
                        },
                        {
                            name: "LunariX",
                            kills: 7,
                            deaths: 17,
                            assists: 3,
                            rating: 0.42,
                            adr: 45,
                            kast: 50,
                            hs: 71,
                            impact: 13
                        }
                    ]
                },

                {
                    name: "Anubis",
                    score: "8:13",
                    outcome: "loss",
                    mvp: "l1nex",
                    mvpRating: 1.51,

                    players: [
                        {
                            name: "l1nex",
                            kills: 21,
                            deaths: 13,
                            assists: 4,
                            rating: 1.51
                        },
                        {
                            name: "rodyaipoteka",
                            kills: 14,
                            deaths: 19,
                            assists: 4
                        },
                        {
                            name: "LunariX",
                            kills: 12,
                            deaths: 16,
                            assists: 4
                        },
                        {
                            name: "ShArikS",
                            kills: 12,
                            deaths: 16,
                            assists: 6
                        },
                        {
                            name: "dark3n",
                            kills: 9,
                            deaths: 18,
                            assists: 4
                        }
                    ]
                }
            ]
        },

        /* =====================================
           ACADEMY — EGX LEAGUE
        ===================================== */

        {
            id: "academy-egx-1",
            team: "academy",
            name: "EGX League",
            stage: "1/4 финала",
            date: "2026-11-30",
            opponent: "Nex. Team",
            result: "2:0",
            outcome: "win",
            technical: true,
            note: "Техническая победа Vanguard Academy",
            maps: []
        },

        {
            id: "academy-egx-2",
            team: "academy",
            name: "EGX League",
            stage: "1/2 финала",
            date: "2026-12-01",
            opponent: "NightSpire",
            result: "2:0",
            outcome: "win",
            technical: true,
            note: "Техническая победа Vanguard Academy",
            maps: []
        },

        /* =====================================
           ACADEMY — EGX LEAGUE
           GRAND FINAL — CHAMPIONS
        ===================================== */

        {
            id: "academy-egx-3",
            team: "academy",
            name: "EGX League",
            stage: "Финал",
            date: "2026-12-04",
            opponent: "DropDead",
            result: "3:0",
            outcome: "win",
            champion: true,

            note: "Vanguard Academy стала чемпионом EGX League. Команда заранее разобрала демо DropDead против Vanguard United и подготовила veto.",

            veto: {
                banned: ["Inferno"],
                picked: ["Ancient", "Dust2", "Anubis"],
                remaining: ["Nuke", "Mirage"],
                note: "Nuke оставался комфортным запасным пиком Vanguard Academy, Mirage — резервной решающей картой."
            },

            maps: [

                /* ANCIENT — 13:5 */

                {
                    name: "Ancient",
                    score: "13:5",
                    outcome: "win",
                    mvp: "rodyaipoteka",
                    mvpRating: 1.89,

                    players: [
                        {
                            name: "rodyaipoteka",
                            kills: 21,
                            deaths: 9,
                            assists: 4,
                            rating: 1.89,
                            adr: 103,
                            kast: 100,
                            hs: 33,
                            impact: 27
                        },
                        {
                            name: "LunarX",
                            kills: 19,
                            deaths: 11,
                            assists: 4,
                            rating: 1.72,
                            adr: 115,
                            kast: 94,
                            hs: 47,
                            impact: 24
                        },
                        {
                            name: "QweeZ",
                            kills: 17,
                            deaths: 11,
                            assists: 6,
                            rating: 1.48,
                            adr: 101,
                            kast: 78,
                            hs: 35,
                            impact: 22
                        },
                        {
                            name: "Whyallmute",
                            kills: 12,
                            deaths: 12,
                            assists: 5,
                            rating: 1.16,
                            adr: 76,
                            kast: 83,
                            hs: 67,
                            impact: 14
                        },
                        {
                            name: "l1nex",
                            kills: 11,
                            deaths: 16,
                            assists: 5,
                            rating: 0.74,
                            adr: 58,
                            kast: 56,
                            hs: 64,
                            impact: 13
                        }
                    ]
                },

                /* DUST2 — 16:12 — OVERTIME */

                {
                    name: "Dust2",
                    score: "16:12",
                    outcome: "win",
                    overtime: true,
                    mvp: "LunarX",
                    mvpRating: 1.61,

                    players: [
                        {
                            name: "LunarX",
                            kills: 27,
                            deaths: 19,
                            assists: 12,
                            rating: 1.61,
                            adr: 121,
                            kast: 89,
                            hs: 52,
                            impact: 25
                        },
                        {
                            name: "Whyallmute",
                            kills: 30,
                            deaths: 22,
                            assists: 6,
                            rating: 1.52,
                            adr: 95,
                            kast: 86,
                            hs: 43,
                            impact: 27
                        },
                        {
                            name: "rodyaipoteka",
                            kills: 23,
                            deaths: 21,
                            assists: 7,
                            rating: 1.23,
                            adr: 82,
                            kast: 79,
                            hs: 17,
                            impact: 20
                        },
                        {
                            name: "l1nex",
                            kills: 17,
                            deaths: 20,
                            assists: 6,
                            rating: 1.01,
                            adr: 65,
                            kast: 79,
                            hs: 47,
                            impact: 14
                        },
                        {
                            name: "QweeZ",
                            kills: 17,
                            deaths: 21,
                            assists: 7,
                            rating: 0.87,
                            adr: 60,
                            kast: 64,
                            hs: 18,
                            impact: 14
                        }
                    ]
                },

                /* ANUBIS — 13:6 */

                {
                    name: "Anubis",
                    score: "13:6",
                    outcome: "win",
                    mvp: "rodyaipoteka",
                    mvpRating: 1.77,

                    players: [
                        {
                            name: "rodyaipoteka",
                            kills: 23,
                            deaths: 11,
                            assists: 3,
                            rating: 1.77,
                            adr: 108,
                            kast: 84,
                            hs: 13,
                            impact: 31
                        },
                        {
                            name: "Whyallmute",
                            kills: 17,
                            deaths: 11,
                            assists: 6,
                            rating: 1.45,
                            adr: 86,
                            kast: 84,
                            hs: 71,
                            impact: 22
                        },
                        {
                            name: "QweeZ",
                            kills: 18,
                            deaths: 15,
                            assists: 4,
                            rating: 1.37,
                            adr: 108,
                            kast: 74,
                            hs: 56,
                            impact: 23
                        },
                        {
                            name: "LunarX",
                            kills: 11,
                            deaths: 13,
                            assists: 4,
                            rating: 0.99,
                            adr: 62,
                            kast: 79,
                            hs: 45,
                            impact: 13
                        },
                        {
                            name: "m1racle",
                            kills: 10,
                            deaths: 13,
                            assists: 4,
                            rating: 0.91,
                            adr: 61,
                            kast: 74,
                            hs: 70,
                            impact: 11
                        }
                    ]
                }
            ]
        },

        /* =====================================
           UNITED — NLK LEAGUE
        ===================================== */

        {
            id: "united-nlk-1",
            team: "united",
            name: "NLK League",
            stage: "1/8 финала",
            date: "2026-11",
            opponent: "Veil Team",
            result: "0:2",
            outcome: "loss",

            maps: [
                {
                    name: "Cache",
                    score: "7:13",
                    outcome: "loss",
                    players: []
                },
                {
                    name: "Anubis",
                    score: "4:13",
                    outcome: "loss",
                    players: []
                }
            ]
        },

        /* =====================================
           UNITED — EGX LEAGUE
        ===================================== */

        {
            id: "united-egx-1",
            team: "united",
            name: "EGX League",
            stage: "1/4 финала",
            date: "2026-11-29",
            opponent: "ONYX",
            result: "2:1",
            outcome: "win",

            maps: [
                {
                    name: "Cache",
                    score: "13:8",
                    outcome: "win",
                    mvp: "Sos1ska",
                    mvpRating: 1.52,

                    players: [
                        {
                            name: "Sos1ska",
                            kills: 21,
                            deaths: 15,
                            assists: 4,
                            rating: 1.52,
                            adr: 101,
                            kast: 86,
                            hs: 48,
                            impact: 28
                        },
                        {
                            name: "Bloodik",
                            kills: 18,
                            deaths: 13,
                            assists: 3,
                            rating: 1.40,
                            adr: 88,
                            kast: 86,
                            hs: 83,
                            impact: 23
                        },
                        {
                            name: "m1racle",
                            kills: 15,
                            deaths: 12,
                            assists: 3,
                            rating: 1.27,
                            adr: 80,
                            kast: 86,
                            hs: 33,
                            impact: 18
                        },
                        {
                            name: "hardp0wer",
                            kills: 16,
                            deaths: 13,
                            assists: 1,
                            rating: 1.15,
                            adr: 73,
                            kast: 71,
                            hs: 56,
                            impact: 19
                        },
                        {
                            name: "Hatr1",
                            kills: 10,
                            deaths: 17,
                            assists: 7,
                            rating: 0.84,
                            adr: 65,
                            kast: 76,
                            hs: 80,
                            impact: 12
                        }
                    ]
                },

                {
                    name: "Nuke",
                    score: "8:13",
                    outcome: "loss",
                    mvp: "hardp0wer",
                    mvpRating: 1.98,

                    players: [
                        {
                            name: "hardp0wer",
                            kills: 30,
                            deaths: 13,
                            assists: 4,
                            rating: 1.98,
                            adr: 127,
                            kast: 81,
                            hs: 53,
                            impact: 48
                        },
                        {
                            name: "Sos1ska",
                            kills: 15,
                            deaths: 18,
                            assists: 0,
                            rating: 0.92,
                            adr: 78,
                            kast: 62,
                            hs: 40,
                            impact: 20
                        },
                        {
                            name: "Sirovim",
                            kills: 14,
                            deaths: 18,
                            assists: 5,
                            rating: 0.92,
                            adr: 82,
                            kast: 62,
                            hs: 57,
                            impact: 20
                        },
                        {
                            name: "Bloodik",
                            kills: 9,
                            deaths: 19,
                            assists: 6,
                            rating: 0.69,
                            adr: 62,
                            kast: 71,
                            hs: 44,
                            impact: 11
                        },
                        {
                            name: "m1racle",
                            kills: 4,
                            deaths: 6,
                            assists: 2,
                            rating: 0.29,
                            adr: 21,
                            kast: 19,
                            hs: 100,
                            impact: 1
                        }
                    ]
                },

                {
                    name: "Mirage",
                    score: "13:5",
                    outcome: "win",
                    mvp: "hardp0wer",
                    mvpRating: 1.80,

                    players: [
                        {
                            name: "hardp0wer",
                            kills: 19,
                            deaths: 11,
                            assists: 8,
                            rating: 1.80,
                            adr: 118,
                            kast: 100,
                            hs: 36,
                            impact: 38
                        },
                        {
                            name: "Sos1ska",
                            kills: 19,
                            deaths: 11,
                            assists: 4,
                            rating: 1.58,
                            adr: 105,
                            kast: 78,
                            hs: 53,
                            impact: 28
                        },
                        {
                            name: "l1nex",
                            kills: 18,
                            deaths: 15,
                            assists: 6,
                            rating: 1.42,
                            adr: 106,
                            kast: 78,
                            hs: 44,
                            impact: 22
                        },
                        {
                            name: "Sirovim",
                            kills: 14,
                            deaths: 12,
                            assists: 6,
                            rating: 1.30,
                            adr: 89,
                            kast: 83,
                            hs: 44,
                            impact: 17
                        },
                        {
                            name: "Bloodik",
                            kills: 9,
                            deaths: 10,
                            assists: 2,
                            rating: 0.89,
                            adr: 36,
                            kast: 78,
                            hs: 50,
                            impact: 7
                        }
                    ]
                }
            ]
        },

        /* =====================================
           UNITED — EGX LEAGUE
           SEMIFINAL: DROPDEAD
        ===================================== */

        {
            id: "united-egx-2",
            team: "united",
            name: "EGX League",
            stage: "1/2 финала",
            date: "2026-12-02",
            opponent: "DropDead",
            result: "0:2",
            outcome: "loss",

            maps: [
                {
                    name: "Ancient",
                    score: "3:13",
                    outcome: "loss",

                    players: [
                        {
                            name: "m1racle",
                            kills: 15,
                            deaths: 11,
                            assists: 3,
                            rating: 1.42,
                            adr: 110,
                            kast: 75,
                            hs: 53,
                            impact: 36
                        },
                        {
                            name: "rodyaipoteka",
                            kills: 12,
                            deaths: 13,
                            assists: 4,
                            rating: 1.17,
                            adr: 87,
                            kast: 81,
                            hs: 67,
                            impact: 28
                        },
                        {
                            name: "Sos1ska",
                            kills: 10,
                            deaths: 14,
                            assists: 5,
                            rating: 0.92,
                            adr: 65,
                            kast: 75,
                            hs: 20,
                            impact: 22
                        },
                        {
                            name: "Hatr1",
                            kills: 8,
                            deaths: 12,
                            assists: 1,
                            rating: 0.70,
                            adr: 43,
                            kast: 63,
                            hs: 63,
                            impact: 14
                        },
                        {
                            name: "Vanil4k",
                            kills: 2,
                            deaths: 13,
                            assists: 2,
                            rating: 0.12,
                            adr: 21,
                            kast: 38,
                            hs: 0,
                            impact: 0
                        }
                    ]
                },

                {
                    name: "Nuke",
                    score: "10:13",
                    outcome: "loss",
                    mvp: "m1racle",
                    mvpRating: 1.69,

                    players: [
                        {
                            name: "m1racle",
                            kills: 26,
                            deaths: 14,
                            assists: 3,
                            rating: 1.69,
                            adr: 111,
                            kast: 83,
                            hs: 62,
                            impact: 38
                        },
                        {
                            name: "Sos1ska",
                            kills: 20,
                            deaths: 17,
                            assists: 5,
                            rating: 1.23,
                            adr: 88,
                            kast: 70,
                            hs: 45,
                            impact: 28
                        },
                        {
                            name: "Vanil4k",
                            kills: 13,
                            deaths: 18,
                            assists: 5,
                            rating: 0.91,
                            adr: 68,
                            kast: 74,
                            hs: 38,
                            impact: 16
                        },
                        {
                            name: "rodyaipoteka",
                            kills: 9,
                            deaths: 10,
                            assists: 1,
                            rating: 0.59,
                            adr: 33,
                            kast: 43,
                            hs: 56,
                            impact: 8
                        },
                        {
                            name: "Hatr1",
                            kills: 9,
                            deaths: 23,
                            assists: 5,
                            rating: 0.49,
                            adr: 58,
                            kast: 57,
                            hs: 44,
                            impact: 9
                        }
                    ]
                }
            ]
        }
    ],

    /* =====================================
       UPCOMING MATCHES
    ===================================== */

    upcomingMatches: [
        {
            id: "united-muncia-2026-12-05",
            team: "united",
            opponent: "MUNCIA TEAM",
            tournament: "EGX League",
            date: "2026-12-05",
            time: null,
            stage: null,
            status: "upcoming"
        }
    ],

    /* =====================================
       MAP IMAGES
    ===================================== */

    mapImages: {
        Ancient: "assets/images/maps/ancient.jpg",
        Dust2: "assets/images/maps/dust2.jpg",
        Mirage: "assets/images/maps/mirage.jpg",
        Nuke: "assets/images/maps/nuke.jpg",
        Anubis: "assets/images/maps/anubis.jpg",
        Cache: "assets/images/maps/cache.jpg"
    }

};
