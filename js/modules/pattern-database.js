// Comprehensive Chord Progression Pattern Database - Enhanced Edition
// Roman numerals are used for flexibility across keys
// Lowercase = minor, Uppercase = major, ° = diminished, + = augmented

const progressionDatabase = {
  // CADENCES
  cadences: {
    authentic: [
      { name: "Perfect Authentic Cadence", pattern: ["V", "I"], category: "cadence", strength: "strong" },
      { name: "Imperfect Authentic Cadence", pattern: ["V", "I6"], category: "cadence", strength: "medium" },
      { name: "7th PAC", pattern: ["V7", "I"], category: "cadence", strength: "strong" }
    ],
    plagal: [
      { name: "Plagal Cadence", pattern: ["IV", "I"], category: "cadence", strength: "medium" },
      { name: "Minor Plagal", pattern: ["iv", "I"], category: "cadence", strength: "medium" },
      { name: "Extended Plagal", pattern: ["bVII", "IV", "I"], category: "cadence", strength: "medium" }
    ],
    half: [
      { name: "Half Cadence", pattern: ["I", "V"], category: "cadence", strength: "weak" },
      { name: "ii-V Half Cadence", pattern: ["ii", "V"], category: "cadence", strength: "weak" },
      { name: "Phrygian Half Cadence", pattern: ["iv6", "V"], category: "cadence", strength: "weak" }
    ],
    deceptive: [
      { name: "Deceptive Cadence", pattern: ["V", "vi"], category: "cadence", strength: "medium" },
      { name: "V-IV Deceptive", pattern: ["V", "IV"], category: "cadence", strength: "medium" },
      { name: "V-bVI Deceptive", pattern: ["V", "bVI"], category: "cadence", strength: "medium" }
    ]
  },

  // CIRCLE OF FIFTHS PROGRESSIONS
  circleOfFifths: {
    full: [
      { name: "Full Circle", pattern: ["I", "IV", "vii°", "iii", "vi", "ii", "V", "I"], category: "circle" },
      { name: "Diatonic Circle", pattern: ["I", "IV", "vii°", "iii", "vi", "ii", "V", "I"], category: "circle" }
    ],
    partial: [
      { name: "vi-ii-V-I", pattern: ["vi", "ii", "V", "I"], category: "circle" },
      { name: "iii-vi-ii-V-I", pattern: ["iii", "vi", "ii", "V", "I"], category: "circle" },
      { name: "vi-ii-V", pattern: ["vi", "ii", "V"], category: "circle" },
      { name: "ii-V-I", pattern: ["ii", "V", "I"], category: "circle" },
      { name: "ii-V", pattern: ["ii", "V"], category: "circle" }
    ],
    extended: [
      { name: "Extended Circle", pattern: ["vii°", "iii", "vi", "ii", "V", "I", "IV", "vii°"], category: "circle" },
      { name: "Chromatic Circle", pattern: ["I", "V/V", "V", "V/vi", "vi", "V/ii", "ii", "V", "I"], category: "circle" }
    ]
  },

  // MODAL PROGRESSIONS
  modal: {
    dorian: [
      { name: "Dorian i-IV", pattern: ["i", "IV"], category: "modal", mode: "dorian" },
      { name: "Dorian Vamp", pattern: ["i", "ii", "i", "IV"], category: "modal", mode: "dorian" },
      { name: "Dorian Cadence", pattern: ["i", "IV", "i"], category: "modal", mode: "dorian" }
    ],
    mixolydian: [
      { name: "Mixolydian I-bVII", pattern: ["I", "bVII"], category: "modal", mode: "mixolydian" },
      { name: "Mixolydian I-bVII-IV-I", pattern: ["I", "bVII", "IV", "I"], category: "modal", mode: "mixolydian" },
      { name: "Mixolydian v-bVII-I", pattern: ["v", "bVII", "I"], category: "modal", mode: "mixolydian" }
    ],
    phrygian: [
      { name: "Phrygian i-bII", pattern: ["i", "bII"], category: "modal", mode: "phrygian" },
      { name: "Phrygian Cadence", pattern: ["bII", "i"], category: "modal", mode: "phrygian" },
      { name: "Phrygian i-bvii-bVI-bII", pattern: ["i", "bvii", "bVI", "bII"], category: "modal", mode: "phrygian" }
    ],
    lydian: [
      { name: "Lydian I-II", pattern: ["I", "II"], category: "modal", mode: "lydian" },
      { name: "Lydian I-#IVdim-V", pattern: ["I", "#iv°", "V"], category: "modal", mode: "lydian" },
      { name: "Lydian I-II-V-I", pattern: ["I", "II", "V", "I"], category: "modal", mode: "lydian" }
    ],
    aeolian: [
      { name: "Aeolian i-bVII-bVI", pattern: ["i", "bVII", "bVI"], category: "modal", mode: "aeolian" },
      { name: "Aeolian i-iv-v", pattern: ["i", "iv", "v"], category: "modal", mode: "aeolian" },
      { name: "Natural Minor i-bVII-bVI-V", pattern: ["i", "bVII", "bVI", "V"], category: "modal", mode: "aeolian" }
    ]
  },

  // CLASSICAL SEQUENCES
  classical: {
    sequences: [
      { name: "Pachelbel's Canon", pattern: ["I", "V", "vi", "iii", "IV", "I", "IV", "V"], category: "classical" },
      { name: "Romanesca", pattern: ["I", "V", "vi", "III", "IV", "I", "V", "I"], category: "classical" },
      { name: "Folia", pattern: ["i", "V", "i", "bVII", "III", "bVII", "i", "V", "i"], category: "classical" },
      { name: "Passamezzo Antico", pattern: ["i", "bVII", "i", "V", "III", "bVII", "i", "V", "i"], category: "classical" },
      { name: "Passamezzo Moderno", pattern: ["I", "IV", "I", "V", "I", "IV", "I", "V", "I"], category: "classical" },
      { name: "Andalusian Cadence", pattern: ["i", "bVII", "bVI", "V"], category: "classical" },
      { name: "Circle of Fifths Sequence", pattern: ["I", "IV", "vii°", "iii", "vi", "ii", "V", "I"], category: "classical" },
      { name: "Falling Thirds Sequence", pattern: ["I", "vi", "IV", "ii", "vii°", "V", "I"], category: "classical" },
      { name: "Monte", pattern: ["I", "V/ii", "ii", "V/iii", "iii", "V/IV", "IV"], category: "classical" },
      { name: "Fonte", pattern: ["iv", "V/bIII", "bIII", "iv", "V", "I"], category: "classical" },
      { name: "Ascending 5-6 Sequence", pattern: ["I", "ii6", "iii", "IV6", "V", "vi6", "vii°", "I"], category: "classical" },
      { name: "Descending 5-6 Sequence", pattern: ["I", "vii°6", "vi", "V6", "IV", "iii6", "ii", "I"], category: "classical" },
      { name: "Fauxbourdon", pattern: ["I6", "vii6", "vi6", "V6", "IV6", "iii6", "ii6", "I6"], category: "classical" },
      { name: "Lamento Bass", pattern: ["i", "i/VII", "i/VI", "i/V"], category: "classical" },
      { name: "Omnibus", pattern: ["I", "V6/V", "Ger+6", "I6/4", "V7", "I"], category: "classical" }
    ],
    baroque: [
      { name: "Baroque Turnaround", pattern: ["I", "I6", "ii6", "V"], category: "classical", period: "baroque" },
      { name: "Galant Schema", pattern: ["I", "V6", "I6", "V"], category: "classical", period: "galant" },
      { name: "Prinner", pattern: ["I", "V6/IV", "IV6", "V"], category: "classical", period: "galant" },
      { name: "Rule of the Octave Ascending", pattern: ["I", "V6", "I6", "V", "V6/V", "V", "V6", "I"], category: "classical", period: "baroque" },
      { name: "Rule of the Octave Descending", pattern: ["I", "V4/2", "vi6", "V6", "IV", "I6", "ii6/5", "V", "I"], category: "classical", period: "baroque" },
      { name: "Corelli Clash", pattern: ["I", "IV6", "V4-3", "I"], category: "classical", period: "baroque" },
      { name: "Phrygian Tetrachord", pattern: ["i", "bvii", "VI", "V"], category: "classical", period: "baroque" },
      { name: "Neapolitan Sixth", pattern: ["i", "bII6", "V", "i"], category: "classical", period: "baroque" },
      { name: "Augmented Sixth Preparation", pattern: ["I", "vi", "Ger+6", "I6/4", "V", "I"], category: "classical", period: "baroque" },
      { name: "Baroque Suspension Chain", pattern: ["I", "IV", "V4-3", "I6", "ii7", "V7", "I"], category: "classical", period: "baroque" }
    ],
    renaissance: [
      { name: "Landini Cadence", pattern: ["vii6", "I", "V", "I"], category: "classical", period: "renaissance" },
      { name: "Double Leading Tone", pattern: ["VII", "i", "VII", "i"], category: "classical", period: "renaissance" },
      { name: "Burgundian Cadence", pattern: ["IV", "I6/4", "V", "I"], category: "classical", period: "renaissance" },
      { name: "Modal Cadence", pattern: ["bVII", "I", "bVII", "I"], category: "classical", period: "renaissance" },
      { name: "Tierce de Picardie", pattern: ["i", "iv", "V", "I"], category: "classical", period: "renaissance" },
      { name: "Josquin Cadence", pattern: ["IV", "I", "IV", "V", "I"], category: "classical", period: "renaissance" },
      { name: "Palestrina Cadence", pattern: ["ii", "V", "I", "IV", "I"], category: "classical", period: "renaissance" }
    ],
    classical_period: [
      { name: "Alberti Bass Pattern", pattern: ["I", "V6/4", "I6", "V"], category: "classical", period: "classical" },
      { name: "Mozart Cadence", pattern: ["I", "IV", "I6/4", "V7", "I"], category: "classical", period: "classical" },
      { name: "Mannheim Rocket", pattern: ["I", "I", "V", "V", "vi", "IV", "V", "I"], category: "classical", period: "classical" },
      { name: "Mannheim Steamroller", pattern: ["I", "ii6", "I6/4", "V7", "I"], category: "classical", period: "classical" },
      { name: "Haydn Surprise", pattern: ["I", "V", "I", "V/V", "V", "I"], category: "classical", period: "classical" },
      { name: "Classical Deceptive", pattern: ["I", "IV", "V", "vi", "ii", "V", "I"], category: "classical", period: "classical" },
      { name: "Sonata Transition", pattern: ["I", "V/V", "V", "V/vi", "vi", "V/V", "V"], category: "classical", period: "classical" }
    ],
    romantic: [
      { name: "Chopin Progression", pattern: ["i", "V/iv", "iv", "V/bVII", "bVII", "V/III", "III", "V", "i"], category: "classical", period: "romantic" },
      { name: "Wagner Turn", pattern: ["I", "bII", "V/bII", "bII", "I"], category: "classical", period: "romantic" },
      { name: "Tristan Progression", pattern: ["Fr+6", "V7", "V7/V", "V7", "I"], category: "classical", period: "romantic" },
      { name: "Brahms Third Chains", pattern: ["I", "iii", "vi", "ii", "V", "I"], category: "classical", period: "romantic" },
      { name: "Liszt Transformation", pattern: ["I", "bVI", "iv", "I"], category: "classical", period: "romantic" },
      { name: "Schumann Mediant", pattern: ["I", "iii", "I", "bIII", "I"], category: "classical", period: "romantic" },
      { name: "Schubert Major-Minor", pattern: ["I", "i", "iv", "I"], category: "classical", period: "romantic" },
      { name: "Romantic Omnibus", pattern: ["I", "V+6", "bII6", "Ger+6", "I6/4", "V7", "I"], category: "classical", period: "romantic" },
      { name: "Chromatic Voice Exchange", pattern: ["I", "I+6", "IV", "iv6", "I"], category: "classical", period: "romantic" }
    ],
    impressionist: [
      { name: "Debussy Planing", pattern: ["I7", "bVII7", "bVI7", "bV7", "IV7", "bIII7", "bII7", "I7"], category: "classical", period: "impressionist" },
      { name: "Whole Tone Progression", pattern: ["I+", "II+", "III+", "#IV+", "#V+", "bVII+"], category: "classical", period: "impressionist" },
      { name: "Ravel Modal", pattern: ["i", "bII", "III", "iv", "V", "bVI", "bVII", "i"], category: "classical", period: "impressionist" },
      { name: "Pentatonic Harmony", pattern: ["I", "ii", "iii", "V", "vi"], category: "classical", period: "impressionist" },
      { name: "Extended Dominant", pattern: ["V13", "V11", "V9", "V7", "I"], category: "classical", period: "impressionist" },
      { name: "Parallel Ninth Chords", pattern: ["I9", "bVII9", "bVI9", "bV9", "IV9", "bIII9", "bII9", "I9"], category: "classical", period: "impressionist" }
    ],
    modern_classical: [
      { name: "Bartok Axis", pattern: ["I", "bV", "bII", "V", "I"], category: "classical", period: "modern" },
      { name: "Hindemith Series", pattern: ["I", "V", "IV", "vi", "iii", "vii°", "ii", "I"], category: "classical", period: "modern" },
      { name: "Messiaen Mode 2", pattern: ["I", "bii°", "biii", "iii°", "bV", "v°", "bvii", "vii°"], category: "classical", period: "modern" },
      { name: "Schoenberg Hexachord", pattern: ["I", "#I", "bIII", "IV", "bV", "VI"], category: "classical", period: "modern" },
      { name: "Stravinsky Octatonic", pattern: ["I", "bII", "bIII", "III", "bV", "V", "VI", "bVII"], category: "classical", period: "modern" },
      { name: "Berg Wedge", pattern: ["i", "V+", "i6", "V+6", "i6/4"], category: "classical", period: "modern" },
      { name: "Webern Symmetry", pattern: ["I", "bV", "I", "V", "I"], category: "classical", period: "modern" }
    ]
  },

  // JAZZ PROGRESSIONS - UPDATED WITH RHYTHM CHANGES
  jazz: {
    fundamental: [
      { name: "ii-V-I Major", pattern: ["ii7", "V7", "Imaj7"], category: "jazz" },
      { name: "ii-V-i Minor", pattern: ["ii7b5", "V7alt", "i7"], category: "jazz" },
      { name: "I-vi-ii-V", pattern: ["Imaj7", "vi7", "ii7", "V7"], category: "jazz" },
      { name: "I-VI-ii-V", pattern: ["Imaj7", "VI7", "ii7", "V7"], category: "jazz" },
      { name: "iii-vi-ii-V-I", pattern: ["iii7", "vi7", "ii7", "V7", "Imaj7"], category: "jazz" },
      { name: "ii-V-I-VI", pattern: ["ii7", "V7", "Imaj7", "VI7"], category: "jazz" },
      { name: "iv-bVII-I", pattern: ["iv7", "bVII7", "Imaj7"], category: "jazz" },
      { name: "bII-I Neapolitan", pattern: ["bIImaj7", "Imaj7"], category: "jazz" },
      { name: "I-#iv°-ii-V", pattern: ["Imaj7", "#iv°7", "ii7", "V7"], category: "jazz" }
    ],
    standards: [
      { name: "Heart and Soul", pattern: ["I", "vi", "ii", "V"], category: "jazz", song: "Heart and Soul" },
      { name: "Blue Moon Changes", pattern: ["I", "vi", "ii", "V", "I", "vi", "ii", "V"], category: "jazz", song: "Blue Moon" },
      { name: "I Got Rhythm A", pattern: ["I", "VI7", "ii", "V", "iii", "VI7", "ii", "V"], category: "jazz", song: "I Got Rhythm" },
      { name: "All The Things You Are", pattern: ["vi", "ii", "V", "I", "IV", "vii", "III", "VI"], category: "jazz", song: "All The Things You Are" },
      { name: "Autumn Leaves", pattern: ["ii", "V", "I", "IV", "vii", "III", "vi"], category: "jazz", song: "Autumn Leaves" },
      { name: "Fly Me to the Moon", pattern: ["vi", "ii", "V", "I", "IV", "vii", "III", "vi"], category: "jazz", song: "Fly Me to the Moon" },
      { name: "Girl from Ipanema A", pattern: ["Imaj7", "Imaj7", "II7", "II7"], category: "jazz", song: "Girl from Ipanema" },
      { name: "Girl from Ipanema B", pattern: ["IImaj7", "V7/II", "IImaj7", "V7/II"], category: "jazz", song: "Girl from Ipanema" },
      { name: "Misty", pattern: ["Imaj7", "biii°7", "ii7", "V7"], category: "jazz", song: "Misty" },
      { name: "Satin Doll", pattern: ["ii", "V", "ii", "V", "Imaj7"], category: "jazz", song: "Satin Doll" },
      { name: "Take Five", pattern: ["i", "bIII", "bVII", "IV", "i"], category: "jazz", song: "Take Five" },
      { name: "Round Midnight", pattern: ["i", "ii7b5", "V7alt", "i", "bII7", "i", "VI7", "ii7b5", "V7alt"], category: "jazz", song: "Round Midnight" },
      { name: "Stella by Starlight", pattern: ["ii7b5", "V7alt", "i", "V7/IV", "IV", "VI7", "ii", "V"], category: "jazz", song: "Stella by Starlight" },
      { name: "Summertime", pattern: ["i", "ii7b5", "V7", "i", "iv", "V7", "i"], category: "jazz", song: "Summertime" },
      { name: "My Funny Valentine", pattern: ["i", "i/VII", "i/VI", "i/V", "iv", "bVII7", "III", "VI7"], category: "jazz", song: "My Funny Valentine" },
      { name: "Georgia on My Mind", pattern: ["I", "III7", "vi", "VI7", "ii", "V7", "I"], category: "jazz", song: "Georgia on My Mind" }
    ],
    turnarounds: [
      { name: "I-VI-ii-V Turnaround", pattern: ["Imaj7", "VI7", "ii7", "V7"], category: "jazz", type: "turnaround" },
      { name: "I-bIII°-ii-V", pattern: ["Imaj7", "biii°7", "ii7", "V7"], category: "jazz", type: "turnaround" },
      { name: "I-#I°-ii-#II°", pattern: ["Imaj7", "#i°7", "ii7", "#ii°7"], category: "jazz", type: "turnaround" },
      { name: "iii-VI-ii-V", pattern: ["iii7", "VI7", "ii7", "V7"], category: "jazz", type: "turnaround" },
      { name: "I-ii-iii-IV", pattern: ["Imaj7", "ii7", "iii7", "IVmaj7"], category: "jazz", type: "turnaround" }
    ],
    substitutions: [
      { name: "Tritone Sub", pattern: ["ii7", "bII7", "Imaj7"], category: "jazz", type: "substitution" },
      { name: "Backdoor ii-V", pattern: ["iv7", "bVII7", "Imaj7"], category: "jazz", type: "substitution" },
      { name: "Chromatic ii-V", pattern: ["iii7", "biii°7", "ii7", "bII7", "Imaj7"], category: "jazz", type: "substitution" },
      { name: "Diminished Passing", pattern: ["Imaj7", "#i°7", "ii7", "#ii°7", "iii7"], category: "jazz", type: "substitution" },
      { name: "Extended Tritone Sub", pattern: ["ii7", "bii7", "bII7", "Imaj7"], category: "jazz", type: "substitution" },
      { name: "Double Tritone Sub", pattern: ["biii7", "bVI7", "bii7", "bV7", "Imaj7"], category: "jazz", type: "substitution" },
      { name: "Chromatic Approach", pattern: ["#ii7", "ii7", "#I7", "bII7", "Imaj7"], category: "jazz", type: "substitution" },
      { name: "Minor Third Sub", pattern: ["ii7", "biii7", "V7", "Imaj7"], category: "jazz", type: "substitution" },
      { name: "Dominant Chain", pattern: ["VI7", "II7", "V7", "I7"], category: "jazz", type: "substitution" },
      { name: "Augmented Sixth Sub", pattern: ["ii7", "It+6", "V7", "Imaj7"], category: "jazz", type: "substitution" },
      { name: "Neapolitan Approach", pattern: ["bii7", "bII7", "ii7", "V7", "Imaj7"], category: "jazz", type: "substitution" },
      { name: "Chromatic Mediant Sub", pattern: ["Imaj7", "bIIImaj7", "ii7", "V7"], category: "jazz", type: "substitution" },
      { name: "Parallel Minor Sub", pattern: ["i7", "iv7", "bVII7", "Imaj7"], category: "jazz", type: "substitution" },
      { name: "Modal Interchange Sub", pattern: ["ii7", "bVII7", "IV7", "Imaj7"], category: "jazz", type: "substitution" },
      { name: "Altered Dominant Chain", pattern: ["VI7alt", "II7alt", "V7alt", "Imaj7"], category: "jazz", type: "substitution" }
    ],
    reharmonization: [
      { name: "Diatonic Reharmonization", pattern: ["iii7", "I6", "ii7", "V7"], category: "jazz", type: "reharmonization" },
      { name: "Chromatic Bass Line", pattern: ["Imaj7", "I7/VII", "IV/VI", "iv6"], category: "jazz", type: "reharmonization" },
      { name: "Pedal Point Reharm", pattern: ["I", "ii7/I", "V7/I", "I"], category: "jazz", type: "reharmonization" },
      { name: "Modal Reharmonization", pattern: ["i7", "bIImaj7", "i7", "bVIImaj7"], category: "jazz", type: "reharmonization" },
      { name: "Quartal Reharmonization", pattern: ["Dsus", "Gsus", "Csus", "Fsus"], category: "jazz", type: "reharmonization" },
      { name: "Upper Structure Reharm", pattern: ["II/I", "V/I", "I", "IV/I"], category: "jazz", type: "reharmonization" },
      { name: "Diminished Reharmonization", pattern: ["I°7", "bII°7", "II°7", "bIII°7"], category: "jazz", type: "reharmonization" },
      { name: "Constant Structure", pattern: ["Cmaj7", "Dbmaj7", "Dmaj7", "Ebmaj7"], category: "jazz", type: "reharmonization" },
      { name: "Chromatic Planing", pattern: ["I7", "bII7", "II7", "bIII7"], category: "jazz", type: "reharmonization" },
      { name: "Voice Leading Reharm", pattern: ["Imaj9", "iii7#5", "vi7", "ii13"], category: "jazz", type: "reharmonization" },
      { name: "Bill Evans Reharm", pattern: ["Imaj7#11", "bIIImaj7", "ii7", "V7sus"], category: "jazz", type: "reharmonization" },
      { name: "Herbie Hancock Reharm", pattern: ["i7sus", "bVImaj7#11", "V7alt", "i7"], category: "jazz", type: "reharmonization" },
      { name: "Wayne Shorter Reharm", pattern: ["Imaj7", "bVImaj7", "IVmaj7", "bIImaj7"], category: "jazz", type: "reharmonization" },
      { name: "McCoy Tyner Reharm", pattern: ["i7", "V7sus/IV", "IVmaj7", "V7sus"], category: "jazz", type: "reharmonization" },
      { name: "Kenny Barron Reharm", pattern: ["ii7", "V7#9", "Imaj7", "bVImaj7"], category: "jazz", type: "reharmonization" }
    ],
    coltrane: [
      { name: "Coltrane Changes", pattern: ["Imaj7", "V7/bVI", "bVImaj7", "V7/bIII", "bIIImaj7", "V7", "Imaj7"], category: "jazz", type: "coltrane" },
      { name: "Giant Steps", pattern: ["Bmaj7", "D7", "Gmaj7", "Bb7", "Ebmaj7", "Am7", "D7", "Gmaj7", "Bb7", "Ebmaj7", "F#7", "Bmaj7"], category: "jazz", type: "coltrane" },
      { name: "Central Park West Changes", pattern: ["Bmaj7", "E7#11", "Amaj7", "D7#11", "Gmaj7", "C7#11", "Fmaj7"], category: "jazz", type: "coltrane" }
    ],
    rhythm: [
      { name: "Rhythm Changes A", pattern: ["Imaj7", "VI7", "ii7", "V7", "iii7", "VI7", "ii7", "V7"], category: "jazz", type: "rhythm" },
      { name: "Rhythm Changes A (Extended)", pattern: ["Imaj7", "VI7", "ii7", "V7", "iii7", "VI7", "ii7", "V7", "Imaj7", "I7", "IVmaj7", "#iv°7", "Imaj7", "VI7", "ii7", "V7"], category: "jazz", type: "rhythm" },
      { name: "Rhythm Changes B", pattern: ["III7", "III7", "VI7", "VI7", "II7", "II7", "V7", "V7"], category: "jazz", type: "rhythm" },
      { name: "Rhythm Bridge", pattern: ["I7", "I7", "IV7", "IV7", "I7", "V7", "I7", "V7"], category: "jazz", type: "rhythm" },
      { name: "Rhythm Turnaround", pattern: ["Imaj7", "VI7", "ii7", "V7"], category: "jazz", type: "rhythm" }
    ],
    modal_jazz: [
      { name: "Modal ii-V", pattern: ["ii7sus", "V7sus", "i7"], category: "jazz", type: "modal" },
      { name: "So What Changes", pattern: ["i7", "i7", "i7", "i7", "ii7", "ii7", "i7", "i7"], category: "jazz", type: "modal" },
      { name: "Impressions Changes", pattern: ["i7", "i7", "i7", "i7", "bii7", "bii7", "i7", "i7"], category: "jazz", type: "modal" }
    ]
  },

  // POP/ROCK PROGRESSIONS
  popRock: {
    classic: [
      { name: "50s Progression", pattern: ["I", "vi", "IV", "V"], category: "pop", era: "50s" },
      { name: "Axis Progression", pattern: ["I", "V", "vi", "IV"], category: "pop" },
      { name: "Pop-Punk Progression", pattern: ["I", "V", "vi", "IV"], category: "pop", style: "pop-punk" },
      { name: "vi-IV-I-V", pattern: ["vi", "IV", "I", "V"], category: "pop" },
      { name: "I-vi-IV-V", pattern: ["I", "vi", "IV", "V"], category: "pop" },
      { name: "I-IV-V", pattern: ["I", "IV", "V"], category: "pop", style: "basic" },
      { name: "I-IV-I-V", pattern: ["I", "IV", "I", "V"], category: "pop" },
      { name: "I-V-IV-V", pattern: ["I", "V", "IV", "V"], category: "pop" }
    ],
    modern: [
      { name: "Four Chord Song", pattern: ["I", "V", "vi", "IV"], category: "pop", era: "modern" },
      { name: "Millennial Progression", pattern: ["bVII", "IV", "I", "V"], category: "pop", era: "2000s" },
      { name: "I-III-IV-iv", pattern: ["I", "III", "IV", "iv"], category: "pop" },
      { name: "I-V-ii-IV", pattern: ["I", "V", "ii", "IV"], category: "pop" },
      { name: "I-bVII-IV-I", pattern: ["I", "bVII", "IV", "I"], category: "pop" },
      { name: "vi-V-IV-V", pattern: ["vi", "V", "IV", "V"], category: "pop" },
      { name: "I-IV-vi-V", pattern: ["I", "IV", "vi", "V"], category: "pop" },
      { name: "Chainsmokers Progression", pattern: ["vi", "IV", "I", "V"], category: "pop", era: "2010s" },
      { name: "Ed Sheeran Progression", pattern: ["I", "V", "vi", "IV"], category: "pop", era: "2010s" },
      { name: "Billie Eilish Progression", pattern: ["i", "III", "VII", "iv"], category: "pop", era: "2020s" },
      { name: "Olivia Rodrigo Progression", pattern: ["I", "V", "vi", "iii", "IV"], category: "pop", era: "2020s" }
    ],
    borrowed: [
      { name: "Minor iv Progression", pattern: ["I", "IV", "iv", "I"], category: "pop", type: "borrowed" },
      { name: "bVI-bVII-I", pattern: ["bVI", "bVII", "I"], category: "pop", type: "borrowed" },
      { name: "I-bVII-IV", pattern: ["I", "bVII", "IV"], category: "pop", type: "borrowed" },
      { name: "I-V-bVII-IV", pattern: ["I", "V", "bVII", "IV"], category: "pop", type: "borrowed" },
      { name: "Neapolitan Pop", pattern: ["I", "bII", "IV", "V"], category: "pop", type: "borrowed" }
    ],
    alternative: [
      { name: "Radiohead Progression", pattern: ["I", "III", "IV", "iv"], category: "pop", style: "alternative" },
      { name: "Grunge Progression", pattern: ["I", "bVII", "IV", "I"], category: "rock", style: "grunge" },
      { name: "Indie Progression", pattern: ["I", "V", "iii", "IV"], category: "pop", style: "indie" },
      { name: "Dream Pop", pattern: ["Imaj7", "IVmaj7", "vi7", "IVmaj7"], category: "pop", style: "dream-pop" }
    ],
    contemporary: [
      { name: "Trap Soul Progression", pattern: ["i", "bVI", "bIII", "bVII"], category: "pop", style: "trap", era: "2020s" },
      { name: "Dark Trap Progression", pattern: ["i", "bII", "i", "bVII"], category: "pop", style: "trap", era: "2020s" },
      { name: "Travis Scott Progression", pattern: ["i", "iv", "bVI", "V"], category: "pop", style: "trap", era: "2010s" },
      { name: "Drake Progression", pattern: ["i7", "iv7", "bVI", "V7"], category: "pop", style: "hip-hop", era: "2010s" },
      { name: "Weeknd Progression", pattern: ["i", "bVI", "iv", "V"], category: "pop", style: "dark-pop", era: "2020s" },
      { name: "Dua Lipa Progression", pattern: ["i", "bVI", "bIII", "bVII"], category: "pop", style: "dance-pop", era: "2020s" },
      { name: "Post Malone Progression", pattern: ["I", "vi", "IV", "I"], category: "pop", style: "melodic-rap", era: "2020s" },
      { name: "Juice WRLD Progression", pattern: ["vi", "IV", "I", "V"], category: "pop", style: "emo-rap", era: "2010s" },
      { name: "XXXTentacion Progression", pattern: ["i", "iv", "i", "V"], category: "pop", style: "emo-rap", era: "2010s" },
      { name: "Lil Peep Progression", pattern: ["i", "bVI", "bVII", "i"], category: "pop", style: "emo-rap", era: "2010s" }
    ],
    edm: [
      { name: "Future Bass Drop", pattern: ["I", "vi", "ii", "V"], category: "edm", style: "future-bass" },
      { name: "Progressive House", pattern: ["vi", "IV", "I", "V"], category: "edm", style: "progressive-house" },
      { name: "Tropical House", pattern: ["I", "V", "vi", "IV"], category: "edm", style: "tropical-house" },
      { name: "Deep House", pattern: ["i7", "i7", "i7", "i7"], category: "edm", style: "deep-house" },
      { name: "Tech House", pattern: ["i", "i", "bVI", "bVII"], category: "edm", style: "tech-house" },
      { name: "Dubstep Drop", pattern: ["i", "bII", "i", "bII"], category: "edm", style: "dubstep" },
      { name: "Future Garage", pattern: ["i", "iv", "bVI", "V"], category: "edm", style: "future-garage" },
      { name: "Melodic Dubstep", pattern: ["vi", "IV", "I", "V"], category: "edm", style: "melodic-dubstep" },
      { name: "Big Room House", pattern: ["I", "I", "I", "I"], category: "edm", style: "big-room" },
      { name: "Trance Progression", pattern: ["i", "bVII", "bVI", "V"], category: "edm", style: "trance" }
    ]
  },

  // BLUES PROGRESSIONS
  blues: {
    traditional: [
      { name: "12-Bar Blues", pattern: ["I7", "I7", "I7", "I7", "IV7", "IV7", "I7", "I7", "V7", "IV7", "I7", "V7"], category: "blues", bars: 12 },
      { name: "8-Bar Blues", pattern: ["I7", "I7", "IV7", "IV7", "I7", "V7", "I7", "V7"], category: "blues", bars: 8 },
      { name: "16-Bar Blues", pattern: ["I7", "I7", "I7", "I7", "I7", "I7", "I7", "I7", "IV7", "IV7", "I7", "I7", "V7", "IV7", "I7", "V7"], category: "blues", bars: 16 }
    ],
    jazz_blues: [
      { name: "Jazz Blues", pattern: ["I7", "IV7", "I7", "V7/IV", "IV7", "IV7", "I7", "VI7", "ii7", "V7", "I7", "ii7-V7"], category: "blues", style: "jazz" },
      { name: "Bird Blues", pattern: ["Imaj7", "V7/ii", "ii7", "V7", "I7", "IV7", "I7", "V7/vi", "vi7", "V7/V", "ii7", "V7"], category: "blues", style: "bebop" },
      { name: "Minor Blues", pattern: ["i7", "i7", "i7", "i7", "iv7", "iv7", "i7", "i7", "bVI7", "V7", "i7", "V7"], category: "blues", style: "minor" }
    ]
  },

  // GOSPEL PROGRESSIONS
  gospel: {
    traditional: [
      { name: "Gospel Turnaround", pattern: ["I", "I7/III", "IV", "iv", "I", "V7", "I"], category: "gospel" },
      { name: "Gospel Walk-Up", pattern: ["I", "I/III", "I/V", "I"], category: "gospel" },
      { name: "Gospel Walk-Down", pattern: ["I", "I/bVII", "IV/VI", "IV"], category: "gospel" },
      { name: "Plagal Gospel", pattern: ["I", "IV", "I/III", "IV", "iv", "I"], category: "gospel" }
    ]
  },

  // R&B/SOUL PROGRESSIONS
  rnb: {
    classic: [
      { name: "Neo-Soul Progression", pattern: ["i9", "iv9", "i9", "V7alt"], category: "rnb", style: "neo-soul" },
      { name: "R&B Turnaround", pattern: ["Imaj9", "iii7", "vi7", "ii7", "V7"], category: "rnb" },
      { name: "Smooth R&B", pattern: ["IVmaj7", "iii7", "ii7", "V7sus", "Imaj7"], category: "rnb" },
      { name: "90s R&B", pattern: ["i7", "i6", "i7", "i6", "iv7", "iv6", "i7", "V7"], category: "rnb", era: "90s" }
    ],
    modern: [
      { name: "The Weeknd R&B", pattern: ["i", "bVI", "iv", "V"], category: "rnb", era: "2020s" },
      { name: "Frank Ocean Progression", pattern: ["Imaj7", "iii7", "vi7", "IV"], category: "rnb", era: "2010s" },
      { name: "SZA Progression", pattern: ["i7", "bVImaj7", "iv7", "V7"], category: "rnb", era: "2020s" },
      { name: "Daniel Caesar Progression", pattern: ["Imaj9", "IVmaj9", "iii7", "vi7"], category: "rnb", era: "2010s" },
      { name: "H.E.R. Progression", pattern: ["ii7", "V7", "Imaj7", "VImaj7"], category: "rnb", era: "2020s" }
    ]
  },

  // METAL/ROCK PROGRESSIONS
  metal: {
    power: [
      { name: "Power Metal", pattern: ["i", "bVI", "bIII", "bVII"], category: "metal", style: "power" },
      { name: "Harmonic Minor Metal", pattern: ["i", "ii°", "V", "i"], category: "metal" },
      { name: "Phrygian Dominant Metal", pattern: ["I", "bII", "iv", "I"], category: "metal" },
      { name: "Gallop Progression", pattern: ["i", "bVI", "i", "bVII", "i"], category: "metal" }
    ],
    progressive: [
      { name: "Prog Metal Sequence", pattern: ["i", "#iv°", "V", "i", "bII", "V"], category: "metal", style: "progressive" },
      { name: "Dream Theater Progression", pattern: ["i", "bII", "bIII", "iv", "V", "bVI", "bVII"], category: "metal", style: "progressive" },
      { name: "Tool Progression", pattern: ["i", "bII", "i", "bVII"], category: "metal", style: "progressive" },
      { name: "Opeth Progression", pattern: ["i", "III", "bVII", "iv", "i"], category: "metal", style: "progressive-death" }
    ]
  },

  // CHROMATIC PROGRESSIONS
  chromatic: {
    mediant: [
      { name: "Chromatic Mediant", pattern: ["I", "bIII", "I"], category: "chromatic", type: "mediant" },
      { name: "Double Chromatic Mediant", pattern: ["I", "bIII", "bVI", "I"], category: "chromatic", type: "mediant" },
      { name: "Film Score Mediant", pattern: ["I", "bVI", "bIII", "I"], category: "chromatic", type: "mediant" }
    ],
    linear: [
      { name: "Chromatic Descent", pattern: ["I", "V7/vi", "vi", "V7/V", "V", "V7/IV", "IV", "V7"], category: "chromatic", type: "linear" },
      { name: "Line Cliché", pattern: ["i", "i/VII", "i/bVII", "i/VI"], category: "chromatic", type: "cliche" },
      { name: "Chromatic Bass", pattern: ["I", "I+", "I6", "I7"], category: "chromatic", type: "bass" }
    ]
  },

  // FILM & TV SCORING PROGRESSIONS
  filmScoring: {
    heroic: [
      { name: "Superman Theme", pattern: ["I", "V", "vi", "IV", "I", "V", "I"], category: "film", mood: "heroic" },
      { name: "Marvel Heroic", pattern: ["I", "bVII", "IV", "I", "V", "vi", "IV", "I"], category: "film", mood: "heroic" },
      { name: "Epic Battle", pattern: ["i", "bVI", "bIII", "bVII", "i"], category: "film", mood: "heroic" },
      { name: "Triumphant Resolution", pattern: ["IV", "V", "vi", "I", "IV", "V", "I"], category: "film", mood: "heroic" },
      { name: "Hero's Journey", pattern: ["I", "V/V", "V", "vi", "IV", "I", "V", "I"], category: "film", mood: "heroic" },
      { name: "Victory March", pattern: ["I", "I", "IV", "IV", "V", "V", "I", "I"], category: "film", mood: "heroic" }
    ],
    romantic: [
      { name: "Love Theme", pattern: ["I", "iii", "vi", "IV", "ii", "V", "I"], category: "film", mood: "romantic" },
      { name: "Romantic Montage", pattern: ["Imaj7", "IVmaj7", "V7sus", "Imaj7"], category: "film", mood: "romantic" },
      { name: "First Kiss", pattern: ["I", "vi", "ii", "V", "I"], category: "film", mood: "romantic" },
      { name: "Wedding Scene", pattern: ["I", "IV", "I", "V", "vi", "IV", "V", "I"], category: "film", mood: "romantic" },
      { name: "Love at First Sight", pattern: ["I", "I+", "vi", "IV", "ii", "V", "I"], category: "film", mood: "romantic" },
      { name: "Bittersweet Love", pattern: ["i", "III", "bVI", "iv", "i"], category: "film", mood: "romantic" }
    ],
    suspense: [
      { name: "Hitchcock Suspense", pattern: ["i", "bii", "i", "V"], category: "film", mood: "suspense" },
      { name: "Building Tension", pattern: ["i", "i+", "i6", "i7"], category: "film", mood: "suspense" },
      { name: "Spy Theme", pattern: ["i", "bII", "i", "V", "i"], category: "film", mood: "suspense" },
      { name: "Chase Scene", pattern: ["i", "bVI", "V", "i", "bII", "V"], category: "film", mood: "suspense" },
      { name: "Thriller Progression", pattern: ["i", "#iv°", "V", "i"], category: "film", mood: "suspense" },
      { name: "Mystery Unfolds", pattern: ["i", "ii°", "V/V", "V", "i"], category: "film", mood: "suspense" },
      { name: "Psychological Thriller", pattern: ["i", "bii", "ii°", "V+", "i"], category: "film", mood: "suspense" }
    ],
    dark: [
      { name: "Horror Theme", pattern: ["i", "bii", "i", "bii"], category: "film", mood: "dark" },
      { name: "Evil Presence", pattern: ["i", "bv", "i", "bii"], category: "film", mood: "dark" },
      { name: "Dark Knight", pattern: ["i", "bII", "bvi", "V"], category: "film", mood: "dark" },
      { name: "Villain Theme", pattern: ["i", "bII", "bV", "i"], category: "film", mood: "dark" },
      { name: "Nightmare Sequence", pattern: ["i°", "bii°", "ii°", "biii°"], category: "film", mood: "dark" },
      { name: "Gothic Horror", pattern: ["i", "iv", "bII", "V+", "i"], category: "film", mood: "dark" },
      { name: "Supernatural", pattern: ["i", "bvi", "biii", "V", "i"], category: "film", mood: "dark" }
    ],
    adventure: [
      { name: "Pirates Theme", pattern: ["i", "bVII", "bVI", "V", "i"], category: "film", mood: "adventure" },
      { name: "Indiana Jones Type", pattern: ["I", "bVII", "IV", "I", "V", "I"], category: "film", mood: "adventure" },
      { name: "Quest Beginning", pattern: ["I", "V", "vi", "IV", "I", "V", "I"], category: "film", mood: "adventure" },
      { name: "Jungle Adventure", pattern: ["i", "III", "bVII", "iv", "i"], category: "film", mood: "adventure" },
      { name: "Space Exploration", pattern: ["I", "bII", "bIII", "IV", "V", "I"], category: "film", mood: "adventure" },
      { name: "Discovery Theme", pattern: ["I", "II", "IV", "V", "I"], category: "film", mood: "adventure" }
    ],
    emotional: [
      { name: "Sad Farewell", pattern: ["i", "bVI", "iv", "V", "i"], category: "film", mood: "emotional" },
      { name: "Death Scene", pattern: ["i", "iv", "i", "V", "i"], category: "film", mood: "emotional" },
      { name: "Redemption", pattern: ["i", "bVI", "bIII", "bVII", "I"], category: "film", mood: "emotional" },
      { name: "Sacrifice Theme", pattern: ["i", "v", "iv", "bII", "i"], category: "film", mood: "emotional" },
      { name: "Memory Montage", pattern: ["I", "vi", "IV", "I", "V", "vi"], category: "film", mood: "emotional" },
      { name: "Reunion", pattern: ["I", "iii", "vi", "ii", "V", "I"], category: "film", mood: "emotional" },
      { name: "Hope Theme", pattern: ["i", "III", "bVI", "bVII", "I"], category: "film", mood: "emotional" }
    ],
    fantasy: [
      { name: "Magic Theme", pattern: ["I", "bIII", "IV", "bVI", "bVII", "I"], category: "film", mood: "fantasy" },
      { name: "Elvish Progression", pattern: ["I", "II", "iii", "VI", "I"], category: "film", mood: "fantasy" },
      { name: "Dragon Flight", pattern: ["i", "bVI", "bIII", "bVII", "i"], category: "film", mood: "fantasy" },
      { name: "Wizard Theme", pattern: ["I", "#IV°", "V", "I", "bVI", "I"], category: "film", mood: "fantasy" },
      { name: "Fairy Tale", pattern: ["I", "vi", "IV", "ii", "V", "I"], category: "film", mood: "fantasy" },
      { name: "Medieval Castle", pattern: ["i", "bVII", "bVI", "v", "i"], category: "film", mood: "fantasy" },
      { name: "Mystical Forest", pattern: ["Imaj7", "bIImaj7", "IVmaj7", "Vmaj7"], category: "film", mood: "fantasy" }
    ],
    scifi: [
      { name: "Space Opera", pattern: ["I", "bII", "I", "V", "bVI", "I"], category: "film", mood: "scifi" },
      { name: "Alien Encounter", pattern: ["I", "bV", "bII", "V", "I"], category: "film", mood: "scifi" },
      { name: "Time Travel", pattern: ["I", "V/V", "V", "V/I", "I"], category: "film", mood: "scifi" },
      { name: "Dystopian Future", pattern: ["i", "bii", "iv", "bv", "i"], category: "film", mood: "scifi" },
      { name: "Technology Theme", pattern: ["I", "II", "bIII", "IV", "bV", "I"], category: "film", mood: "scifi" },
      { name: "Cyberpunk", pattern: ["i", "bVI", "bII", "V", "i"], category: "film", mood: "scifi" }
    ],
    action: [
      { name: "Car Chase", pattern: ["i", "bVI", "bVII", "i"], category: "film", mood: "action" },
      { name: "Fight Scene", pattern: ["i", "bII", "i", "V", "i"], category: "film", mood: "action" },
      { name: "Explosion Sequence", pattern: ["I", "bVII", "IV", "I"], category: "film", mood: "action" },
      { name: "Mission Impossible Type", pattern: ["i", "bII", "bVI", "V"], category: "film", mood: "action" },
      { name: "Heist Theme", pattern: ["i7", "i7", "bVI7", "V7"], category: "film", mood: "action" },
      { name: "Countdown", pattern: ["i", "V", "i", "V", "i"], category: "film", mood: "action" }
    ],
    comedy: [
      { name: "Slapstick", pattern: ["I", "V", "I", "V", "I"], category: "film", mood: "comedy" },
      { name: "Quirky Character", pattern: ["I", "bII", "I", "V", "I"], category: "film", mood: "comedy" },
      { name: "Rom-Com Montage", pattern: ["I", "vi", "IV", "V"], category: "film", mood: "comedy" },
      { name: "Silly Walk", pattern: ["I", "I7", "IV", "iv", "I"], category: "film", mood: "comedy" },
      { name: "Cartoon Theme", pattern: ["I", "II", "V", "I"], category: "film", mood: "comedy" }
    ],
    western: [
      { name: "Cowboy Theme", pattern: ["I", "IV", "I", "V", "I"], category: "film", mood: "western" },
      { name: "Showdown", pattern: ["i", "bVI", "V", "i"], category: "film", mood: "western" },
      { name: "Riding Into Sunset", pattern: ["I", "bVII", "IV", "I"], category: "film", mood: "western" },
      { name: "Saloon Piano", pattern: ["I", "I7", "IV", "IV", "I", "V", "I"], category: "film", mood: "western" },
      { name: "Desert Theme", pattern: ["i", "bII", "i", "v", "i"], category: "film", mood: "western" }
    ],
    period: [
      { name: "Victorian Era", pattern: ["I", "V6", "I6/4", "V7", "I"], category: "film", mood: "period" },
      { name: "1920s Jazz Age", pattern: ["I6", "VI7", "ii7", "V7"], category: "film", mood: "period" },
      { name: "1950s Nostalgia", pattern: ["I", "vi", "IV", "V"], category: "film", mood: "period" },
      { name: "Medieval Period", pattern: ["i", "bVII", "bVI", "V", "i"], category: "film", mood: "period" },
      { name: "Renaissance Court", pattern: ["I", "IV", "I", "V", "I"], category: "film", mood: "period" }
    ]
  },

  // WORLD MUSIC PROGRESSIONS
  world: {
    latin: [
      { name: "Bossa Nova", pattern: ["Imaj7", "Imaj7", "ii7", "ii7", "iii7", "VI7", "ii7", "V7"], category: "world", style: "bossa-nova", region: "brazil" },
      { name: "Samba Progression", pattern: ["I", "I", "ii", "V", "ii", "V", "I", "I"], category: "world", style: "samba", region: "brazil" },
      { name: "Salsa Montuno", pattern: ["I", "IV", "V", "IV"], category: "world", style: "salsa", region: "cuba" },
      { name: "Bolero", pattern: ["I", "I", "ii", "V", "V", "V", "I", "I"], category: "world", style: "bolero", region: "cuba" },
      { name: "Tango Progression", pattern: ["i", "V", "i", "iv", "V", "i"], category: "world", style: "tango", region: "argentina" },
      { name: "Bachata", pattern: ["i", "V", "i", "iv"], category: "world", style: "bachata", region: "dominican" },
      { name: "Reggaeton", pattern: ["i", "bVI", "bIII", "bVII"], category: "world", style: "reggaeton", region: "puerto-rico" },
      { name: "Cumbia", pattern: ["I", "IV", "V", "I"], category: "world", style: "cumbia", region: "colombia" }
    ],
    african: [
      { name: "Afrobeat", pattern: ["I7", "I7", "IV7", "IV7"], category: "world", style: "afrobeat", region: "west-africa" },
      { name: "Highlife", pattern: ["I", "IV", "I", "V", "I"], category: "world", style: "highlife", region: "ghana" },
      { name: "Soukous", pattern: ["I", "IV", "V", "I"], category: "world", style: "soukous", region: "congo" },
      { name: "Makossa", pattern: ["I", "V", "vi", "IV"], category: "world", style: "makossa", region: "cameroon" },
      { name: "Mbaqanga", pattern: ["I", "IV", "I", "V"], category: "world", style: "mbaqanga", region: "south-africa" },
      { name: "Ethiopian Jazz", pattern: ["i", "iv", "V", "i"], category: "world", style: "ethio-jazz", region: "ethiopia" }
    ],
    middle_eastern: [
      { name: "Maqam Hijaz", pattern: ["I", "bII", "III", "IV", "V", "bVI", "VII", "I"], category: "world", style: "maqam", region: "middle-east" },
      { name: "Turkish Progression", pattern: ["i", "bII", "V", "i"], category: "world", style: "turkish", region: "turkey" },
      { name: "Arabic Pop", pattern: ["i", "bVII", "bVI", "V"], category: "world", style: "arabic-pop", region: "middle-east" },
      { name: "Persian Dastgah", pattern: ["I", "ii", "iii", "IV", "V", "vi", "VII", "I"], category: "world", style: "persian", region: "iran" }
    ],
    asian: [
      { name: "Pentatonic Chinese", pattern: ["I", "ii", "iii", "V", "vi"], category: "world", style: "chinese", region: "china" },
      { name: "Japanese Enka", pattern: ["I", "V", "vi", "IV"], category: "world", style: "enka", region: "japan" },
      { name: "K-Pop Progression", pattern: ["I", "V", "vi", "IV"], category: "world", style: "k-pop", region: "korea" },
      { name: "Bollywood Classic", pattern: ["I", "IV", "V", "I"], category: "world", style: "bollywood", region: "india" },
      { name: "Raga Rock", pattern: ["I", "bII", "IV", "V"], category: "world", style: "raga-rock", region: "india" },
      { name: "Gamelan Inspired", pattern: ["i", "bii", "iv", "v"], category: "world", style: "gamelan", region: "indonesia" }
    ],
    caribbean: [
      { name: "Reggae One Drop", pattern: ["I", "V", "vi", "IV"], category: "world", style: "reggae", region: "jamaica" },
      { name: "Ska", pattern: ["I", "IV", "V", "I"], category: "world", style: "ska", region: "jamaica" },
      { name: "Calypso", pattern: ["I", "I", "V", "V", "V", "V", "I", "I"], category: "world", style: "calypso", region: "trinidad" },
      { name: "Soca", pattern: ["I", "V", "vi", "IV"], category: "world", style: "soca", region: "trinidad" },
      { name: "Zouk", pattern: ["I", "vi", "IV", "V"], category: "world", style: "zouk", region: "martinique" }
    ],
    european_folk: [
      { name: "Celtic", pattern: ["I", "bVII", "IV", "I"], category: "world", style: "celtic", region: "ireland" },
      { name: "Flamenco", pattern: ["i", "bVII", "bVI", "V"], category: "world", style: "flamenco", region: "spain" },
      { name: "Klezmer", pattern: ["i", "iv", "V", "i"], category: "world", style: "klezmer", region: "eastern-europe" },
      { name: "Balkan", pattern: ["i", "bII", "V", "i"], category: "world", style: "balkan", region: "balkans" },
      { name: "Greek Rebetiko", pattern: ["i", "iv", "V", "i"], category: "world", style: "rebetiko", region: "greece" }
    ]
  }
};

