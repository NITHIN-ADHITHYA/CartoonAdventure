// ==========================================
// HEROES UNITED - WORLD LEVEL DATA
// ==========================================

window.levelData = {

    worldWidth: 20000,

    regions: [

        {
            name: "VOLCANO",
            start: 0,
            end: 4000,
            theme: "volcano"
        },

        {
            name: "FOREST",
            start: 4000,
            end: 8000,
            theme: "forest"
        },

        {
            name: "ANCIENT RUINS",
            start: 8000,
            end: 12000,
            theme: "ruins"
        },

        {
            name: "DESERT",
            start: 12000,
            end: 16000,
            theme: "desert"
        },

        {
            name: "SHADOW FOREST",
            start: 16000,
            end: 20000,
            theme: "shadow"
        }

    ],

    // OBSTACLE DATA
    // yOffset is measured from the bottom of the canvas.

    obstacles: [

        // VOLCANO
        { x: 500, width: 65, height: 35, yOffset: 80, type: "lavaRock" },
        { x: 1700, width: 75, height: 45, yOffset: 80, type: "lavaRock" },
        { x: 3200, width: 80, height: 40, yOffset: 80, type: "lavaRock" },

        // FOREST
        { x: 4150, width: 45, height: 55, yOffset: 80, type: "treeStump" },
        { x: 5200, width: 55, height: 65, yOffset: 80, type: "treeStump" },
        { x: 6400, width: 50, height: 60, yOffset: 80, type: "treeStump" },

        // ANCIENT RUINS
        { x: 8100, width: 65, height: 45, yOffset: 80, type: "stoneTrap" },
        { x: 9250, width: 70, height: 50, yOffset: 80, type: "stoneTrap" },
        { x: 9900, width: 60, height: 45, yOffset: 80, type: "stoneTrap" },

        // DESERT
        { x: 15650, width: 40, height: 65, yOffset: 80, type: "cactus" },
        { x: 12100, width: 45, height: 75, yOffset: 80, type: "cactus" },
        { x: 13400, width: 40, height: 65, yOffset: 80, type: "cactus" },

        // SHADOW FOREST
        { x: 16500, width: 60, height: 65, yOffset: 80, type: "darkCrystal" },
        { x: 17700, width: 65, height: 75, yOffset: 80, type: "darkCrystal" },
        { x: 18850, width: 70, height: 80, yOffset: 80, type: "darkCrystal" }

    ]

};