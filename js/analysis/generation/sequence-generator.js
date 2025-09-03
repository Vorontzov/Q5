// Sequence Generator - Advanced chord progression generation
// Uses Markov chains and pattern-based generation

import { eventBus } from '../../core/event-bus.js';
import { chordSequenceService } from '../../services/chord-sequence-service.js';

export class SequenceGenerator {
    constructor() {
        this.transitionWeights = new Map();
        this.patternLibrary = new Map();
        this.styleModels = new Map();
        
        this.setupEventListeners();
    }

    setupEventListeners() {
        eventBus.on('sequenceGenerated', this.onSequenceGenerated.bind(this));
    }

    // Generate sequences using Markov chain
    generateMarkovSequences(sourceSequence, options = {}) {
        const {
            length = 8,
            count = 3,
            order = 1, // Markov chain order (1 = first-order, 2 = second-order)
            creativity = 0.7 // 0 = very predictable, 1 = very random
        } = options;

        if (!sourceSequence || sourceSequence.length < 2) {
            throw new Error('Source sequence must have at least 2 chords');
        }

        const sequences = [];
        const model = this.buildMarkovModel(sourceSequence, order);
        
        for (let i = 0; i < count; i++) {
            const sequence = this.generateMarkovSequence(model, length, creativity);
            sequences.push({
                sequence: sequence,
                method: 'markov',
                order: order,
                creativity: creativity,
                confidence: this.calculateSequenceConfidence(sequence, model)
            });
        }

        return sequences;
    }

    // Build Markov model from source sequence
    buildMarkovModel(sequence, order = 1) {
        const model = new Map();
        
        for (let i = 0; i < sequence.length - order; i++) {
            // Create state (current chord or sequence of chords)
            const state = order === 1 ? 
                sequence[i] : 
                sequence.slice(i, i + order).join('|');
            
            const nextChord = sequence[i + order];
            
            if (!model.has(state)) {
                model.set(state, {
                    transitions: new Map(),
                    totalCount: 0
                });
            }
            
            const stateData = model.get(state);
            const currentCount = stateData.transitions.get(nextChord) || 0;
            stateData.transitions.set(nextChord, currentCount + 1);
            stateData.totalCount++;
        }

        return model;
    }

    // Generate single sequence using Markov model
    generateMarkovSequence(model, length, creativity = 0.7) {
        const sequence = [];
        const states = Array.from(model.keys());
        
        if (states.length === 0) return [];
        
        // Start with random state
        let currentState = states[Math.floor(Math.random() * states.length)];
        
        // If state contains multiple chords (order > 1), add them all
        if (currentState.includes('|')) {
            sequence.push(...currentState.split('|'));
        } else {
            sequence.push(currentState);
        }
        
        // Generate remaining chords
        while (sequence.length < length) {
            const stateData = model.get(currentState);
            
            if (!stateData || stateData.transitions.size === 0) {
                // No transitions available, pick random state
                currentState = states[Math.floor(Math.random() * states.length)];
                if (currentState.includes('|')) {
                    const chords = currentState.split('|');
                    sequence.push(chords[chords.length - 1]); // Add last chord
                } else {
                    sequence.push(currentState);
                }
            } else {
                const nextChord = this.selectNextChord(stateData, creativity);
                sequence.push(nextChord);
                
                // Update current state for next iteration
                if (currentState.includes('|')) {
                    const stateParts = currentState.split('|');
                    stateParts.shift(); // Remove first chord
                    stateParts.push(nextChord); // Add new chord
                    currentState = stateParts.join('|');
                } else {
                    currentState = nextChord;
                }
            }
        }
        
        return sequence.slice(0, length);
    }

    // Select next chord based on probabilities and creativity
    selectNextChord(stateData, creativity) {
        const transitions = Array.from(stateData.transitions.entries());
        
        if (creativity >= 0.9) {
            // Very creative - mostly random
            return transitions[Math.floor(Math.random() * transitions.length)][0];
        }
        
        if (creativity <= 0.1) {
            // Not creative - always pick most likely
            transitions.sort((a, b) => b[1] - a[1]);
            return transitions[0][0];
        }
        
        // Weighted random selection based on creativity
        const totalWeight = stateData.totalCount;
        const weights = transitions.map(([chord, count]) => {
            const probability = count / totalWeight;
            
            // Blend probability with randomness based on creativity
            const blendedWeight = (1 - creativity) * probability + creativity * (1 / transitions.length);
            return [chord, blendedWeight];
        });
        
        // Select using weighted random
        const randomValue = Math.random();
        let cumulativeWeight = 0;
        
        for (const [chord, weight] of weights) {
            cumulativeWeight += weight;
            if (randomValue <= cumulativeWeight) {
                return chord;
            }
        }
        
        // Fallback
        return transitions[0][0];
    }

    // Generate sequences based on common patterns
    generatePatternBasedSequences(options = {}) {
        const {
            length = 8,
            count = 3,
            key = 'C',
            mode = 'major',
            style = 'jazz'
        } = options;

        const patterns = this.getPatternsByStyle(style);
        const sequences = [];
        
        for (let i = 0; i < count; i++) {
            const sequence = this.buildSequenceFromPatterns(patterns, length, key, mode);
            sequences.push({
                sequence: sequence,
                method: 'pattern-based',
                style: style,
                key: key,
                mode: mode,
                confidence: 0.8
            });
        }
        
        return sequences;
    }

