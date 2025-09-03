// Roman Numeral Converter - Converts chords to roman numeral analysis
// Provides harmonic analysis in terms of scale degrees

import { chordParser } from '../../theory/chords/chord-parser.js';
import { ScaleDegrees } from '../../theory/scales/scale-degrees.js';
import { keyDetector } from '../key-detection/key-detector.js';
import { NoteMappings } from '../../theory/notes/note-mappings.js';

export class RomanNumeralConverter {
    constructor() {
        this.parser = chordParser;
        
        // Common chord function mappings
        this.chordFunctions = {
            1: { roman: 'I', function: 'Tonic', stability: 'stable' },
            2: { roman: 'ii', function: 'Subdominant', stability: 'unstable' },
            3: { roman: 'iii', function: 'Tonic', stability: 'semi-stable' },
            4: { roman: 'IV', function: 'Subdominant', stability: 'stable' },
            5: { roman: 'V', function: 'Dominant', stability: 'very-unstable' },
            6: { roman: 'vi', function: 'Subdominant', stability: 'semi-stable' },
            7: { roman: 'vii°', function: 'Dominant', stability: 'very-unstable' }
        };
        
        // Quality modifications for roman numerals
        this.qualityModifiers = {
            major: { upper: true, symbol: '' },
            minor: { upper: false, symbol: '' },
            diminished: { upper: false, symbol: '°' },
            augmented: { upper: true, symbol: '+' },
            'half-diminished': { upper: false, symbol: 'ø' }
        };
    }

    // Convert chord progression to roman numerals
    analyzeProgression(chords, detectedKey = null) {
        if (!chords || chords.length === 0) {
            return { analysis: [], key: null, confidence: 0 };
        }

        // Detect key if not provided
        const keyResult = detectedKey || keyDetector.detectKey(chords);
        if (!keyResult) {
            return { analysis: [], key: null, confidence: 0 };
        }

        // Analyze each chord
        const analysis = chords.map((chord, index) => 
            this.analyzeChord(chord, keyResult.key, keyResult.mode, index)
        );

        return {
            analysis: analysis,
            key: keyResult,
            confidence: keyResult.confidence,
            overallFunction: this.analyzeProgressionFunction(analysis)
        };
    }

    // Analyze a single chord in context
    analyzeChord(chordSymbol, keyRoot, keyMode = 'major', position = 0) {
        const parsed = this.parser.parse(chordSymbol);
        if (!parsed) {
            return {
                original: chordSymbol,
                romanNumeral: '?',
                scaleDegree: null,
                function: 'Unknown',
                isNatural: false,
                isSecondary: false,
                analysis: 'Unable to parse'
            };
        }

        // Get scale degree of chord root
        const scaleDegree = this.getScaleDegree(parsed.root, keyRoot, keyMode);
        
        // Determine if it's a secondary chord
        const secondaryAnalysis = this.analyzeSecondaryFunction(parsed, keyRoot, keyMode);
        
        // Build roman numeral
        const romanNumeral = this.buildRomanNumeral(parsed, scaleDegree, secondaryAnalysis);
        
        // Determine harmonic function
        const harmonicFunction = this.getHarmonicFunction(scaleDegree, parsed, secondaryAnalysis);
        
        return {
            original: chordSymbol,
            romanNumeral: romanNumeral,
            scaleDegree: scaleDegree,
            function: harmonicFunction,
            isNatural: scaleDegree !== null && scaleDegree >= 1 && scaleDegree <= 7,
            isSecondary: secondaryAnalysis.isSecondary,
            secondaryOf: secondaryAnalysis.targetDegree,
            quality: parsed.quality,
            extensions: parsed.extensions,
            alterations: parsed.alterations,
            analysis: this.getDetailedAnalysis(parsed, scaleDegree, harmonicFunction)
        };
    }

