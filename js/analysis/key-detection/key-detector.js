// Key Detection Service - Advanced Pattern-Based Key Detection
// Refactored from original harmonic-analysis.js

import { chordParser } from '../../theory/chords/chord-parser.js';
import { ScaleDegrees } from '../../theory/scales/scale-degrees.js';
import { NoteMappings } from '../../theory/notes/note-mappings.js';

export class KeyDetector {
    constructor() {
        this.parser = chordParser;
        
        // Enhanced pattern weights - prioritize complete progressions
        this.patternKeyImplications = {
            // Complete progressions weighted highest
            'ii7-V7-Imaj7': { 
                weight: 120, 
                getImpliedKey: (chords) => this.getKeyFromTwoFiveOne(chords, 'major')
            },
            'ii7b5-V7-i': { 
                weight: 120, 
                getImpliedKey: (chords) => this.getKeyFromTwoFiveOne(chords, 'minor')
            },
            'ii-V-I': { 
                weight: 110, 
                getImpliedKey: (chords) => this.getKeyFromTwoFiveOne(chords, 'major')
            },
            'ii°-V-i': { 
                weight: 110, 
                getImpliedKey: (chords) => this.getKeyFromTwoFiveOne(chords, 'minor')
            },
            'ii7b5-V7alt-i': { 
                weight: 115, 
                getImpliedKey: (chords) => this.getKeyFromTwoFiveOne(chords, 'minor')
            },
            // Rhythm Changes patterns - high weight
            'I-VI-ii-V': {
                weight: 100,
                getImpliedKey: (chords) => this.getKeyFromRhythmChanges(chords)
            },
            'I-VI-ii-V-iii-VI-ii-V': {
                weight: 130,
                getImpliedKey: (chords) => this.getKeyFromRhythmChanges(chords)
            },
            // Partial progressions
            'ii-V': {
                weight: 60,
                getImpliedKey: (chords) => this.getKeyFromTwoFive(chords)
            },
            'V-I': { 
                weight: 85,
                getImpliedKey: (chords) => this.getKeyFromCadence(chords, 'perfect', 'major')
            },
            'V-i': { 
                weight: 85,
                getImpliedKey: (chords) => this.getKeyFromCadence(chords, 'perfect', 'minor')
            },
            'V7-I': { 
                weight: 90,
                getImpliedKey: (chords) => this.getKeyFromCadence(chords, 'perfect', 'major')
            },
            'V7-i': { 
                weight: 90,
                getImpliedKey: (chords) => this.getKeyFromCadence(chords, 'perfect', 'minor')
            },
            'IV-I': { 
                weight: 60, 
                getImpliedKey: (chords) => this.getKeyFromCadence(chords, 'plagal', 'major')
            },
            'iv-i': { 
                weight: 60, 
                getImpliedKey: (chords) => this.getKeyFromCadence(chords, 'plagal', 'minor')
            },
            'V-vi': { 
                weight: 50,
                getImpliedKey: (chords) => this.getKeyFromDeceptiveCadence(chords)
            },
            'V-bVI': { 
                weight: 55,
                getImpliedKey: (chords) => this.getKeyFromDeceptiveCadenceMinor(chords)
            },
            'vi-ii-V-I': { 
                weight: 100,
                getImpliedKey: (chords) => this.getKeyFromCircle(chords, 4, 'major')
            },
            'iii-vi-ii-V-I': { 
                weight: 105,
                getImpliedKey: (chords) => this.getKeyFromCircle(chords, 5, 'major')
            },
            'I-V-vi-IV': { 
                weight: 40, 
                getImpliedKey: (chords) => this.getKeyFromPopProgression(chords, [0, 4, 5, 3])
            },
            'I-vi-IV-V': { 
                weight: 40, 
                getImpliedKey: (chords) => this.getKeyFromPopProgression(chords, [0, 5, 3, 4])
            },
            'vi-IV-I-V': { 
                weight: 35, 
                getImpliedKey: (chords) => this.getKeyFromPopProgression(chords, [5, 3, 0, 4])
            }
        };
    }

