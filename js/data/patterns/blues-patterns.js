// Blues Patterns - Traditional and contemporary blues progressions

export const bluesPatterns = {
    twelve_bar: [
        { 
            name: "Basic 12-Bar Blues", 
            pattern: ["I7", "I7", "I7", "I7", "IV7", "IV7", "I7", "I7", "V7", "IV7", "I7", "V7"], 
            category: "blues",
            description: "The foundational 12-bar blues form"
        },
        { 
            name: "Quick Four Blues", 
            pattern: ["I7", "IV7", "I7", "I7", "IV7", "IV7", "I7", "I7", "V7", "IV7", "I7", "V7"], 
            category: "blues",
            description: "12-bar blues with early IV chord"
        },
        { 
            name: "Jazz Blues", 
            pattern: ["I7", "vi7", "ii7", "V7", "IV7", "IV7", "I7", "vi7", "ii7", "V7", "I7", "V7"], 
            category: "blues",
            style: "jazz",
            description: "12-bar blues with jazz substitutions"
        }
    ],

    eight_bar: [
        { 
            name: "8-Bar Blues", 
            pattern: ["I7", "I7", "IV7", "I7", "V7", "IV7", "I7", "V7"], 
            category: "blues",
            description: "Compact 8-bar blues form"
        }
    ],

    minor: [
        { 
            name: "Minor Blues", 
            pattern: ["i7", "i7", "i7", "i7", "iv7", "iv7", "i7", "i7", "V7", "iv7", "i7", "V7"], 
            category: "blues",
            mode: "minor",
            description: "12-bar blues in minor key"
        }
    ],

    turnarounds: [
        { 
            name: "Blues Turnaround 1", 
            pattern: ["I7", "vi7", "ii7", "V7"], 
            category: "blues",
            description: "Common blues turnaround"
        },
        { 
            name: "Blues Turnaround 2", 
            pattern: ["I7", "VI7", "ii7", "V7"], 
            category: "blues",
            description: "Blues turnaround with secondary dominant"
        },
        { 
            name: "Chromatic Turnaround", 
            pattern: ["I7", "I#dim7", "ii7", "V7"], 
            category: "blues",
            description: "Blues turnaround with chromatic passing chord"
        }
    ]
};