    // Get scale degree of a note in a key
    getScaleDegree(note, keyRoot, keyMode = 'major') {
        const keyRootNum = NoteMappings.noteNameToNumber(keyRoot.replace('m', ''));
        const noteNum = NoteMappings.noteNameToNumber(note);
        
        if (keyRootNum === undefined || noteNum === undefined) {
            return null;
        }
        
        const interval = (noteNum - keyRootNum + 12) % 12;
        
        // Major scale intervals
        const majorScale = [0, 2, 4, 5, 7, 9, 11];
        const minorScale = [0, 2, 3, 5, 7, 8, 10]; // Natural minor
        
        const scale = keyMode === 'minor' ? minorScale : majorScale;
        const degreeIndex = scale.indexOf(interval);
        
        return degreeIndex !== -1 ? degreeIndex + 1 : null;
    }

    // Analyze secondary functions (V/V, V7/ii, etc.)
    analyzeSecondaryFunction(parsed, keyRoot, keyMode) {
        // Simplified secondary function detection
        // Real implementation would be more sophisticated
        
        const result = {
            isSecondary: false,
            targetDegree: null,
            secondaryType: null
        };
        
        // Check if this could be a secondary dominant
        if (parsed.quality === 'major' && 
            (parsed.extensions.includes(7) || parsed.alterations.length > 0)) {
            
            // This might be a secondary dominant
            // For now, return basic result
            result.isSecondary = false; // Simplified
        }
        
        return result;
    }

    // Build roman numeral string
    buildRomanNumeral(parsed, scaleDegree, secondaryAnalysis) {
        if (scaleDegree === null) {
            return '?';
        }

        let roman = '';
        
        // Handle secondary functions first
        if (secondaryAnalysis.isSecondary) {
            const secondaryRoman = this.getBasicRoman(scaleDegree, parsed.quality);
            const targetRoman = this.getBasicRoman(secondaryAnalysis.targetDegree, 'major');
            return `${secondaryRoman}/${targetRoman}`;
        }
        
        // Get basic roman numeral
        roman = this.getBasicRoman(scaleDegree, parsed.quality);
        
        // Add quality modifications
        if (parsed.quality === 'diminished') {
            roman += '°';
        } else if (parsed.quality === 'augmented') {
            roman += '+';
        }
        
        // Add extensions
        if (parsed.extensions.includes(7)) {
            if (parsed.extensions.some(ext => typeof ext === 'string' && ext.includes('maj'))) {
                roman += 'maj7';
            } else {
                roman += '7';
            }
        }
        
        if (parsed.extensions.includes(9)) {
            roman += '9';
        }
        
        // Add alterations
        parsed.alterations.forEach(alt => {
            roman += alt;
        });
        
        // Add slash bass
        if (parsed.bass) {
            const bassDegree = this.getScaleDegree(parsed.bass, 
                parsed.root.replace('m', ''), 'major');
            if (bassDegree) {
                roman += `/${bassDegree}`;
            }
        }
        
        return roman;
    }

    // Get basic roman numeral for scale degree
    getBasicRoman(degree, quality) {
        const romanNumerals = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii'];
        
        if (degree < 1 || degree > 7) {
            return '?';
        }
        
        let roman = romanNumerals[degree - 1];
        
        // Adjust case based on quality
        if (quality === 'minor' || quality === 'diminished') {
            roman = roman.toLowerCase();
        }
        
        return roman;
    }

    // Get harmonic function
    getHarmonicFunction(scaleDegree, parsed, secondaryAnalysis) {
        if (secondaryAnalysis.isSecondary) {
            return `Secondary ${secondaryAnalysis.secondaryType}`;
        }
        
        const functionData = this.chordFunctions[scaleDegree];
        if (!functionData) {
            return 'Chromatic';
        }
        
        let func = functionData.function;
        
        // Modify function based on chord quality
        if (parsed.extensions.includes(7) && scaleDegree === 5) {
            func = 'Dominant 7th';
        }
        
        return func;
    }

    // Get detailed analysis text
    getDetailedAnalysis(parsed, scaleDegree, harmonicFunction) {
        if (scaleDegree === null) {
            return 'Chromatic or non-diatonic chord';
        }
        
        const degree = ScaleDegrees.degreeNames[scaleDegree - 1] || 'Unknown';
        let analysis = `${degree} chord (${harmonicFunction})`;
        
        if (parsed.extensions.length > 0) {
            analysis += ` with extensions: ${parsed.extensions.join(', ')}`;
        }
        
        if (parsed.alterations.length > 0) {
            analysis += ` and alterations: ${parsed.alterations.join(', ')}`;
        }
        
        return analysis;
    }

