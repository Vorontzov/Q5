// Chord Identifier - Identifies chords from note collections
// Reverse of chord building - determines chord symbol from notes

import { NoteMappings } from '../notes/note-mappings.js';

export class ChordIdentifier {
    // Chord patterns for identification
    static chordPatterns = {
        // Triads
        '4,7': { symbol: '', name: 'Major' },
        '3,7': { symbol: 'm', name: 'Minor' },
        '3,6': { symbol: 'dim', name: 'Diminished' },
        '4,8': { symbol: 'aug', name: 'Augmented' },
        
        // Suspended chords
        '2,7': { symbol: 'sus2', name: 'Suspended 2nd' },
        '5,7': { symbol: 'sus4', name: 'Suspended 4th' },
        
        // Seventh chords
        '4,7,11': { symbol: 'maj7', name: 'Major 7th' },
        '3,7,10': { symbol: 'm7', name: 'Minor 7th' },
        '4,7,10': { symbol: '7', name: 'Dominant 7th' },
        '3,6,9': { symbol: 'dim7', name: 'Diminished 7th' },
        '3,6,10': { symbol: 'm7b5', name: 'Half-diminished 7th' },
        '4,8,10': { symbol: 'aug7', name: 'Augmented 7th' },
        '4,8,11': { symbol: 'augmaj7', name: 'Augmented Major 7th' },
        
        // Sixth chords
        '4,7,9': { symbol: '6', name: 'Major 6th' },
        '3,7,9': { symbol: 'm6', name: 'Minor 6th' },
        
        // Ninth chords
        '4,7,10,2': { symbol: '9', name: 'Dominant 9th' },
        '3,7,10,2': { symbol: 'm9', name: 'Minor 9th' },
        '4,7,11,2': { symbol: 'maj9', name: 'Major 9th' },
        
        // Altered chords
        '4,6,10': { symbol: '7b5', name: 'Dominant 7th flat 5' },
        '4,8,10': { symbol: '7#5', name: 'Dominant 7th sharp 5' },
        '4,7,10,1': { symbol: '7b9', name: 'Dominant 7th flat 9' },
        '4,7,10,3': { symbol: '7#9', name: 'Dominant 7th sharp 9' },
        
        // Eleventh chords
        '4,7,10,2,5': { symbol: '11', name: 'Dominant 11th' },
        '3,7,10,2,5': { symbol: 'm11', name: 'Minor 11th' },
        '4,7,11,2,5': { symbol: 'maj11', name: 'Major 11th' },
        
        // Thirteenth chords
        '4,7,10,2,9': { symbol: '13', name: 'Dominant 13th' },
        '3,7,10,2,9': { symbol: 'm13', name: 'Minor 13th' },
        '4,7,11,2,9': { symbol: 'maj13', name: 'Major 13th' }
    };

    // Identify chord from array of note names
    static identify(notes, considerInversions = true) {
        if (!notes || notes.length === 0) {
            return null;
        }

        // Filter out duplicates and invalid notes
        const validNotes = [...new Set(notes)].filter(note => 
            NoteMappings.isValidNoteName(note)
        );

        if (validNotes.length < 2) {
            return null;
        }

        // Try each note as potential root
        const identifications = [];
        
        for (let i = 0; i < validNotes.length; i++) {
            const potentialRoot = validNotes[i];
            const identification = this.identifyWithRoot(validNotes, potentialRoot);
            
            if (identification) {
                identification.inversion = i;
                identification.isRootPosition = i === 0;
                identifications.push(identification);
            }
        }

        if (identifications.length === 0) {
            return null;
        }

        // Sort by confidence and return best match
        identifications.sort((a, b) => b.confidence - a.confidence);
        
        return considerInversions ? identifications[0] : 
               identifications.find(id => id.isRootPosition) || identifications[0];
    }