    // Main key detection method
    detectKey(chordSequence) {
        if (!chordSequence || chordSequence.length === 0) {
            return null;
        }

        // Find ALL patterns, prioritizing longer ones
        const foundPatterns = this.findAllPatterns(chordSequence);
        console.log('Found patterns:', JSON.stringify(foundPatterns, null, 2));
        
        // Collect key evidence from each pattern
        const keyEvidence = {};
        
        foundPatterns.forEach(pattern => {
            const implications = this.getPatternImplications(pattern, chordSequence);
            
            implications.forEach(implication => {
                let keyName = implication.key;
                if (implication.mode === 'minor' && !keyName.includes('m')) {
                    keyName = keyName + 'm';
                } else if (implication.mode === 'minor' && keyName.includes('m')) {
                    keyName = keyName.replace(/m+$/, '');
                }
                
                if (!keyEvidence[keyName]) {
                    keyEvidence[keyName] = {
                        key: keyName,
                        mode: implication.mode,
                        totalWeight: 0,
                        patterns: [],
                        hasCadence: false,
                        hasLongProgression: false
                    };
                }
                
                keyEvidence[keyName].totalWeight += implication.weight;
                keyEvidence[keyName].patterns.push({
                    pattern: pattern.type,
                    weight: implication.weight,
                    chords: pattern.chords,
                    confidence: implication.confidence || 0.8
                });
                
                // Mark special characteristics
                if (pattern.type.includes('V-I') || pattern.type.includes('V7-I')) {
                    keyEvidence[keyName].hasCadence = true;
                }
                
                if (pattern.length >= 4) {
                    keyEvidence[keyName].hasLongProgression = true;
                }
            });
        });
        
        // No evidence found
        if (Object.keys(keyEvidence).length === 0) {
            return this.fallbackKeyDetection(chordSequence);
        }
        
        // Find the best key
        const candidates = Object.values(keyEvidence);
        candidates.sort((a, b) => b.totalWeight - a.totalWeight);
        
        const winner = candidates[0];
        const confidence = this.calculateConfidence(winner, candidates);
        
        return {
            key: winner.key,
            mode: winner.mode,
            confidence: confidence,
            totalWeight: winner.totalWeight,
            evidence: winner.patterns,
            alternatives: candidates.slice(1, 3).map(c => ({
                key: c.key,
                mode: c.mode,
                confidence: this.calculateConfidence(c, candidates),
                weight: c.totalWeight
            }))
        };
    }

    // Find all patterns in the sequence
    findAllPatterns(chordSequence) {
        const patterns = [];
        
        // Try different pattern lengths (prioritize longer patterns)
        for (let length = Math.min(chordSequence.length, 8); length >= 2; length--) {
            for (let start = 0; start <= chordSequence.length - length; start++) {
                const subsequence = chordSequence.slice(start, start + length);
                const romanNumerals = this.convertToRomanNumerals(subsequence);
                
                if (romanNumerals) {
                    const patternString = this.createPatternString(romanNumerals);
                    
                    // Check if this pattern is recognized
                    if (this.patternKeyImplications[patternString]) {
                        patterns.push({
                            type: patternString,
                            chords: subsequence,
                            romanNumerals: romanNumerals,
                            start: start,
                            length: length
                        });
                    }
                }
            }
        }
        
        return patterns;
    }

    // Convert chords to roman numerals for pattern matching
    convertToRomanNumerals(chords) {
        // This is a simplified version - real implementation would be more sophisticated
        // For now, return null to skip complex conversion
        return null;
    }

    // Create pattern string from roman numerals
    createPatternString(romanNumerals) {
        return romanNumerals.join('-');
    }

