// Beatles Patterns - Songwriting techniques and progressions used by The Beatles
// Based on "Songwriting Secrets of The Beatles, Concise"
// Organized with proper subcategory structure

export const beatlesPatterns = {
    // Chapter 1: Tension, Resolution and the Power of V
    basicDominants: [
        {
            name: "Perfect Cadence",
            pattern: ["V", "I"],
            category: "beatles",
            subcategory: "basicDominants",
            strength: "strong",
            description: "The fundamental V → I progression that creates satisfying resolution",
            examples: ["Twist and Shout (A7 → D)"],
            chapter: "Chapter 1: Tension, Resolution and the Power of V"
        },
        {
            name: "Imperfect Cadence",
            pattern: ["I", "V"],
            category: "beatles",
            subcategory: "basicDominants",
            description: "Ending on V chord creates suspense and drama",
            examples: ["From Me to You", "I'll Get You", "This Boy"],
            chapter: "Chapter 1: Tension, Resolution and the Power of V"
        },
        {
            name: "Dominant 7th Cadence",
            pattern: ["V7", "I"],
            category: "beatles",
            subcategory: "basicDominants",
            strength: "strong",
            description: "Flattened 7th creates tritone tension for enhanced resolution",
            examples: ["Twist and Shout (A7 → D)"],
            chapter: "Chapter 1: Tension, Resolution and the Power of V"
        },
        {
            name: "Tonic to Dominant",
            pattern: ["I", "V"],
            category: "beatles",
            subcategory: "basicDominants",
            description: "Direct move to dominant as opening statement",
            examples: ["Baby's in Black", "Hey Jude", "Let It Be"],
            chapter: "Chapter 1: Tension, Resolution and the Power of V"
        }
    ],

    embellishedDominants: [
        {
            name: "Dominant 9th Resolution",
            pattern: ["V9", "I"],
            category: "beatles",
            subcategory: "embellishedDominants",
            description: "Extended dominant with 9th adds jazz-like richness",
            examples: ["If I Fell (D9 → G)"],
            chapter: "Chapter 1: Tension, Resolution and the Power of V"
        },
        {
            name: "Dominant 6th Resolution",
            pattern: ["V6", "I"],
            category: "beatles",
            subcategory: "embellishedDominants",
            description: "Added 6th creates softer, sweeter dissonance",
            examples: ["What You're Doing (A6 → D)"],
            chapter: "Chapter 1: Tension, Resolution and the Power of V"
        },
        {
            name: "Augmented Dominant",
            pattern: ["Vaug", "I"],
            category: "beatles",
            subcategory: "embellishedDominants",
            description: "Raised 5th intensifies tension for sharper resolution",
            examples: ["It's Only Love (Gaug → C)", "From Me to You (Gaug → C)"],
            chapter: "Chapter 1: Tension, Resolution and the Power of V"
        },
        {
            name: "Suspended Dominant Resolution",
            pattern: ["Vsus4", "V", "I"],
            category: "beatles",
            subcategory: "embellishedDominants",
            description: "Suspended 4th creates hanging effect before resolving within chord",
            examples: ["If I Needed Someone (E7sus4 → E7)", "We Can Work It Out"],
            chapter: "Chapter 1: Tension, Resolution and the Power of V"
        },
        {
            name: "Sharp 9 Dominant",
            pattern: ["V7#9", "I"],
            category: "beatles",
            subcategory: "embellishedDominants",
            description: "Sharpened 9th creates bluesy, biting dominant sound",
            examples: ["You Can't Do That (D7#9 → G)"],
            chapter: "Chapter 1: Tension, Resolution and the Power of V"
        },
        {
            name: "Flat 9 Dominant",
            pattern: ["V7b9", "I"],
            category: "beatles",
            subcategory: "embellishedDominants",
            description: "Flattened 9th creates dark, tense flavor",
            examples: ["I Me Mine (E7b9 → Am)"],
            chapter: "Chapter 1: Tension, Resolution and the Power of V"
        },
        {
            name: "Maximum Dissonance Dominant",
            pattern: ["V7#5#9"],
            category: "beatles",
            subcategory: "embellishedDominants",
            description: "Combined alterations (#5 and #9) for climactic tension",
            examples: ["Drive My Car (A7#5#9 → Bm)"],
            chapter: "Chapter 1: Tension, Resolution and the Power of V"
        }
    ],

    descendingBass: [
        {
            name: "Descending Bass Perfect Cadence",
            pattern: ["V", "IV", "iii", "ii", "I"],
            category: "beatles",
            subcategory: "descendingBass",
            description: "Stepwise descending bass (5-4-3-2-1) with V → I resolution",
            examples: ["All Together Now (D–C–B–A–G)", "You've Got to Hide Your Love Away", "I Will"],
            chapter: "Chapter 1: Tension, Resolution and the Power of V"
        }
    ],

    modulation: [
        {
            name: "Dominant Modulation",
            pattern: ["V/new", "new I"],
            category: "beatles",
            subcategory: "modulation",
            description: "Using dominant of new key to smoothly pivot between keys",
            examples: ["Penny Lane (E7 → A, F#7 → B)"],
            chapter: "Chapter 1: Tension, Resolution and the Power of V"
        }
    ],

    // Chapter 2: The Three-Chord Trick and the Blues
    threeChordTrick: [
        {
            name: "Classic Three-Chord Trick",
            pattern: ["I", "IV", "V", "IV", "I"],
            category: "beatles",
            subcategory: "threeChordTrick",
            strength: "fundamental",
            description: "The cornerstone progression of rock, folk, and blues",
            examples: ["Eddie Cochran style", "Chuck Berry style"],
            chapter: "Chapter 2: The Three-Chord Trick and the Blues"
        },
        {
            name: "Simple Tonic-Dominant Cycle",
            pattern: ["I", "V", "I"],
            category: "beatles",
            subcategory: "threeChordTrick",
            description: "Minimal alternation forming the backbone of entire songs",
            examples: ["All Together Now (G–D–G)", "Yellow Submarine (G–D–G)"],
            chapter: "Chapter 2: The Three-Chord Trick and the Blues"
        },
        {
            name: "Plagal Motion",
            pattern: ["I", "IV", "I"],
            category: "beatles",
            subcategory: "threeChordTrick",
            description: "Gentler alternative to V–I, often used in choruses",
            chapter: "Chapter 2: The Three-Chord Trick and the Blues"
        },
        {
            name: "Rock Cycle",
            pattern: ["I", "IV", "V", "I"],
            category: "beatles",
            subcategory: "threeChordTrick",
            description: "Cyclic formula from early rock standards",
            chapter: "Chapter 2: The Three-Chord Trick and the Blues"
        },
        {
            name: "Looping Rock Cycle",
            pattern: ["I", "IV", "V", "IV"],
            category: "beatles",
            subcategory: "threeChordTrick",
            description: "IV chord swings between tonic and dominant for driving feel",
            chapter: "Chapter 2: The Three-Chord Trick and the Blues"
        }
    ],

    bluesStructures: [
        {
            name: "Classic 12-Bar Blues",
            pattern: ["I", "I", "I", "I", "IV", "IV", "I", "I", "V", "IV", "I", "I"],
            category: "beatles",
            subcategory: "bluesStructures",
            description: "Backbone of rock 'n' roll and R&B",
            examples: ["For You Blue"],
            chapter: "Chapter 2: The Three-Chord Trick and the Blues"
        },
        {
            name: "8-Bar Blues",
            pattern: ["I", "V", "I", "IV", "I", "V", "I", "V"],
            category: "beatles",
            subcategory: "bluesStructures",
            description: "Shorter cousin for primitive, direct feel",
            examples: ["In Spite of All the Danger"],
            chapter: "Chapter 2: The Three-Chord Trick and the Blues"
        },
        {
            name: "Disguised Blues in Pop",
            pattern: ["I", "IV", "V"],
            category: "beatles",
            subcategory: "bluesStructures",
            description: "Blues DNA embedded in non-bluesy surface",
            examples: ["Flying", "Can't Buy Me Love"],
            chapter: "Chapter 2: The Three-Chord Trick and the Blues"
        }
    ],

    // Chapter 3: The Minor Pop Chords
    dooWopFamily: [
        {
            name: "Doo-Wop Progression",
            pattern: ["I", "vi", "IV", "V"],
            category: "beatles",
            subcategory: "dooWopFamily",
            strength: "strong",
            description: "Classic '50s pop progression with relative minor contrast",
            examples: ["Ask Me Why"],
            chapter: "Chapter 3: The Minor Pop Chords"
        },
        {
            name: "Relative Minor Substitution",
            pattern: ["I", "vi"],
            category: "beatles",
            subcategory: "dooWopFamily",
            description: "vi instead of resting on I for melancholy shades",
            examples: ["And I Love Her", "Things We Said Today"],
            chapter: "Chapter 3: The Minor Pop Chords"
        }
    ],

    circleProgression: [
        {
            name: "Circle Progression",
            pattern: ["I", "vi", "ii", "V"],
            category: "beatles",
            subcategory: "circleProgression",
            description: "Movement around cycle of fifths for smooth voice-leading",
            examples: ["Till There Was You"],
            chapter: "Chapter 3: The Minor Pop Chords"
        },
        {
            name: "Extended Circle",
            pattern: ["I", "vi", "iii", "IV", "ii", "V", "I"],
            category: "beatles",
            subcategory: "circleProgression",
            description: "Complete turnaround sequence maximizing smooth movement",
            chapter: "Chapter 3: The Minor Pop Chords"
        },
        {
            name: "Compact Minor Cadence",
            pattern: ["vi", "ii", "V", "I"],
            category: "beatles",
            subcategory: "circleProgression",
            description: "Starting in relative minor for bittersweet flavor",
            chapter: "Chapter 3: The Minor Pop Chords"
        },
        {
            name: "Halfway House Progression",
            pattern: ["I", "vi", "IV", "ii", "V", "I"],
            category: "beatles",
            subcategory: "circleProgression",
            description: "Between doo-wop and full circle for lyrical contexts",
            chapter: "Chapter 3: The Minor Pop Chords"
        }
    ],

    minorModal: [
        {
            name: "Aeolian Loop",
            pattern: ["i", "VII", "VI", "VII"],
            category: "beatles",
            subcategory: "minorModal",
            description: "Minor cycles avoiding dominant for haunting quality",
            examples: ["Michelle", "Eleanor Rigby"],
            chapter: "Chapter 3: The Minor Pop Chords"
        },
        {
            name: "Minor Three-Chord Trick",
            pattern: ["i", "iv", "V", "i"],
            category: "beatles",
            subcategory: "minorModal",
            description: "Minor version for dramatic, brooding effects",
            chapter: "Chapter 3: The Minor Pop Chords"
        },
        {
            name: "Rock Minor Progression",
            pattern: ["i", "VI", "III", "VII"],
            category: "beatles",
            subcategory: "minorModal",
            description: "Descending roots for darker experimental tracks",
            chapter: "Chapter 3: The Minor Pop Chords"
        }
    ],

    // Chapter 4: 'Supercharging' a Song with Secondary Dominants
    basicSecondaries: [
        {
            name: "V of V (Supercharged Dominant)",
            pattern: ["II7", "V"],
            category: "beatles",
            subcategory: "basicSecondaries",
            description: "Tonicizing the dominant for extra drive",
            strength: "strong",
            chapter: "Chapter 4: Supercharging with Secondary Dominants"
        },
        {
            name: "V of vi (Favorite Beatles Color)",
            pattern: ["III7", "vi"],
            category: "beatles",
            subcategory: "basicSecondaries",
            description: "Smooth shift into minor territory",
            examples: ["Yesterday", "Here, There and Everywhere"],
            chapter: "Chapter 4: Supercharging with Secondary Dominants"
        },
        {
            name: "V of ii (Chain Effect)",
            pattern: ["VI7", "ii"],
            category: "beatles",
            subcategory: "basicSecondaries",
            description: "Sets up ii chord for VI7 → ii → V → I chain",
            chapter: "Chapter 4: Supercharging with Secondary Dominants"
        },
        {
            name: "V of iii (Bright Coloration)",
            pattern: ["VII7", "iii"],
            category: "beatles",
            subcategory: "basicSecondaries",
            description: "Less common but adds unusual bright color",
            chapter: "Chapter 4: Supercharging with Secondary Dominants"
        }
    ],

    superchargedCadences: [
        {
            name: "Supercharged Perfect Cadence",
            pattern: ["II7", "V", "I"],
            category: "beatles",
            subcategory: "superchargedCadences",
            description: "V → I strengthened by first tonicizing dominant",
            chapter: "Chapter 4: Supercharging with Secondary Dominants"
        },
        {
            name: "Supercharged Imperfect Cadence",
            pattern: ["II7", "V"],
            category: "beatles",
            subcategory: "superchargedCadences",
            description: "Ending on V after tonicizing for suspense",
            examples: ["I Will"],
            chapter: "Chapter 4: Supercharging with Secondary Dominants"
        }
    ],

    superchargedLoops: [
        {
            name: "Supercharged Doo-Wop",
            pattern: ["I", "III7", "vi", "II7", "V", "I"],
            category: "beatles",
            subcategory: "superchargedLoops",
            strength: "strong",
            description: "I–vi–ii–V loop with both III7 and II7 additions",
            chapter: "Chapter 4: Supercharging with Secondary Dominants"
        },
        {
            name: "Quick V of V Setup",
            pattern: ["I", "II7"],
            category: "beatles",
            subcategory: "superchargedLoops",
            description: "Immediate leap from tonic to dominant setup",
            chapter: "Chapter 4: Supercharging with Secondary Dominants"
        },
        {
            name: "Quick V of vi Setup",
            pattern: ["I", "III7"],
            category: "beatles",
            subcategory: "superchargedLoops",
            description: "Quick pivot to minor/lyrical section",
            chapter: "Chapter 4: Supercharging with Secondary Dominants"
        },
        {
            name: "Supercharged Rock Framework",
            pattern: ["I", "III7", "IV", "V"],
            category: "beatles",
            subcategory: "superchargedLoops",
            description: "I–IV–V enhanced with III7 for dramatic lift",
            chapter: "Chapter 4: Supercharging with Secondary Dominants"
        },
        {
            name: "Four-Chord Minor Cycle",
            pattern: ["ii", "V", "I", "vi"],
            category: "beatles",
            subcategory: "superchargedLoops",
            description: "Common cycle with detour to relative minor",
            chapter: "Chapter 4: Supercharging with Secondary Dominants"
        },
        {
            name: "Non-Functioning Secondary",
            pattern: ["II7", "IV"],
            category: "beatles",
            subcategory: "superchargedLoops",
            description: "II7 brightening move to IV without resolving to V",
            chapter: "Chapter 4: Supercharging with Secondary Dominants"
        }
    ],

    // Chapter 5: 'Exotic Birds' ♭VI and the Great Aeolian Cadence Mystery
    aeolianbVI: [
        {
            name: "Great Aeolian Cadence Mystery",
            pattern: ["bVI", "V"],
            category: "beatles",
            subcategory: "aeolianbVI",
            strength: "exotic",
            description: "Dark, classical-sounding cadence that mystified critics",
            examples: ["Not A Second Time"],
            chapter: "Chapter 5: Exotic Birds ♭VI and the Great Aeolian Cadence Mystery"
        },
        {
            name: "Full Aeolian Cadence",
            pattern: ["i", "bVI", "V"],
            category: "beatles",
            subcategory: "aeolianbVI",
            description: "Complete form beginning on tonic minor",
            chapter: "Chapter 5: Exotic Birds ♭VI and the Great Aeolian Cadence Mystery"
        },
        {
            name: "Major-Mode Aeolian Borrowing",
            pattern: ["I", "bVI", "V"],
            category: "beatles",
            subcategory: "aeolianbVI",
            description: "Using bVI in major key for dramatic effect",
            chapter: "Chapter 5: Exotic Birds ♭VI and the Great Aeolian Cadence Mystery"
        }
    ]
};