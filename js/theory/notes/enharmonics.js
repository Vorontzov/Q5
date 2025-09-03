// Enharmonic Equivalence and Spelling Rules
// Handles enharmonic note relationships and context-appropriate spelling

import { NoteMappings } from './note-mappings.js';

export class EnharmonicHelper {
    // Enharmonic pairs and groups
    static enharmonicGroups = {
        0: ['C', 'B#', 'Dbb'],
        1: ['C#', 'Db', 'B##'],
        2: ['D', 'C##', 'Ebb'],
        3: ['D#', 'Eb', 'Fbb'],
        4: ['E', 'Fb', 'D##'],
        5: ['F', 'E#', 'Gbb'],
        6: ['F#', 'Gb', 'E##'],
        7: ['G', 'F##', 'Abb'],
        8: ['G#', 'Ab'],
        9: ['A', 'G##', 'Bbb'],
        10: ['A#', 'Bb', 'Cbb'],
        11: ['B', 'Cb', 'A##']
    };

    // Key signatures and their preferred accidentals
    static keySignatures = {
        // Major keys
        'C': { sharps: 0, flats: 0, preferFlats: false },
        'G': { sharps: 1, flats: 0, preferFlats: false },
        'D': { sharps: 2, flats: 0, preferFlats: false },
        'A': { sharps: 3, flats: 0, preferFlats: false },
        'E': { sharps: 4, flats: 0, preferFlats: false },
        'B': { sharps: 5, flats: 0, preferFlats: false },
        'F#': { sharps: 6, flats: 0, preferFlats: false },
        'C#': { sharps: 7, flats: 0, preferFlats: false },
        
        'F': { sharps: 0, flats: 1, preferFlats: true },
        'Bb': { sharps: 0, flats: 2, preferFlats: true },
        'Eb': { sharps: 0, flats: 3, preferFlats: true },
        'Ab': { sharps: 0, flats: 4, preferFlats: true },
        'Db': { sharps: 0, flats: 5, preferFlats: true },
        'Gb': { sharps: 0, flats: 6, preferFlats: true },
        'Cb': { sharps: 0, flats: 7, preferFlats: true },
        
        // Minor keys
        'Am': { sharps: 0, flats: 0, preferFlats: false },
        'Em': { sharps: 1, flats: 0, preferFlats: false },
        'Bm': { sharps: 2, flats: 0, preferFlats: false },
        'F#m': { sharps: 3, flats: 0, preferFlats: false },
        'C#m': { sharps: 4, flats: 0, preferFlats: false },
        'G#m': { sharps: 5, flats: 0, preferFlats: false },
        'D#m': { sharps: 6, flats: 0, preferFlats: false },
        'A#m': { sharps: 7, flats: 0, preferFlats: false },
        
        'Dm': { sharps: 0, flats: 1, preferFlats: true },
        'Gm': { sharps: 0, flats: 2, preferFlats: true },
        'Cm': { sharps: 0, flats: 3, preferFlats: true },
        'Fm': { sharps: 0, flats: 4, preferFlats: true },
        'Bbm': { sharps: 0, flats: 5, preferFlats: true },
        'Ebm': { sharps: 0, flats: 6, preferFlats: true },
        'Abm': { sharps: 0, flats: 7, preferFlats: true }
    };

    // Get all enharmonic equivalents for a note
    static getEnharmonicEquivalents(noteName) {
        const number = NoteMappings.noteNameToNumber(noteName);
        if (number === undefined) return [];
        
        return this.enharmonicGroups[number] || [];
    }

    // Check if two notes are enharmonically equivalent
    static areEnharmonicEquivalents(note1, note2) {
        const num1 = NoteMappings.noteNameToNumber(note1);
        const num2 = NoteMappings.noteNameToNumber(note2);
        return num1 !== undefined && num2 !== undefined && num1 === num2;
    }