// Implement proper pattern matching with fuzzy recognition
function findPattern(chordSequence, tolerance = 0.8) {
  const matches = [];
  const allPatterns = [];
  
  function extractPatterns(obj, path = []) {
    for (const key in obj) {
      if (Array.isArray(obj[key])) {
        obj[key].forEach(pattern => {
          allPatterns.push({
            ...pattern,
            path: [...path, key]
          });
        });
      } else if (typeof obj[key] === 'object') {
        extractPatterns(obj[key], [...path, key]);
      }
    }
  }
  
  extractPatterns(progressionDatabase);
  
  allPatterns.forEach(patternObj => {
    const pattern = patternObj.pattern;
    
    for (let i = 0; i <= chordSequence.length - pattern.length; i++) {
      const subsequence = chordSequence.slice(i, i + pattern.length);
      const similarity = calculateSimilarity(subsequence, pattern);
      
      if (similarity >= tolerance) {
        matches.push({
          ...patternObj,
          startIndex: i,
          endIndex: i + pattern.length - 1,
          similarity: similarity,
          matched: subsequence
        });
      }
    }
  });
  
  return matches.sort((a, b) => b.similarity - a.similarity);
}

// Enhanced similarity calculation with chord variation handling
function calculateSimilarity(seq1, seq2) {
  if (seq1.length !== seq2.length) return 0;
  
  let matches = 0;
  for (let i = 0; i < seq1.length; i++) {
    if (chordsAreEquivalent(seq1[i], seq2[i])) {
      matches++;
    }
  }
  
  return matches / seq1.length;
}