    // Identify chord with specific root
    static identifyWithRoot(notes, root) {
        const rootNum = NoteMappings.noteNameToNumber(root);
        if (rootNum === undefined) {
            return null;
        }

        // Calculate intervals from root
        const intervals = notes
            .filter(note => note !== root)
            .map(note => {
                const noteNum = NoteMappings.noteNameToNumber(note);
                return (noteNum - rootNum + 12) % 12;
            })
            .sort((a, b) => a - b);

        // Create interval signature
        const intervalSignature = intervals.join(',');
        
        // Look for exact match first
        let pattern = this.chordPatterns[intervalSignature];
        
        if (pattern) {
            return {
                root: root,
                symbol: root + pattern.symbol,
                name: `${root} ${pattern.name}`,
                intervals: intervals,
                notes: notes,
                confidence: 1.0,
                matchType: 'exact'
            };
        }

        // Try partial matches for complex chords
        pattern = this.findPartialMatch(intervals);
        
        if (pattern) {
            return {
                root: root,
                symbol: root + pattern.symbol,
                name: `${root} ${pattern.name}`,
                intervals: intervals,
                notes: notes,
                confidence: pattern.confidence,
                matchType: 'partial'
            };
        }

        // Create generic identification for unknown chords
        return {
            root: root,
            symbol: this.createGenericSymbol(root, intervals),
            name: `${root} chord`,
            intervals: intervals,
            notes: notes,
            confidence: 0.3,
            matchType: 'generic'
        };
    }

    // Find partial matches for complex chords
    static findPartialMatch(intervals) {
        const signatures = Object.keys(this.chordPatterns);
        let bestMatch = null;
        let bestScore = 0;

        for (const signature of signatures) {
            const patternIntervals = signature.split(',').map(i => parseInt(i));
            const matchScore = this.calculateMatchScore(intervals, patternIntervals);
            
            if (matchScore > bestScore && matchScore > 0.6) {
                bestMatch = {
                    ...this.chordPatterns[signature],
                    confidence: matchScore
                };
                bestScore = matchScore;
            }
        }

        return bestMatch;
    }

    // Calculate match score between two interval sets
    static calculateMatchScore(intervals1, intervals2) {
        if (intervals1.length === 0 || intervals2.length === 0) {
            return 0;
        }

        const set1 = new Set(intervals1);
        const set2 = new Set(intervals2);
        
        const intersection = new Set([...set1].filter(x => set2.has(x)));
        const union = new Set([...set1, ...set2]);
        
        return intersection.size / union.size;
    }

    // Create generic symbol for unknown chords
    static createGenericSymbol(root, intervals) {
        if (intervals.length === 0) {
            return root;
        }

        // Basic quality detection
        let symbol = root;
        
        if (intervals.includes(3)) {
            symbol += 'm';
        } else if (!intervals.includes(4)) {
            // Neither major nor minor third - could be sus, etc.
        }

        if (intervals.includes(6)) {
            symbol += 'b5';
        } else if (intervals.includes(8)) {
            symbol += '#5';
        }

        if (intervals.includes(10)) {
            symbol += '7';
        } else if (intervals.includes(11)) {
            symbol += 'maj7';
        }

        // Add other intervals as alterations
        const remainingIntervals = intervals.filter(i => 
            ![3, 4, 6, 7, 8, 10, 11].includes(i)
        );

        for (const interval of remainingIntervals) {
            switch (interval) {
                case 1: symbol += 'b9'; break;
                case 2: symbol += '9'; break;
                case 5: symbol += '11'; break;
                case 9: symbol += '6'; break;
                default:
                    symbol += `(+${interval})`;
            }
        }

        return symbol;
    }

    // Identify chord progression
    static identifyProgression(chordNoteArrays) {
        return chordNoteArrays.map(notes => this.identify(notes));
    }

    // Get all possible identifications (including inversions)
    static getAllIdentifications(notes) {
        if (!notes || notes.length === 0) {
            return [];
        }

        const identifications = [];
        const validNotes = [...new Set(notes)].filter(note => 
            NoteMappings.isValidNoteName(note)
        );

        for (const potentialRoot of validNotes) {
            const identification = this.identifyWithRoot(validNotes, potentialRoot);
            if (identification && identification.confidence > 0.5) {
                identifications.push(identification);
            }
        }

        return identifications.sort((a, b) => b.confidence - a.confidence);
    }

    // Check if notes form a valid chord
    static isValidChord(notes, minNotes = 2) {
        if (!notes || notes.length < minNotes) {
            return false;
        }

        const identification = this.identify(notes);
        return identification && identification.confidence > 0.5;
    }

    // Get chord complexity score
    static getComplexity(notes) {
        const identification = this.identify(notes);
        if (!identification) return 0;

        let complexity = identification.intervals.length;
        
        // Add complexity for alterations
        const alterations = identification.intervals.filter(i => 
            [1, 6, 8].includes(i) // b9, b5, #5
        );
        complexity += alterations.length * 1.5;
        
        return Math.round(complexity * 10) / 10;
    }
}