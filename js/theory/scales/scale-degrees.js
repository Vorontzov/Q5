// Scale Degrees and Scale Analysis
// Handles scale degree analysis and chord-scale relationships

import { NoteMappings } from '../notes/note-mappings.js';
import { modes } from '../../config/constants.js';

export class ScaleDegrees {
    // Roman numeral mappings
    static romanNumerals = {
        major: ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'],
        minor: ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII']
    };

    // Scale degree names
    static degreeNames = [
        'Tonic', 'Supertonic', 'Mediant', 'Subdominant',
        'Dominant', 'Submediant', 'Leading Tone'
    ];

    // Get scale degrees for a key
    static getScaleDegrees(key, mode = 'major') {
        const keyNum = NoteMappings.noteNameToNumber(key);
        if (keyNum === undefined) {
            throw new Error(`Invalid key: ${key}`);
        }

        const scalePattern = mode === 'minor' ? modes.aeolian : modes.ionian;
        
        return scalePattern.map((interval, index) => ({
            degree: index + 1,
            note: NoteMappings.numberToNoteName((keyNum + interval) % 12),
            interval: interval,
            name: this.degreeNames[index],
            romanNumeral: this.romanNumerals[mode][index]
        }));
    }

    // Get scale degree for a specific note in a key
    static getScaleDegree(note, key, mode = 'major') {
        const noteNum = NoteMappings.noteNameToNumber(note);
        const keyNum = NoteMappings.noteNameToNumber(key);
        
        if (noteNum === undefined || keyNum === undefined) {
            return null;
        }

        const scaleDegrees = this.getScaleDegrees(key, mode);
        const degree = scaleDegrees.find(d => 
            NoteMappings.noteNameToNumber(d.note) === noteNum
        );

        return degree || {
            degree: null,
            note: note,
            interval: (noteNum - keyNum + 12) % 12,
            name: 'Chromatic',
            romanNumeral: null,
            isChromatic: true
        };
    }

    // Analyze chord in terms of scale degrees
    static analyzeChordInKey(chordSymbol, key, mode = 'major') {
        // Extract root from chord symbol
        const rootMatch = chordSymbol.match(/^([A-G][#b]?)/);
        if (!rootMatch) {
            return null;
        }

        const root = rootMatch[1];
        const scaleDegree = this.getScaleDegree(root, key, mode);

        return {
            chord: chordSymbol,
            root: root,
            scaleDegree: scaleDegree,
            function: this.getChordFunction(scaleDegree.degree, mode),
            isNatural: !scaleDegree.isChromatic,
            analysis: `${scaleDegree.romanNumeral || scaleDegree.degree} in ${key} ${mode}`
        };
    }

    // Get harmonic function of scale degree
    static getChordFunction(degree, mode = 'major') {
        const functions = {
            major: {
                1: 'Tonic',
                2: 'Subdominant',
                3: 'Tonic',
                4: 'Subdominant', 
                5: 'Dominant',
                6: 'Subdominant',
                7: 'Dominant'
            },
            minor: {
                1: 'Tonic',
                2: 'Subdominant',
                3: 'Tonic',
                4: 'Subdominant',
                5: 'Dominant',
                6: 'Subdominant', 
                7: 'Subtonic'
            }
        };

        return functions[mode]?.[degree] || 'Chromatic';
    }

    // Analyze progression in Roman numerals
    static analyzeProgression(chords, key, mode = 'major') {
        return chords.map(chord => this.analyzeChordInKey(chord, key, mode));
    }

    // Convert chord progression to Roman numerals
    static toRomanNumerals(chords, key, mode = 'major') {
        return this.analyzeProgression(chords, key, mode)
            .map(analysis => analysis.scaleDegree.romanNumeral || analysis.chord);
    }

    // Get chord suggestions for scale degree
    static getChordSuggestions(degree, key, mode = 'major') {
        const scaleDegrees = this.getScaleDegrees(key, mode);
        const targetDegree = scaleDegrees[degree - 1];
        
        if (!targetDegree) {
            return [];
        }

        const suggestions = [];
        const root = targetDegree.note;

        // Basic triad
        if (mode === 'major') {
            switch (degree) {
                case 1: case 4: case 5:
                    suggestions.push(`${root}`, `${root}maj7`);
                    break;
                case 2: case 3: case 6:
                    suggestions.push(`${root}m`, `${root}m7`);
                    break;
                case 7:
                    suggestions.push(`${root}dim`, `${root}m7b5`);
                    break;
            }
        } else {
            switch (degree) {
                case 1: case 4: case 5:
                    suggestions.push(`${root}m`, `${root}m7`);
                    break;
                case 3: case 6: case 7:
                    suggestions.push(`${root}`, `${root}maj7`);
                    break;
                case 2:
                    suggestions.push(`${root}dim`, `${root}m7b5`);
                    break;
            }
        }

        return suggestions;
    }

    // Check if chord fits scale
    static fitsScale(chordSymbol, key, mode = 'major') {
        const analysis = this.analyzeChordInKey(chordSymbol, key, mode);
        return analysis && analysis.isNatural;
    }

    // Get secondary dominants
    static getSecondaryDominants(key, mode = 'major') {
        const scaleDegrees = this.getScaleDegrees(key, mode);
        const secondaryDominants = [];

        scaleDegrees.forEach((degree, index) => {
            if (index > 0) { // Skip tonic
                const targetNote = degree.note;
                const dominantNote = NoteMappings.transposeNote(targetNote, 7);
                
                secondaryDominants.push({
                    symbol: `${dominantNote}7`,
                    target: targetNote,
                    function: `V/${degree.romanNumeral}`,
                    description: `Secondary dominant of ${degree.romanNumeral}`
                });
            }
        });

        return secondaryDominants;
    }

    // Get substitution chords
    static getSubstitutions(chordSymbol, key, mode = 'major') {
        const analysis = this.analyzeChordInKey(chordSymbol, key, mode);
        if (!analysis) return [];

        const substitutions = [];
        const degree = analysis.scaleDegree.degree;

        // Common substitutions based on function
        switch (analysis.function) {
            case 'Tonic':
                // Add vi for I, iii for I
                if (degree === 1) {
                    substitutions.push(this.getChordByDegree(6, key, mode));
                }
                if (degree === 3) {
                    substitutions.push(this.getChordByDegree(1, key, mode));
                }
                break;
                
            case 'Subdominant':
                // ii for IV, IV for ii
                if (degree === 4) {
                    substitutions.push(this.getChordByDegree(2, key, mode));
                }
                if (degree === 2) {
                    substitutions.push(this.getChordByDegree(4, key, mode));
                }
                break;
                
            case 'Dominant':
                // vii° for V
                if (degree === 5) {
                    substitutions.push(this.getChordByDegree(7, key, mode));
                }
                break;
        }

        return substitutions;
    }

    // Get chord by scale degree
    static getChordByDegree(degree, key, mode = 'major') {
        const scaleDegrees = this.getScaleDegrees(key, mode);
        const targetDegree = scaleDegrees[degree - 1];
        
        if (!targetDegree) return null;

        const root = targetDegree.note;
        const romanNumeral = targetDegree.romanNumeral;

        // Determine chord quality from Roman numeral
        if (romanNumeral.includes('°')) {
            return `${root}dim`;
        } else if (romanNumeral === romanNumeral.toLowerCase()) {
            return `${root}m`;
        } else {
            return root;
        }
    }
}