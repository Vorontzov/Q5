// Pop Patterns - Contemporary popular music progressions

export const popPatterns = {
    basic: [
        { 
            name: "I-V-vi-IV (Axis Progression)", 
            pattern: ["I", "V", "vi", "IV"], 
            category: "pop",
            description: "The most common pop progression"
        },
        { 
            name: "vi-IV-I-V", 
            pattern: ["vi", "IV", "I", "V"], 
            category: "pop",
            description: "Relative minor starting variation"
        },
        { 
            name: "I-vi-IV-V (50s Progression)", 
            pattern: ["I", "vi", "IV", "V"], 
            category: "pop",
            description: "Classic doo-wop progression"
        },
        { 
            name: "vi-ii-IV-V", 
            pattern: ["vi", "ii", "IV", "V"], 
            category: "pop",
            description: "Pop progression with supertonic"
        }
    ],

    contemporary: [
        { 
            name: "I-bVII-IV-I", 
            pattern: ["I", "bVII", "IV", "I"], 
            category: "pop",
            style: "contemporary",
            description: "Modern pop with subtonic"
        },
        { 
            name: "vi-bVII-I", 
            pattern: ["vi", "bVII", "I"], 
            category: "pop",
            style: "contemporary",
            description: "Three-chord contemporary progression"
        },
        { 
            name: "I-iii-vi-IV", 
            pattern: ["I", "iii", "vi", "IV"], 
            category: "pop",
            style: "contemporary",
            description: "Pop progression with mediant"
        }
    ],

    ballad: [
        { 
            name: "I-V-vi-iii-IV-I-IV-V", 
            pattern: ["I", "V", "vi", "iii", "IV", "I", "IV", "V"], 
            category: "pop",
            style: "ballad",
            description: "Extended pop ballad progression"
        },
        { 
            name: "vi-V-IV-V", 
            pattern: ["vi", "V", "IV", "V"], 
            category: "pop",
            style: "ballad",
            description: "Emotional pop ballad progression"
        }
    ],

    dance: [
        { 
            name: "EDM Drop", 
            pattern: ["vi", "IV", "I", "V"], 
            category: "pop",
            style: "edm",
            description: "Electronic dance music drop progression"
        },
        { 
            name: "House Progression", 
            pattern: ["vi", "ii", "V", "I"], 
            category: "pop",
            style: "house",
            description: "Common house music progression"
        }
    ]
};