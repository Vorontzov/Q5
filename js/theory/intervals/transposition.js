// Transposition Utilities - Key and chord transposition

import { NoteMappings } from '../notes/note-mappings.js';
import { EnharmonicHelper } from '../notes/enharmonics.js';

export class Transposer {
    // Transpose a single note by semitones
    static transposeNote(noteName, semitones, targetKey = null) {
        const noteNum = NoteMappings.noteNameToNumber(noteName);
        if (noteNum === undefined) {
            throw new Error(`Invalid note name: ${noteName}`);
        }
        
        const transposedNum = (noteNum + semitones + 12) % 12;
        let transposedNote = NoteMappings.numberToNoteName(transposedNum);
        
        // Apply enharmonic spelling if target key provided
        if (targetKey) {
            transposedNote = EnharmonicHelper.getPreferredSpelling(
                transposedNote, 
                targetKey
            );
        }
        
        return transposedNote;
    }

    // Transpose a chord symbol
    static transposeChord(chordSymbol, semitones, targetKey = null) {
        // This is a simplified version - real implementation would parse and rebuild
        const rootMatch = chordSymbol.match(/^([A-G][#b]?)/);
        if (!rootMatch) {
            return chordSymbol;
        }
        
        const originalRoot = rootMatch[1];
        const chordSuffix = chordSymbol.substring(originalRoot.length);
        
        const newRoot = this.transposeNote(originalRoot, semitones, targetKey);
        
        // Handle slash chords
        if (chordSuffix.includes('/')) {
            const [suffix, bass] = chordSuffix.split('/');
            const newBass = this.transposeNote(bass, semitones, targetKey);
            return `${newRoot}${suffix}/${newBass}`;
        }
        
        return `${newRoot}${chordSuffix}`;
    }

    // Transpose a chord progression
    static transposeProgression(chords, semitones, targetKey = null) {
        return chords.map(chord => 
            this.transposeChord(chord, semitones, targetKey)
        );
    }

    // Transpose from one key to another
    static transposeToKey(chords, fromKey, toKey) {
        const fromKeyNum = NoteMappings.noteNameToNumber(fromKey);
        const toKeyNum = NoteMappings.noteNameToNumber(toKey);
        
        if (fromKeyNum === undefined || toKeyNum === undefined) {
            throw new Error('Invalid key names');
        }
        
        const semitones = (toKeyNum - fromKeyNum + 12) % 12;
        return this.transposeProgression(chords, semitones, toKey);
    }

    // Get transposition interval between keys
    static getTranspositionInterval(fromKey, toKey) {
        const fromKeyNum = NoteMappings.noteNameToNumber(fromKey);
        const toKeyNum = NoteMappings.noteNameToNumber(toKey);
        
        if (fromKeyNum === undefined || toKeyNum === undefined) {
            throw new Error('Invalid key names');
        }
        
        const semitones = (toKeyNum - fromKeyNum + 12) % 12;
        
        return {
            semitones: semitones,
            intervalName: this.getSemitonesToIntervalName(semitones),
            direction: semitones <= 6 ? 'up' : 'down',
            actualSemitones: semitones <= 6 ? semitones : semitones - 12
        };
    }

    // Convert semitones to interval name
    static getSemitonesToIntervalName(semitones) {
        const intervalNames = {
            0: 'Unison',
            1: 'Minor 2nd',
            2: 'Major 2nd',
            3: 'Minor 3rd', 
            4: 'Major 3rd',
            5: 'Perfect 4th',
            6: 'Tritone',
            7: 'Perfect 5th',
            8: 'Minor 6th',
            9: 'Major 6th',
            10: 'Minor 7th',
            11: 'Major 7th'
        };
        
        return intervalNames[semitones] || 'Unknown';
    }

    // Transpose melody maintaining intervals
    static transposeMelody(notes, semitones, targetKey = null) {
        return notes.map(note => 
            this.transposeNote(note, semitones, targetKey)
        );
    }

    // Get all possible keys for a progression (enharmonic equivalents)
    static getPossibleKeys(chords, originalKey) {
        const possibleKeys = [];
        
        // Get enharmonic equivalents of original key
        const originalKeyNum = NoteMappings.noteNameToNumber(originalKey);
        const enharmonics = EnharmonicHelper.getEnharmonicEquivalents(originalKey);
        
        for (const enharmonicKey of [originalKey, ...enharmonics]) {
            possibleKeys.push({
                key: enharmonicKey,
                progression: chords.map(chord => 
                    chord // For now, just return as-is
                    // Real implementation would respell chords for the key
                )
            });
        }
        
        return possibleKeys;
    }

    // Calculate best key for a progression (least accidentals)
    static findBestKey(chords) {
        const keyCounts = {};
        
        // Count how many chords fit naturally in each key
        for (let i = 0; i < 12; i++) {
            const testKey = NoteMappings.numberToNoteName(i);
            let score = 0;
            
            for (const chord of chords) {
                // Simplified scoring - real implementation would analyze chord-scale relationships
                const chordRoot = chord.match(/^([A-G][#b]?)/)?.[1];
                if (chordRoot) {
                    const chordRootNum = NoteMappings.noteNameToNumber(chordRoot);
                    if (this.isChordInKey(chordRootNum, i)) {
                        score++;
                    }
                }
            }
            
            keyCounts[testKey] = score;
        }
        
        // Return key with highest score
        return Object.entries(keyCounts).reduce((best, [key, score]) => 
            score > best.score ? { key, score } : best,
            { key: 'C', score: 0 }
        );
    }

    // Check if chord root fits in key (simplified)
    static isChordInKey(chordRootNum, keyRootNum) {
        const majorScalePattern = [0, 2, 4, 5, 7, 9, 11];
        const relativePosition = (chordRootNum - keyRootNum + 12) % 12;
        return majorScalePattern.includes(relativePosition);
    }

    // Transpose with voice leading optimization
    static transposeWithVoiceLeading(chords, semitones, targetKey = null) {
        const transposed = this.transposeProgression(chords, semitones, targetKey);
        
        // Apply enharmonic respelling for smoother voice leading
        for (let i = 1; i < transposed.length; i++) {
            const currentChord = transposed[i];
            const previousChord = transposed[i - 1];
            
            // This would implement sophisticated voice leading rules
            // For now, just return the basic transposition
        }
        
        return transposed;
    }
}