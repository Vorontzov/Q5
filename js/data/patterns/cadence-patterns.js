// Cadence Patterns - Common cadential progressions
// Fundamental harmonic cadences across all styles

export const cadencePatterns = {
    authentic: [
        { 
            name: "Perfect Authentic Cadence", 
            pattern: ["V", "I"], 
            category: "cadence", 
            strength: "strong",
            description: "The strongest resolution in tonal harmony"
        },
        { 
            name: "Imperfect Authentic Cadence", 
            pattern: ["V", "I6"], 
            category: "cadence", 
            strength: "medium",
            description: "V-I with tonic in first inversion"
        },
        { 
            name: "Dominant 7th PAC", 
            pattern: ["V7", "I"], 
            category: "cadence", 
            strength: "strong",
            description: "Perfect authentic cadence with dominant 7th"
        }
    ],
    
    plagal: [
        { 
            name: "Plagal Cadence", 
            pattern: ["IV", "I"], 
            category: "cadence", 
            strength: "medium",
            description: "The 'Amen' cadence, subdominant to tonic"
        },
        { 
            name: "Minor Plagal", 
            pattern: ["iv", "I"], 
            category: "cadence", 
            strength: "medium",
            description: "Plagal cadence with minor subdominant"
        },
        { 
            name: "Extended Plagal", 
            pattern: ["bVII", "IV", "I"], 
            category: "cadence", 
            strength: "medium",
            description: "Plagal cadence with subtonic approach"
        }
    ],
    
    half: [
        { 
            name: "Half Cadence", 
            pattern: ["I", "V"], 
            category: "cadence", 
            strength: "weak",
            description: "Inconclusive cadence ending on dominant"
        },
        { 
            name: "ii-V Half Cadence", 
            pattern: ["ii", "V"], 
            category: "cadence", 
            strength: "weak",
            description: "Half cadence with subdominant preparation"
        },
        { 
            name: "Phrygian Half Cadence", 
            pattern: ["iv6", "V"], 
            category: "cadence", 
            strength: "weak",
            description: "Half cadence with characteristic phrygian motion"
        }
    ],
    
    deceptive: [
        { 
            name: "Deceptive Cadence", 
            pattern: ["V", "vi"], 
            category: "cadence", 
            strength: "medium",
            description: "Deceptive resolution to relative minor"
        },
        { 
            name: "V-IV Deceptive", 
            pattern: ["V", "IV"], 
            category: "cadence", 
            strength: "medium",
            description: "Deceptive resolution to subdominant"
        },
        { 
            name: "V-bVI Deceptive", 
            pattern: ["V", "bVI"], 
            category: "cadence", 
            strength: "medium",
            description: "Deceptive resolution to flat sixth"
        }
    ],
    
    evaded: [
        { 
            name: "Evaded Cadence", 
            pattern: ["V", "I6/4", "V", "I"], 
            category: "cadence", 
            strength: "strong",
            description: "Cadence with cadential six-four extension"
        }
    ]
};