    // Get key implications from a pattern
    getPatternImplications(pattern, chordSequence) {
        const patternData = this.patternKeyImplications[pattern.type];
        if (!patternData) return [];

        const implications = [];
        
        try {
            const keys = patternData.getImpliedKey(pattern.chords);
            if (Array.isArray(keys)) {
                keys.forEach(keyData => {
                    implications.push({
                        key: keyData.key,
                        mode: keyData.mode || 'major',
                        weight: patternData.weight,
                        confidence: keyData.confidence || 0.8
                    });
                });
            } else if (keys) {
                implications.push({
                    key: keys.key || keys,
                    mode: keys.mode || 'major',
                    weight: patternData.weight,
                    confidence: keys.confidence || 0.8
                });
            }
        } catch (error) {
            console.warn('Error getting pattern implications:', error);
        }
        
        return implications;
    }

    // Calculate confidence score
    calculateConfidence(candidate, allCandidates) {
        if (allCandidates.length === 0) return 0.5;
        
        const maxWeight = allCandidates[0].totalWeight;
        const baseConfidence = candidate.totalWeight / maxWeight;
        
        // Boost confidence for certain characteristics
        let confidenceBoost = 0;
        if (candidate.hasCadence) confidenceBoost += 0.1;
        if (candidate.hasLongProgression) confidenceBoost += 0.1;
        if (candidate.patterns.length > 2) confidenceBoost += 0.05;
        
        return Math.min(0.95, baseConfidence + confidenceBoost);
    }

    // Fallback key detection using chord roots
    fallbackKeyDetection(chordSequence) {
        const chordRoots = chordSequence.map(chord => {
            const parsed = this.parser.parse(chord);
            return parsed ? parsed.root : null;
        }).filter(Boolean);

        if (chordRoots.length === 0) return null;

        // Count occurrences of each root
        const rootCounts = {};
        chordRoots.forEach(root => {
            rootCounts[root] = (rootCounts[root] || 0) + 1;
        });

        // Find most common root
        const mostCommonRoot = Object.entries(rootCounts)
            .sort((a, b) => b[1] - a[1])
            .map(([root]) => root)[0];

        return {
            key: mostCommonRoot,
            mode: 'major', // Default to major
            confidence: 0.3, // Low confidence for fallback
            totalWeight: 10,
            evidence: [],
            alternatives: [],
            method: 'fallback'
        };
    }

    // Helper methods for pattern key detection
    getKeyFromTwoFiveOne(chords, mode) {
        // Simplified - would analyze the specific chords
        return { key: 'C', mode: mode };
    }

    getKeyFromTwoFive(chords) {
        return { key: 'C', mode: 'major' };
    }

    getKeyFromCadence(chords, cadenceType, mode) {
        return { key: 'C', mode: mode };
    }

    getKeyFromDeceptiveCadence(chords) {
        return { key: 'C', mode: 'major' };
    }

    getKeyFromDeceptiveCadenceMinor(chords) {
        return { key: 'C', mode: 'minor' };
    }

    getKeyFromCircle(chords, length, mode) {
        return { key: 'C', mode: mode };
    }

    getKeyFromRhythmChanges(chords) {
        return { key: 'C', mode: 'major' };
    }

    getKeyFromPopProgression(chords, pattern) {
        return { key: 'C', mode: 'major' };
    }

    // Get confidence score for a key detection result
    getConfidenceLevel(confidence) {
        if (confidence >= 0.8) return 'high';
        if (confidence >= 0.6) return 'medium';
        if (confidence >= 0.4) return 'low';
        return 'very_low';
    }

    // Get human-readable key name
    getDisplayName(keyResult) {
        if (!keyResult) return 'Unknown';
        
        const keyName = keyResult.key;
        const mode = keyResult.mode;
        
        if (mode === 'minor') {
            return keyName.includes('m') ? keyName : `${keyName} minor`;
        } else {
            return keyName.replace('m', '') + ' major';
        }
    }
}

// Create singleton instance
export const keyDetector = new KeyDetector();