    // Analyze overall progression function
    analyzeProgressionFunction(analysis) {
        if (analysis.length === 0) return 'Unknown';
        
        const functions = analysis.map(a => a.function);
        const uniqueFunctions = [...new Set(functions)];
        
        // Common progression patterns
        const functionString = functions.join('-');
        
        if (functionString.includes('Subdominant-Dominant-Tonic')) {
            return 'ii-V-I progression (Strong resolution)';
        } else if (functionString.includes('Dominant-Tonic')) {
            return 'V-I cadence (Authentic cadence)';
        } else if (functionString.includes('Subdominant-Tonic')) {
            return 'IV-I cadence (Plagal cadence)';
        } else if (uniqueFunctions.length === 1) {
            return `Static ${uniqueFunctions[0]} function`;
        } else if (functions.length >= 4) {
            return 'Complex harmonic progression';
        } else {
            return 'Mixed harmonic functions';
        }
    }

    // Convert roman numeral back to chord symbol
    romanToChord(romanNumeral, key, mode = 'major') {
        // Simplified conversion - real implementation would be more complete
        const scaleDegrees = ScaleDegrees.getScaleDegrees(key, mode);
        
        // Extract degree from roman numeral (simplified)
        let degree = 1;
        const romanMap = { 'I': 1, 'ii': 2, 'iii': 3, 'IV': 4, 'V': 5, 'vi': 6, 'vii': 7 };
        
        for (const [roman, deg] of Object.entries(romanMap)) {
            if (romanNumeral.toLowerCase().startsWith(roman.toLowerCase())) {
                degree = deg;
                break;
            }
        }
        
        const targetDegree = scaleDegrees[degree - 1];
        if (!targetDegree) return null;
        
        // Build basic chord symbol
        let chord = targetDegree.note;
        
        // Add quality based on roman numeral case and symbols
        if (romanNumeral.includes('°')) {
            chord += 'dim';
        } else if (romanNumeral.includes('+')) {
            chord += 'aug';
        } else if (romanNumeral === romanNumeral.toLowerCase() && 
                   !romanNumeral.includes('°')) {
            chord += 'm';
        }
        
        // Add extensions
        if (romanNumeral.includes('7')) {
            chord += '7';
        }
        if (romanNumeral.includes('9')) {
            chord += '9';
        }
        
        return chord;
    }

    // Get progression quality/style assessment
    getProgressionStyle(analysis) {
        if (!analysis || analysis.length === 0) {
            return { style: 'unknown', characteristics: [] };
        }
        
        const characteristics = [];
        const functions = analysis.map(a => a.function);
        const romans = analysis.map(a => a.romanNumeral);
        
        // Check for common patterns
        const romanString = romans.join('-');
        
        if (romanString.includes('ii-V-I') || romanString.includes('ii7-V7-I')) {
            characteristics.push('Jazz ii-V-I progression');
        }
        
        if (romanString.includes('I-V-vi-IV')) {
            characteristics.push('Pop progression (vi-IV-I-V family)');
        }
        
        if (functions.filter(f => f.includes('Secondary')).length > 0) {
            characteristics.push('Contains secondary functions');
        }
        
        const chromaticChords = analysis.filter(a => !a.isNatural).length;
        if (chromaticChords > analysis.length * 0.3) {
            characteristics.push('Highly chromatic');
        }
        
        // Determine overall style
        let style = 'diatonic';
        if (characteristics.some(c => c.includes('Jazz'))) {
            style = 'jazz';
        } else if (characteristics.some(c => c.includes('Pop'))) {
            style = 'popular';
        } else if (characteristics.some(c => c.includes('chromatic'))) {
            style = 'chromatic';
        } else if (characteristics.some(c => c.includes('Secondary'))) {
            style = 'classical';
        }
        
        return { style, characteristics };
    }
}

// Create singleton instance
export const romanNumeralConverter = new RomanNumeralConverter();