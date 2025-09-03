// Chord Builder - Constructs chords from components
// Builds chord notes from parsed chord symbols

import { NoteMappings } from '../notes/note-mappings.js';
import { intervals, chordQualities } from '../../config/constants.js';

export class ChordBuilder {
    // Build chord notes from parsed chord data
    static buildFromParsed(parsedChord) {
        if (!parsedChord || !parsedChord.root) {
            return [];
        }

        const rootNum = NoteMappings.noteNameToNumber(parsedChord.root);
        if (rootNum === undefined) {
            return [parsedChord.root];
        }

        let chordIntervals = [0]; // Always include root

        // Handle slash bass first
        if (parsedChord.bass) {
            const bassNum = NoteMappings.noteNameToNumber(parsedChord.bass);
            if (bassNum !== undefined) {
                const bassInterval = (bassNum - rootNum + 12) % 12;
                if (bassInterval !== 0) { // Don't add if bass is same as root
                    chordIntervals.unshift(bassInterval);
                }
            }
        }

        // Build basic triad based on quality and suspended
        if (parsedChord.suspended) {
            chordIntervals.push(...this.getSuspendedIntervals(parsedChord.suspended));
        } else {
            chordIntervals.push(...this.getQualityIntervals(parsedChord.quality));
        }

        // Add extensions
        for (const extension of parsedChord.extensions) {
            chordIntervals.push(...this.getExtensionIntervals(extension, parsedChord));
        }

        // Apply alterations
        chordIntervals = this.applyAlterations(chordIntervals, parsedChord.alterations);

        // Remove duplicates and sort
        chordIntervals = [...new Set(chordIntervals)].sort((a, b) => a - b);

        // Convert intervals to note names
        return chordIntervals.map(interval => 
            NoteMappings.numberToNoteName((rootNum + interval) % 12)
        );
    }

    // Build chord from symbol string
    static buildFromSymbol(chordSymbol) {
        const { chordParser } = require('./chord-parser.js');
        const parsed = chordParser.parse(chordSymbol);
        return this.buildFromParsed(parsed);
    }

    // Get intervals for chord quality
    static getQualityIntervals(quality) {
        switch (quality) {
            case 'major':
                return [4, 7]; // Major third, perfect fifth
            case 'minor':
                return [3, 7]; // Minor third, perfect fifth
            case 'diminished':
                return [3, 6]; // Minor third, diminished fifth
            case 'augmented':
                return [4, 8]; // Major third, augmented fifth
            default:
                return [4, 7]; // Default to major
        }
    }

    // Get intervals for suspended chords
    static getSuspendedIntervals(suspendedType) {
        switch (suspendedType) {
            case 'sus2':
                return [2, 7]; // Major second, perfect fifth
            case 'sus4':
                return [5, 7]; // Perfect fourth, perfect fifth
            default:
                return [4, 7]; // Default to major
        }
    }

    // Get intervals for extensions
    static getExtensionIntervals(extension, parsedChord) {
        const extensionIntervals = [];
        
        if (typeof extension === 'string' && extension.startsWith('add')) {
            // Handle add chords (add specific note without lower extensions)
            const num = parseInt(extension.substring(3));
            return this.getIntervalForNumber(num);
        }
        
        switch (extension) {
            case 6:
                return [9]; // Major sixth
            case 7:
                // Determine 7th type based on chord quality
                if (parsedChord.quality === 'major') {
                    return [11]; // Major 7th
                } else if (parsedChord.quality === 'diminished') {
                    return [9]; // Diminished 7th
                } else {
                    return [10]; // Minor/dominant 7th
                }
            case 9:
                // Include 7th with 9th
                extensionIntervals.push(...this.getExtensionIntervals(7, parsedChord));
                extensionIntervals.push(14 % 12); // Major 9th (2 + octave)
                return extensionIntervals;
            case 11:
                // Include 7th and 9th with 11th
                extensionIntervals.push(...this.getExtensionIntervals(9, parsedChord));
                extensionIntervals.push(17 % 12); // Perfect 11th (5 + octave)
                return extensionIntervals;
            case 13:
                // Include 7th, 9th, and 11th with 13th
                extensionIntervals.push(...this.getExtensionIntervals(11, parsedChord));
                extensionIntervals.push(21 % 12); // Major 13th (9 + octave)
                return extensionIntervals;
            default:
                return [];
        }
    }