// Sophisticated chord comparison that handles variations
function chordsAreEquivalent(chord1, chord2) {
  // Normalize chord symbols for comparison
  const normalize = (chord) => {
    // Remove chord positions and inversions for basic comparison
    let normalized = chord.replace(/6\/4|6\/5|4\/3|6|4\/2/g, '');
    
    // Handle slash chords - compare just the root chord
    if (normalized.includes('/')) {
      normalized = normalized.split('/')[0];
    }
    
    // Standardize notation
    normalized = normalized
      .replace(/maj/gi, 'M')
      .replace(/min/gi, 'm')
      .replace(/dim/gi, '°')
      .replace(/aug/gi, '+')
      .replace(/alt/gi, '#5b9')
      .toUpperCase();
    
    return normalized;
  };
  
  const norm1 = normalize(chord1);
  const norm2 = normalize(chord2);
  
  // Exact match
  if (norm1 === norm2) return true;
  
  // Check if chords share the same root and basic quality
  const getRoot = (chord) => {
    const roots = ['C#', 'DB', 'D#', 'EB', 'F#', 'GB', 'G#', 'AB', 'A#', 'BB',
                   'C', 'D', 'E', 'F', 'G', 'A', 'B'];
    for (const root of roots) {
      if (chord.startsWith(root)) return root;
    }
    return '';
  };
  
  const root1 = getRoot(norm1);
  const root2 = getRoot(norm2);
  
  if (root1 !== root2) return false;
  
  // Check if basic chord quality matches (major/minor/dim/aug)
  const quality1 = norm1.substring(root1.length);
  const quality2 = norm2.substring(root2.length);
  
  // Consider 7th chords equivalent to triads for pattern matching
  const simplify = (q) => {
    if (q.includes('M7') || q.includes('7')) return q.replace(/M?7.*/, '');
    return q;
  };
  
  return simplify(quality1) === simplify(quality2);
}

