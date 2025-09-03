// Note Mapping and Conversion Utilities
// Handles note name to number conversions and vice versa

import { noteToNumber, numberToNote, possibleRoots } from '../../config/constants.js';

export class NoteMappings {
    static noteToNumber = noteToNumber;
    static numberToNote = numberToNote;
    static possibleRoots = possibleRoots;

    // Convert note name to MIDI number
    static noteNameToNumber(noteName) {
        return this.noteToNumber[noteName];
    }

    // Convert MIDI number to note name
    static numberToNoteName(number) {
        return this.numberToNote[number % 12];
    }

    // Get all possible note names
    static getAllNoteNames() {
        return Object.keys(this.noteToNumber);
    }

    // Check if a string is a valid note name
    static isValidNoteName(noteName) {
        return noteName in this.noteToNumber;
    }

    // Get chromatic distance between two notes
    static getChromaticDistance(note1, note2) {
        const num1 = this.noteNameToNumber(note1);
        const num2 = this.noteNameToNumber(note2);
        
        if (num1 === undefined || num2 === undefined) {
            throw new Error('Invalid note name');
        }
        
        return (num2 - num1 + 12) % 12;
    }

    // Transpose a note by semitones
    static transposeNote(noteName, semitones) {
        const noteNum = this.noteNameToNumber(noteName);
        if (noteNum === undefined) {
            throw new Error('Invalid note name');
        }
        
        const transposedNum = (noteNum + semitones + 12) % 12;
        return this.numberToNoteName(transposedNum);
    }

    // Get note from root by interval
    static getNoteFromInterval(rootNote, intervalSemitones) {
        return this.transposeNote(rootNote, intervalSemitones);
    }

    // Parse note from chord symbol (handles sharps/flats at beginning)
    static parseRootFromChordSymbol(chordSymbol) {
        for (const possibleRoot of this.possibleRoots) {
            if (chordSymbol.startsWith(possibleRoot)) {
                return {
                    root: possibleRoot,
                    remaining: chordSymbol.substring(possibleRoot.length)
                };
            }
        }
        return { root: null, remaining: chordSymbol };
    }

    // Get enharmonic equivalent
    static getEnharmonicEquivalent(noteName) {
        const number = this.noteNameToNumber(noteName);
        if (number === undefined) return null;
        
        // Find all note names with the same number
        return Object.keys(this.noteToNumber)
            .filter(name => this.noteToNumber[name] === number)
            .filter(name => name !== noteName);
    }

    // Get preferred enharmonic spelling based on key
    static getPreferredSpelling(noteName, keySignature = 'C') {
        // This could be enhanced with key signature logic
        // For now, return the note as-is or convert obvious cases
        const sharpKeys = ['G', 'D', 'A', 'E', 'B', 'F#', 'C#'];
        const flatKeys = ['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cb'];
        
        const number = this.noteNameToNumber(noteName);
        
        // Prefer sharps in sharp keys, flats in flat keys
        if (sharpKeys.includes(keySignature)) {
            return this.numberToNote[number];
        } else if (flatKeys.includes(keySignature)) {
            const flatEquivalents = {
                'C#': 'Db', 'D#': 'Eb', 'F#': 'Gb', 
                'G#': 'Ab', 'A#': 'Bb'
            };
            return flatEquivalents[noteName] || noteName;
        }
        
        return noteName;
    }
}

// Export the constants for backward compatibility
export { noteToNumber, numberToNote, possibleRoots };