    // Get interval for number
    static getIntervalForNumber(num) {
        const intervalMap = {
            2: [2],   // Major 2nd
            4: [5],   // Perfect 4th
            6: [9],   // Major 6th
            7: [10],  // Minor 7th
            9: [2],   // Major 9th (same as 2nd)
            11: [5],  // Perfect 11th (same as 4th)
            13: [9]   // Major 13th (same as 6th)
        };
        
        return intervalMap[num] || [];
    }

    // Apply alterations to chord intervals
    static applyAlterations(intervals, alterations) {
        let modifiedIntervals = [...intervals];
        
        for (const alteration of alterations) {
            switch (alteration) {
                case 'b5':
                    modifiedIntervals = this.alterInterval(modifiedIntervals, 7, 6);
                    break;
                case '#5':
                    modifiedIntervals = this.alterInterval(modifiedIntervals, 7, 8);
                    break;
                case 'b9':
                    modifiedIntervals = this.alterInterval(modifiedIntervals, 2, 1);
                    break;
                case '#9':
                    modifiedIntervals = this.alterInterval(modifiedIntervals, 2, 3);
                    break;
                case '#11':
                    modifiedIntervals = this.alterInterval(modifiedIntervals, 5, 6);
                    break;
                case 'b13':
                    modifiedIntervals = this.alterInterval(modifiedIntervals, 9, 8);
                    break;
            }
        }
        
        return modifiedIntervals;
    }

    // Alter a specific interval
    static alterInterval(intervals, originalInterval, newInterval) {
        const index = intervals.indexOf(originalInterval);
        if (index !== -1) {
            intervals[index] = newInterval;
        } else {
            intervals.push(newInterval);
        }
        return intervals;
    }

    // Build chord with specific voicing
    static buildWithVoicing(parsedChord, voicing = 'close') {
        const basicNotes = this.buildFromParsed(parsedChord);
        
        switch (voicing) {
            case 'close':
                return basicNotes; // Return as-is for close voicing
            case 'open':
                return this.createOpenVoicing(basicNotes);
            case 'drop2':
                return this.createDrop2Voicing(basicNotes);
            case 'drop3':
                return this.createDrop3Voicing(basicNotes);
            default:
                return basicNotes;
        }
    }

    // Create open voicing
    static createOpenVoicing(notes) {
        if (notes.length < 4) return notes;
        
        const voicedNotes = [...notes];
        // Move second note up an octave
        // This is simplified - a real implementation would consider note ranges
        return voicedNotes;
    }

    // Create drop-2 voicing
    static createDrop2Voicing(notes) {
        if (notes.length < 4) return notes;
        
        const voicedNotes = [...notes];
        // Move second-highest note down an octave
        // This is simplified - a real implementation would consider note ranges
        return voicedNotes;
    }

    // Create drop-3 voicing
    static createDrop3Voicing(notes) {
        if (notes.length < 4) return notes;
        
        const voicedNotes = [...notes];
        // Move third-highest note down an octave
        // This is simplified - a real implementation would consider note ranges
        return voicedNotes;
    }

    // Get chord density (number of notes)
    static getChordDensity(parsedChord) {
        return this.buildFromParsed(parsedChord).length;
    }

    // Check if chord contains specific interval
    static containsInterval(parsedChord, intervalSemitones) {
        const notes = this.buildFromParsed(parsedChord);
        if (notes.length === 0) return false;
        
        const rootNum = NoteMappings.noteNameToNumber(parsedChord.root);
        const intervals = notes.map(note => 
            (NoteMappings.noteNameToNumber(note) - rootNum + 12) % 12
        );
        
        return intervals.includes(intervalSemitones);
    }
}