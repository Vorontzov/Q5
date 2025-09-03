// Musical Constants and Core Data
// Extracted from original music-theory.js

// Complete note mappings including all enharmonic equivalents
export const noteToNumber = {
    'C': 0, 'B#': 0,
    'C#': 1, 'Db': 1,
    'D': 2,
    'D#': 3, 'Eb': 3,
    'E': 4, 'Fb': 4,
    'E#': 5, 'F': 5,
    'F#': 6, 'Gb': 6,
    'G': 7,
    'G#': 8, 'Ab': 8,
    'A': 9,
    'A#': 10, 'Bb': 10,
    'B': 11, 'Cb': 11
};

export const numberToNote = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export const possibleRoots = ['C#', 'Db', 'D#', 'Eb', 'E#', 'Fb', 'F#', 'Gb', 'G#', 'Ab', 'A#', 'Bb', 'B#', 'Cb',
                              'C', 'D', 'E', 'F', 'G', 'A', 'B'];

// Musical intervals in semitones
export const intervals = {
    unison: 0,
    minorSecond: 1,
    majorSecond: 2,
    minorThird: 3,
    majorThird: 4,
    perfectFourth: 5,
    tritone: 6,
    perfectFifth: 7,
    minorSixth: 8,
    majorSixth: 9,
    minorSeventh: 10,
    majorSeventh: 11,
    octave: 12
};

// Chord quality definitions
export const chordQualities = {
    major: { intervals: [0, 4, 7], symbol: '' },
    minor: { intervals: [0, 3, 7], symbol: 'm' },
    diminished: { intervals: [0, 3, 6], symbol: 'dim' },
    augmented: { intervals: [0, 4, 8], symbol: 'aug' },
    sus2: { intervals: [0, 2, 7], symbol: 'sus2' },
    sus4: { intervals: [0, 5, 7], symbol: 'sus4' }
};

// Musical modes
export const modes = {
    ionian: [0, 2, 4, 5, 7, 9, 11],      // Major scale
    dorian: [0, 2, 3, 5, 7, 9, 10],      // Natural minor with raised 6th
    phrygian: [0, 1, 3, 5, 7, 8, 10],    // Natural minor with lowered 2nd
    lydian: [0, 2, 4, 6, 7, 9, 11],      // Major with raised 4th
    mixolydian: [0, 2, 4, 5, 7, 9, 10],  // Major with lowered 7th
    aeolian: [0, 2, 3, 5, 7, 8, 10],     // Natural minor
    locrian: [0, 1, 3, 5, 6, 8, 10]      // Natural minor with lowered 2nd and 5th
};