    // Get preferred spelling based on key signature
    static getPreferredSpelling(noteName, keySignature = 'C') {
        const number = NoteMappings.noteNameToNumber(noteName);
        if (number === undefined) return noteName;

        const equivalents = this.enharmonicGroups[number];
        if (!equivalents || equivalents.length <= 1) return noteName;

        const keyInfo = this.keySignatures[keySignature];
        if (!keyInfo) return noteName;

        // Prefer spelling based on key signature tendencies
        if (keyInfo.preferFlats) {
            // Find flat spelling if available
            const flatSpelling = equivalents.find(note => note.includes('b'));
            if (flatSpelling) return flatSpelling;
        } else {
            // Find sharp spelling if available, avoid double sharps/flats
            const sharpSpelling = equivalents.find(note => 
                note.includes('#') && !note.includes('##')
            );
            if (sharpSpelling) return sharpSpelling;
            
            // Fall back to natural spelling
            const naturalSpelling = equivalents.find(note => 
                !note.includes('#') && !note.includes('b')
            );
            if (naturalSpelling) return naturalSpelling;
        }

        return noteName;
    }

    // Get spelling for chord context (considers chord function)
    static getChordSpelling(noteName, chordFunction, keySignature = 'C') {
        // This could be enhanced with more sophisticated chord spelling rules
        // For now, delegate to key-based spelling
        return this.getPreferredSpelling(noteName, keySignature);
    }

    // Get spelling for melodic context (considers voice leading)
    static getMelodicSpelling(noteName, previousNote, nextNote, keySignature = 'C') {
        const baseSpelling = this.getPreferredSpelling(noteName, keySignature);
        
        // If we have context notes, try to maintain smooth voice leading
        if (previousNote || nextNote) {
            const equivalents = this.getEnharmonicEquivalents(noteName);
            
            // Calculate which spelling creates smoothest voice leading
            let bestSpelling = baseSpelling;
            let bestDistance = Infinity;
            
            for (const spelling of equivalents) {
                let totalDistance = 0;
                let contextNotes = 0;
                
                if (previousNote) {
                    const distance = Math.abs(
                        this.getLetterDistance(previousNote, spelling)
                    );
                    totalDistance += distance;
                    contextNotes++;
                }
                
                if (nextNote) {
                    const distance = Math.abs(
                        this.getLetterDistance(spelling, nextNote)
                    );
                    totalDistance += distance;
                    contextNotes++;
                }
                
                const averageDistance = totalDistance / contextNotes;
                if (averageDistance < bestDistance) {
                    bestDistance = averageDistance;
                    bestSpelling = spelling;
                }
            }
            
            return bestSpelling;
        }
        
        return baseSpelling;
    }

    // Calculate letter distance (for voice leading)
    static getLetterDistance(note1, note2) {
        const letters = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
        const letter1 = note1.charAt(0);
        const letter2 = note2.charAt(0);
        
        const index1 = letters.indexOf(letter1);
        const index2 = letters.indexOf(letter2);
        
        if (index1 === -1 || index2 === -1) return 0;
        
        let distance = index2 - index1;
        if (distance > 3) distance -= 7;
        if (distance < -3) distance += 7;
        
        return distance;
    }

    // Normalize a collection of notes to consistent spelling
    static normalizeNoteSpellings(notes, keySignature = 'C') {
        return notes.map(note => this.getPreferredSpelling(note, keySignature));
    }

    // Get simplest enharmonic spelling (fewest accidentals)
    static getSimplestSpelling(noteName) {
        const equivalents = this.getEnharmonicEquivalents(noteName);
        if (equivalents.length <= 1) return noteName;
        
        // Prefer natural > single accidental > double accidental
        const natural = equivalents.find(note => 
            !note.includes('#') && !note.includes('b')
        );
        if (natural) return natural;
        
        const single = equivalents.find(note => 
            (note.includes('#') && !note.includes('##')) ||
            (note.includes('b') && !note.includes('bb'))
        );
        if (single) return single;
        
        return equivalents[0];
    }
}

export { EnharmonicHelper as Enharmonics };