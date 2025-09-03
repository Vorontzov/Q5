// Classical Patterns - Traditional classical music progressions

export const classicalPatterns = {
    sequences: [
        { 
            name: "Pachelbel's Canon", 
            pattern: ["I", "V", "vi", "iii", "IV", "I", "IV", "V"], 
            category: "classical",
            description: "Famous baroque ground bass pattern"
        },
        { 
            name: "Romanesca", 
            pattern: ["I", "V", "vi", "III", "IV", "I", "V", "I"], 
            category: "classical",
            description: "Renaissance and baroque ground bass"
        },
        { 
            name: "La Folia", 
            pattern: ["i", "V", "i", "bVII", "III", "bVII", "i", "V", "i"], 
            category: "classical",
            description: "Famous baroque ground bass in minor"
        },
        { 
            name: "Passamezzo Antico", 
            pattern: ["i", "bVII", "i", "V", "III", "bVII", "i", "V", "i"], 
            category: "classical",
            description: "Renaissance dance pattern in minor"
        },
        { 
            name: "Passamezzo Moderno", 
            pattern: ["I", "IV", "I", "V", "I", "IV", "I", "V", "I"], 
            category: "classical",
            description: "Renaissance dance pattern in major"
        }
    ],

    baroque: [
        { 
            name: "Circle of Fifths Sequence", 
            pattern: ["I", "IV", "vii°", "iii", "vi", "ii", "V", "I"], 
            category: "classical",
            period: "baroque",
            description: "Complete diatonic circle of fifths"
        },
        { 
            name: "Falling Thirds Sequence", 
            pattern: ["I", "vi", "IV", "ii", "vii°", "V", "I"], 
            category: "classical", 
            period: "baroque",
            description: "Descending sequence by thirds"
        },
        { 
            name: "Ascending 5-6 Sequence", 
            pattern: ["I", "ii6", "iii", "IV6", "V", "vi6", "vii°", "I"], 
            category: "classical",
            period: "baroque",
            description: "Ascending sequence with alternating triads and first inversions"
        }
    ],

    classical_period: [
        { 
            name: "Alberti Bass Pattern", 
            pattern: ["I", "V6/4", "I6", "V"], 
            category: "classical",
            period: "classical",
            description: "Common classical period accompaniment pattern"
        },
        { 
            name: "Mozart Cadence", 
            pattern: ["I", "IV", "I6/4", "V7", "I"], 
            category: "classical",
            period: "classical",
            description: "Typical Mozart cadential formula"
        },
        { 
            name: "Classical Deceptive", 
            pattern: ["I", "IV", "V", "vi", "ii", "V", "I"], 
            category: "classical",
            period: "classical",
            description: "Classical period deceptive resolution pattern"
        }
    ]
};