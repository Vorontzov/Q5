// Jazz Patterns - Common jazz chord progressions
// Extracted and organized from pattern database

export const jazzPatterns = {
    twoFiveOne: [
        { 
            name: "Basic ii-V-I Major", 
            pattern: ["ii7", "V7", "Imaj7"], 
            category: "jazz",
            strength: "strong",
            description: "The fundamental jazz progression in major keys"
        },
        { 
            name: "Basic ii-V-i Minor", 
            pattern: ["ii7b5", "V7", "im7"], 
            category: "jazz",
            strength: "strong",
            description: "The fundamental jazz progression in minor keys"
        },
        { 
            name: "Extended ii-V-I", 
            pattern: ["ii7", "V7", "Imaj7", "vi7"], 
            category: "jazz",
            description: "Extended ii-V-I with vi7 continuation"
        },
        { 
            name: "Minor ii-V-I with Alterations", 
            pattern: ["ii7b5", "V7alt", "im(maj7)"], 
            category: "jazz",
            description: "Minor ii-V-I with altered dominant and minor-major tonic"
        }
    ],

    rhythmChanges: [
        { 
            name: "Rhythm Changes A Section", 
            pattern: ["Imaj7", "vi7", "ii7", "V7"], 
            category: "jazz",
            description: "Classic rhythm changes A section progression"
        },
        { 
            name: "Rhythm Changes Bridge", 
            pattern: ["III7", "III7", "vi7", "vi7"], 
            category: "jazz",
            description: "Rhythm changes bridge with secondary dominants"
        },
        { 
            name: "Full Rhythm Changes", 
            pattern: ["Imaj7", "vi7", "ii7", "V7", "iii7", "VI7", "ii7", "V7"], 
            category: "jazz",
            description: "Complete 8-bar rhythm changes progression"
        }
    ],

    substitutions: [
        { 
            name: "Tritone Substitution", 
            pattern: ["ii7", "bII7", "Imaj7"], 
            category: "jazz",
            description: "ii-V-I with tritone substitution on V7"
        },
        { 
            name: "Chromatic ii-V", 
            pattern: ["ii7", "V7/V", "V7", "Imaj7"], 
            category: "jazz",
            description: "ii-V-I with secondary dominant approach"
        },
        { 
            name: "Back-door ii-V", 
            pattern: ["bvii7", "IV7", "Imaj7"], 
            category: "jazz",
            description: "Back-door ii-V-I progression"
        }
    ],

    turnarounds: [
        { 
            name: "Jazz Turnaround 1", 
            pattern: ["Imaj7", "vi7", "ii7", "V7"], 
            category: "jazz",
            description: "Standard jazz turnaround progression"
        },
        { 
            name: "Jazz Turnaround 2", 
            pattern: ["Imaj7", "V7/vi", "vi7", "V7"], 
            category: "jazz",
            description: "Turnaround with secondary dominant to vi"
        },
        { 
            name: "Chromatic Turnaround", 
            pattern: ["Imaj7", "C#dim7", "ii7", "V7"], 
            category: "jazz",
            description: "Turnaround with chromatic diminished passing chord"
        }
    ],

    standards: [
        { 
            name: "Giant Steps Changes", 
            pattern: ["Bmaj7", "D7", "Gmaj7", "Bb7", "Ebmaj7"], 
            category: "jazz",
            description: "Coltrane changes from Giant Steps"
        },
        { 
            name: "Autumn Leaves A", 
            pattern: ["ii7", "V7", "Imaj7", "IVmaj7"], 
            category: "jazz",
            description: "A section from Autumn Leaves"
        },
        { 
            name: "All The Things You Are", 
            pattern: ["ii7", "V7", "Imaj7", "IVmaj7", "vii7b5", "III7", "VImaj7"], 
            category: "jazz",
            description: "Opening phrase from All The Things You Are"
        }
    ],

    modal: [
        { 
            name: "Dorian Vamp", 
            pattern: ["im7", "iv7"], 
            category: "jazz",
            mode: "dorian",
            description: "Simple dorian mode vamp"
        },
        { 
            name: "Mixolydian Vamp", 
            pattern: ["I7", "bVII7"], 
            category: "jazz",
            mode: "mixolydian",
            description: "Mixolydian dominant vamp"
        },
        { 
            name: "So What Changes", 
            pattern: ["im11", "im11", "im11", "im11"], 
            category: "jazz",
            mode: "dorian",
            description: "Modal harmony from So What"
        }
    ]
};