    // Get patterns by musical style
    getPatternsByStyle(style) {
        const patterns = {
            jazz: [
                ['ii7', 'V7', 'Imaj7'],
                ['vi7', 'ii7', 'V7', 'Imaj7'],
                ['iii7', 'VI7', 'ii7', 'V7'],
                ['Imaj7', 'vi7', 'ii7', 'V7'],
                ['I6', 'vi7', 'ii7', 'V7']
            ],
            pop: [
                ['I', 'V', 'vi', 'IV'],
                ['vi', 'IV', 'I', 'V'],
                ['I', 'vi', 'IV', 'V'],
                ['vi', 'ii', 'IV', 'V'],
                ['I', 'iii', 'vi', 'IV']
            ],
            classical: [
                ['I', 'IV', 'V', 'I'],
                ['I', 'vi', 'ii', 'V'],
                ['I', 'V', 'vi', 'iii'],
                ['ii', 'V', 'I'],
                ['IV', 'I', 'V', 'I']
            ],
            blues: [
                ['I7', 'I7', 'I7', 'I7'],
                ['IV7', 'IV7', 'I7', 'I7'],
                ['V7', 'IV7', 'I7', 'V7'],
                ['I7', 'VI7', 'ii7', 'V7']
            ]
        };
        
        return patterns[style] || patterns.jazz;
    }

    // Build sequence from patterns
    buildSequenceFromPatterns(patterns, length, key, mode) {
        const sequence = [];
        
        while (sequence.length < length) {
            const pattern = patterns[Math.floor(Math.random() * patterns.length)];
            const remaining = length - sequence.length;
            
            // Add pattern (truncate if necessary)
            const patternToAdd = pattern.slice(0, remaining);
            sequence.push(...patternToAdd);
        }
        
        // Convert roman numerals to actual chords
        return sequence.map(roman => this.romanNumeralToChord(roman, key, mode));
    }

    // Convert roman numeral to chord in specific key
    romanNumeralToChord(roman, key, mode = 'major') {
        // Simplified conversion - real implementation would be more comprehensive
        const scale = this.getScaleChords(key, mode);
        
        const romanToIndex = {
            'I': 0, 'i': 0,
            'ii': 1, 'II': 1,
            'iii': 2, 'III': 2,
            'IV': 3, 'iv': 3,
            'V': 4, 'v': 4,
            'vi': 5, 'VI': 5,
            'vii': 6, 'VII': 6
        };
        
        const baseRoman = roman.replace(/[^IVX]/gi, '');
        const index = romanToIndex[baseRoman];
        
        if (index === undefined || !scale[index]) {
            return key; // Fallback to tonic
        }
        
        let chord = scale[index];
        
        // Add extensions and modifications
        if (roman.includes('7')) {
            chord += '7';
        }
        if (roman.includes('maj7')) {
            chord = chord.replace('7', 'maj7');
        }
        if (roman.includes('°')) {
            chord += 'dim';
        }
        if (roman.includes('+')) {
            chord += 'aug';
        }
        
        return chord;
    }

    // Get scale chords for a key
    getScaleChords(key, mode = 'major') {
        const keyRoot = key.replace('m', '');
        const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
        const keyIndex = notes.indexOf(keyRoot);
        
        if (keyIndex === -1) return [key, key, key, key, key, key, key];
        
        const majorIntervals = [0, 2, 4, 5, 7, 9, 11];
        const minorIntervals = [0, 2, 3, 5, 7, 8, 10];
        const intervals = mode === 'minor' ? minorIntervals : majorIntervals;
        
        const scaleNotes = intervals.map(interval => 
            notes[(keyIndex + interval) % 12]
        );
        
        // Build triads (simplified)
        const majorPattern = mode === 'major' ? 
            ['', 'm', 'm', '', '', 'm', 'dim'] :
            ['m', 'dim', '', 'm', 'm', '', ''];
            
        return scaleNotes.map((note, i) => note + majorPattern[i]);
    }

    // Calculate confidence for generated sequence
    calculateSequenceConfidence(sequence, model) {
        if (!sequence || sequence.length === 0) return 0;
        
        let totalProbability = 0;
        let validTransitions = 0;
        
        for (let i = 0; i < sequence.length - 1; i++) {
            const current = sequence[i];
            const next = sequence[i + 1];
            
            const stateData = model.get(current);
            if (stateData) {
                const transitionCount = stateData.transitions.get(next) || 0;
                const probability = transitionCount / stateData.totalCount;
                totalProbability += probability;
                validTransitions++;
            }
        }
        
        return validTransitions > 0 ? totalProbability / validTransitions : 0.5;
    }

    // Generate hybrid sequences (combining multiple methods)
    generateHybridSequences(sourceSequence, options = {}) {
        const markovSequences = this.generateMarkovSequences(sourceSequence, {
            ...options,
            count: Math.ceil(options.count / 2)
        });
        
        const patternSequences = this.generatePatternBasedSequences({
            ...options,
            count: Math.floor(options.count / 2)
        });
        
        return [...markovSequences, ...patternSequences];
    }

    // Event handler
    onSequenceGenerated(data) {
        console.log('Sequence generated:', data);
    }

    // Get generation statistics
    getStats() {
        return {
            modelsCreated: this.transitionWeights.size,
            patternsLoaded: this.patternLibrary.size,
            stylesSupported: ['jazz', 'pop', 'classical', 'blues']
        };
    }
}

// Create singleton instance
export const sequenceGenerator = new SequenceGenerator();