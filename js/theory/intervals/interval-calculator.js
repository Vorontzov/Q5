// Interval Calculator - Musical interval calculations and analysis

import { NoteMappings } from '../notes/note-mappings.js';
import { intervals } from '../../config/constants.js';

export class IntervalCalculator {
    // Interval names by semitone distance
    static intervalNames = {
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
        11: 'Major 7th',
        12: 'Octave'
    };

    // Calculate interval between two notes in semitones
    static calculateSemitones(note1, note2) {
        const num1 = NoteMappings.noteNameToNumber(note1);
        const num2 = NoteMappings.noteNameToNumber(note2);
        
        if (num1 === undefined || num2 === undefined) {
            throw new Error('Invalid note names');
        }
        
        return (num2 - num1 + 12) % 12;
    }

    // Get interval name from semitone distance
    static getIntervalName(semitones) {
        return this.intervalNames[semitones] || 'Unknown';
    }

    // Calculate interval between two notes with name
    static calculateInterval(note1, note2) {
        const semitones = this.calculateSemitones(note1, note2);
        return {
            semitones: semitones,
            name: this.getIntervalName(semitones),
            note1: note1,
            note2: note2
        };
    }

    // Get all intervals in a chord from root
    static getChordIntervals(rootNote, chordNotes) {
        return chordNotes.map(note => this.calculateInterval(rootNote, note));
    }

    // Check if interval is consonant
    static isConsonant(semitones) {
        const consonantIntervals = [0, 3, 4, 7, 8, 9, 12];
        return consonantIntervals.includes(semitones);
    }

    // Check if interval is dissonant  
    static isDissonant(semitones) {
        return !this.isConsonant(semitones);
    }

    // Get interval quality (perfect, major, minor, augmented, diminished)
    static getIntervalQuality(note1, note2) {
        const semitones = this.calculateSemitones(note1, note2);
        
        // This is simplified - real interval quality depends on letter names
        switch (semitones) {
            case 0: return 'Perfect';
            case 1: return 'Minor';
            case 2: return 'Major';
            case 3: return 'Minor';
            case 4: return 'Major';
            case 5: return 'Perfect';
            case 6: return 'Augmented/Diminished';
            case 7: return 'Perfect';
            case 8: return 'Minor';
            case 9: return 'Major';
            case 10: return 'Minor';
            case 11: return 'Major';
            default: return 'Unknown';
        }
    }

    // Invert an interval
    static invert(semitones) {
        return (12 - semitones) % 12;
    }

    // Get compound interval (beyond octave)
    static getCompoundInterval(semitones) {
        const octaves = Math.floor(semitones / 12);
        const simpleInterval = semitones % 12;
        
        return {
            octaves: octaves,
            simpleInterval: simpleInterval,
            simpleName: this.getIntervalName(simpleInterval),
            compoundName: octaves > 0 ? 
                `${this.getIntervalName(simpleInterval)} + ${octaves} octave(s)` :
                this.getIntervalName(simpleInterval)
        };
    }

    // Calculate intervals in a melody
    static analyzeMelody(noteSequence) {
        const intervals = [];
        
        for (let i = 1; i < noteSequence.length; i++) {
            const interval = this.calculateInterval(
                noteSequence[i - 1], 
                noteSequence[i]
            );
            intervals.push(interval);
        }
        
        return intervals;
    }

    // Get interval vector for a set of notes (used in set theory analysis)
    static getIntervalVector(notes) {
        const vector = [0, 0, 0, 0, 0, 0]; // intervals 1-6
        
        for (let i = 0; i < notes.length; i++) {
            for (let j = i + 1; j < notes.length; j++) {
                const interval = this.calculateSemitones(notes[i], notes[j]);
                const reducedInterval = Math.min(interval, 12 - interval);
                
                if (reducedInterval >= 1 && reducedInterval <= 6) {
                    vector[reducedInterval - 1]++;
                }
            }
        }
        
        return vector;
    }

    // Check interval progression rules (voice leading)
    static checkVoiceLeading(intervals) {
        const issues = [];
        
        for (let i = 0; i < intervals.length; i++) {
            const interval = intervals[i];
            
            // Check for parallel fifths and octaves
            if (i > 0) {
                const prevInterval = intervals[i - 1];
                if ((interval.semitones === 7 && prevInterval.semitones === 7) ||
                    (interval.semitones === 0 && prevInterval.semitones === 0)) {
                    issues.push({
                        type: interval.semitones === 7 ? 'parallel_fifths' : 'parallel_octaves',
                        position: i
                    });
                }
            }
            
            // Check for large leaps
            if (interval.semitones > 7) {
                issues.push({
                    type: 'large_leap',
                    position: i,
                    interval: interval.semitones
                });
            }
        }
        
        return issues;
    }
}