// Transpose pattern from Roman numerals to actual key
function transposePattern(pattern, key) {
  const keyRoot = key.replace(/m|maj|min/gi, '');
  const isMinor = key.toLowerCase().includes('m');
  
  const majorIntervals = {
    'I': 0, 'II': 2, 'III': 4, 'IV': 5, 'V': 7, 'VI': 9, 'VII': 11,
    'i': 0, 'ii': 2, 'iii': 4, 'iv': 5, 'v': 7, 'vi': 9, 'vii': 11
  };
  
  const minorIntervals = {
    'I': 0, 'II': 2, 'III': 3, 'IV': 5, 'V': 7, 'VI': 8, 'VII': 10,
    'i': 0, 'ii': 2, 'iii': 3, 'iv': 5, 'v': 7, 'vi': 8, 'vii': 10
  };
  
  const intervals = isMinor ? minorIntervals : majorIntervals;
  const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  
  const rootIndex = notes.indexOf(keyRoot);
  if (rootIndex === -1) return pattern;
  
  return pattern.map(romanNumeral => {
    // Handle complex numerals with alterations
    let baseNumeral = romanNumeral.replace(/[b#°+7965\/\-]/g, '');
    let extras = romanNumeral.substring(baseNumeral.length);
    
    // Handle alterations
    let alteration = 0;
    if (romanNumeral.startsWith('b')) {
      alteration = -1;
      baseNumeral = baseNumeral.substring(1);
    } else if (romanNumeral.startsWith('#')) {
      alteration = 1;
      baseNumeral = baseNumeral.substring(1);
    }
    
    const interval = intervals[baseNumeral.toUpperCase()] || 0;
    const noteIndex = (rootIndex + interval + alteration + 12) % 12;
    const note = notes[noteIndex];
    
    // Determine chord quality
    let quality = '';
    if (baseNumeral === baseNumeral.toLowerCase() && baseNumeral !== baseNumeral.toUpperCase()) {
      quality = 'm';
    }
    
    return note + quality + extras;
  });
}

// Get pattern suggestions based on current progression
function getPatternSuggestions(currentProgression, maxSuggestions = 5) {
  if (currentProgression.length < 2) return [];
  
  const allPatterns = [];
  
  function extractPatterns(obj) {
    for (const key in obj) {
      if (Array.isArray(obj[key])) {
        obj[key].forEach(pattern => allPatterns.push(pattern));
      } else if (typeof obj[key] === 'object') {
        extractPatterns(obj[key]);
      }
    }
  }
  
  extractPatterns(progressionDatabase);
  
  // Find patterns that start with the current progression
  const suggestions = [];
  const lastChords = currentProgression.slice(-3); // Look at last 3 chords
  
  allPatterns.forEach(patternObj => {
    const pattern = patternObj.pattern;
    
    // Check if pattern contains the last few chords
    for (let i = 0; i < pattern.length - 1; i++) {
      let matchCount = 0;
      for (let j = 0; j < lastChords.length && i + j < pattern.length; j++) {
        if (chordsAreEquivalent(lastChords[j], pattern[i + j])) {
          matchCount++;
        }
      }
      
      if (matchCount >= 2 && i + lastChords.length < pattern.length) {
        // Found a match, suggest the next chord(s)
        suggestions.push({
          pattern: patternObj,
          nextChords: pattern.slice(i + lastChords.length, i + lastChords.length + 3),
          confidence: matchCount / lastChords.length
        });
      }
    }
  });
  
  // Sort by confidence and return top suggestions
  return suggestions
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, maxSuggestions);
}

// Export enhanced functions
window.progressionDatabase = progressionDatabase;
window.findPattern = findPattern;
window.transposePattern = transposePattern;
window.getPatternSuggestions = getPatternSuggestions;
window.chordsAreEquivalent = chordsAreEquivalent;