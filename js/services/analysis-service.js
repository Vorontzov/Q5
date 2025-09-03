// Analysis Service - Comprehensive harmonic analysis service
// Coordinates all analysis modules and provides unified analysis interface

import { eventBus } from '../core/event-bus.js';
import { stateManager } from '../core/state-manager.js';
import { keyDetector } from '../analysis/key-detection/key-detector.js';
import { romanNumeralConverter } from '../analysis/roman-numerals/converter.js';
import { sequenceGenerator } from '../analysis/generation/sequence-generator.js';
import { patternIndex } from '../data/patterns/pattern-index.js';
import { chordSequenceService } from './chord-sequence-service.js';

export class AnalysisService {
    constructor() {
        this.lastAnalysis = null;
        this.analysisHistory = [];
        this.maxHistorySize = 20;
        
        this.setupEventListeners();
    }

    setupEventListeners() {
        eventBus.on('sequenceChanged', this.handleSequenceChange.bind(this));
        eventBus.on('analysisRequested', this.performAnalysis.bind(this));
        eventBus.on('generationRequested', this.generateSequences.bind(this));
    }

    // Perform comprehensive analysis of chord sequence
    async performAnalysis(chordSequence = null) {
        try {
            const sequence = chordSequence || chordSequenceService.getCurrentSequence();
            
            if (!sequence || sequence.length === 0) {
                eventBus.emit('analysisError', { error: 'No chords to analyze' });
                return null;
            }

            const analysis = {
                sequence: [...sequence],
                timestamp: Date.now(),
                
                // Key detection
                keyDetection: await this.analyzeKey(sequence),
                
                // Roman numeral analysis
                romanNumeralAnalysis: null,
                
                // Pattern matching
                patternMatches: await this.findPatterns(sequence),
                
                // Style analysis
                styleAnalysis: await this.analyzeStyle(sequence),
                
                // Structural analysis
                structuralAnalysis: await this.analyzeStructure(sequence),
                
                // Overall assessment
                overallAssessment: null
            };

            // Roman numeral analysis (depends on key detection)
            if (analysis.keyDetection) {
                analysis.romanNumeralAnalysis = await this.analyzeRomanNumerals(
                    sequence, 
                    analysis.keyDetection
                );
            }

            // Overall assessment
            analysis.overallAssessment = this.createOverallAssessment(analysis);

            // Store analysis
            this.lastAnalysis = analysis;
            this.addToHistory(analysis);

            // Update state
            stateManager.setState({
                analysisResults: analysis,
                currentKey: analysis.keyDetection?.key || null,
                detectedPatterns: analysis.patternMatches || []
            });

            // Emit results
            eventBus.emit('analysisCompleted', analysis);

            return analysis;

        } catch (error) {
            console.error('Analysis failed:', error);
            eventBus.emit('analysisError', { error: error.message });
            return null;
        }
    }

    // Analyze key of sequence
    async analyzeKey(sequence) {
        try {
            return keyDetector.detectKey(sequence);
        } catch (error) {
            console.error('Key detection failed:', error);
            return null;
        }
    }

    // Analyze roman numerals
    async analyzeRomanNumerals(sequence, keyDetection) {
        try {
            return romanNumeralConverter.analyzeProgression(sequence, keyDetection);
        } catch (error) {
            console.error('Roman numeral analysis failed:', error);
            return null;
        }
    }

    // Find matching patterns
    async findPatterns(sequence) {
        try {
            const matches = patternIndex.findMatchingPatterns(sequence);
            
            return {
                exactMatches: matches.filter(m => m.matchType === 'exact'),
                subsequenceMatches: matches.filter(m => m.matchType === 'subsequence'),
                fuzzyMatches: matches.filter(m => m.matchType === 'fuzzy'),
                totalMatches: matches.length,
                bestMatch: matches.length > 0 ? matches[0] : null
            };
        } catch (error) {
            console.error('Pattern matching failed:', error);
            return null;
        }
    }

    // Analyze musical style
    async analyzeStyle(sequence) {
        try {
            const styleIndicators = {
                jazz: 0,
                classical: 0,
                pop: 0,
                blues: 0,
                modal: 0
            };

            // Analyze chord types and extensions
            for (const chord of sequence) {
                if (chord.includes('7') && !chord.includes('maj7')) {
                    styleIndicators.jazz += 2;
                    styleIndicators.blues += 1;
                }
                
                if (chord.includes('maj7') || chord.includes('m7') || chord.includes('dim7')) {
                    styleIndicators.jazz += 1;
                }
                
                if (chord.includes('sus') || chord.includes('add')) {
                    styleIndicators.pop += 1;
                }
                
                if (chord.match(/^[ABCDEFG][#b]?$/)) {
                    styleIndicators.classical += 1;
                    styleIndicators.pop += 1;
                }
            }

            // Analyze sequence length patterns
            if (sequence.length === 12) {
                styleIndicators.blues += 3;
            } else if (sequence.length === 4 || sequence.length === 8) {
                styleIndicators.pop += 2;
            } else if (sequence.length >= 8) {
                styleIndicators.classical += 1;
            }

            // Find dominant style
            const dominantStyle = Object.entries(styleIndicators)
                .sort((a, b) => b[1] - a[1])[0];

            return {
                indicators: styleIndicators,
                dominantStyle: dominantStyle[0],
                confidence: dominantStyle[1] / (sequence.length * 2),
                characteristics: this.getStyleCharacteristics(sequence, dominantStyle[0])
            };

        } catch (error) {
            console.error('Style analysis failed:', error);
            return null;
        }
    }

    // Get style-specific characteristics
    getStyleCharacteristics(sequence, style) {
        const characteristics = [];

        switch (style) {
            case 'jazz':
                if (sequence.some(c => c.includes('7'))) {
                    characteristics.push('Uses extended harmony');
                }
                if (sequence.join('-').includes('ii-V') || sequence.join('-').includes('ii7-V7')) {
                    characteristics.push('Contains ii-V motion');
                }
                break;
                
            case 'pop':
                if (sequence.includes('I') || sequence.includes('vi') || sequence.includes('IV') || sequence.includes('V')) {
                    characteristics.push('Uses common pop chord functions');
                }
                break;
                
            case 'blues':
                if (sequence.filter(c => c.includes('7')).length > sequence.length * 0.5) {
                    characteristics.push('Heavy use of dominant 7th chords');
                }
                if (sequence.length === 12) {
                    characteristics.push('12-bar form structure');
                }
                break;
                
            case 'classical':
                if (sequence.some(c => c.includes('dim') || c.includes('°'))) {
                    characteristics.push('Uses diminished harmony');
                }
                break;
        }

        return characteristics;
    }

    // Analyze structural patterns
    async analyzeStructure(sequence) {
        try {
            return {
                length: sequence.length,
                symmetry: this.analyzeSymmetry(sequence),
                repetitions: this.findRepetitions(sequence),
                cadences: this.findCadences(sequence),
                modulations: this.findModulations(sequence)
            };
        } catch (error) {
            console.error('Structural analysis failed:', error);
            return null;
        }
    }

    // Analyze sequence symmetry
    analyzeSymmetry(sequence) {
        const half = Math.floor(sequence.length / 2);
        const firstHalf = sequence.slice(0, half);
        const secondHalf = sequence.slice(-half);
        
        const exactSymmetry = JSON.stringify(firstHalf) === JSON.stringify(secondHalf.reverse());
        const functionalSymmetry = this.compareFunctionalSymmetry(firstHalf, secondHalf);
        
        return {
            isExactlySymmetric: exactSymmetry,
            functionalSymmetry: functionalSymmetry,
            symmetryScore: functionalSymmetry
        };
    }

    // Compare functional symmetry
    compareFunctionalSymmetry(seq1, seq2) {
        if (seq1.length !== seq2.length) return 0;
        
        let matches = 0;
        for (let i = 0; i < seq1.length; i++) {
            // Simplified functional comparison
            if (this.getChordFunction(seq1[i]) === this.getChordFunction(seq2[i])) {
                matches++;
            }
        }
        
        return matches / seq1.length;
    }

    // Get basic chord function
    getChordFunction(chord) {
        // Very simplified - real implementation would be more sophisticated
        if (chord.includes('V') || chord.includes('7')) return 'dominant';
        if (chord.includes('IV') || chord.includes('ii')) return 'subdominant';
        return 'tonic';
    }

    // Find repetitions in sequence
    findRepetitions(sequence) {
        const repetitions = [];
        
        for (let length = 2; length <= Math.floor(sequence.length / 2); length++) {
            for (let start = 0; start <= sequence.length - length * 2; start++) {
                const pattern = sequence.slice(start, start + length);
                const patternStr = pattern.join('|');
                
                for (let nextStart = start + length; nextStart <= sequence.length - length; nextStart++) {
                    const nextPattern = sequence.slice(nextStart, nextStart + length);
                    const nextPatternStr = nextPattern.join('|');
                    
                    if (patternStr === nextPatternStr) {
                        repetitions.push({
                            pattern: pattern,
                            positions: [start, nextStart],
                            length: length
                        });
                    }
                }
            }
        }
        
        return repetitions;
    }

    // Find cadences
    findCadences(sequence) {
        const cadences = [];
        const cadencePatterns = [
            { pattern: ['V', 'I'], name: 'Authentic Cadence' },
            { pattern: ['V7', 'I'], name: 'Dominant 7th Cadence' },
            { pattern: ['IV', 'I'], name: 'Plagal Cadence' },
            { pattern: ['ii', 'V', 'I'], name: 'ii-V-I Cadence' }
        ];
        
        for (const cadencePattern of cadencePatterns) {
            const patternLength = cadencePattern.pattern.length;
            
            for (let i = 0; i <= sequence.length - patternLength; i++) {
                const subsequence = sequence.slice(i, i + patternLength);
                
                // Simplified matching - real implementation would be more sophisticated
                if (JSON.stringify(subsequence) === JSON.stringify(cadencePattern.pattern)) {
                    cadences.push({
                        name: cadencePattern.name,
                        position: i,
                        chords: subsequence
                    });
                }
            }
        }
        
        return cadences;
    }

    // Find potential modulations
    findModulations(sequence) {
        // Simplified modulation detection
        // Real implementation would analyze key changes throughout the sequence
        return [];
    }

    // Create overall assessment
    createOverallAssessment(analysis) {
        const assessment = {
            complexity: 'medium',
            coherence: 'high',
            style: analysis.styleAnalysis?.dominantStyle || 'unknown',
            recommendations: [],
            strengths: [],
            areas_for_improvement: []
        };

        // Assess complexity
        const hasExtensions = analysis.sequence.some(chord => 
            chord.includes('7') || chord.includes('9') || chord.includes('11') || chord.includes('13')
        );
        const hasAlterations = analysis.sequence.some(chord => 
            chord.includes('b') || chord.includes('#') || chord.includes('dim') || chord.includes('aug')
        );
        
        if (hasExtensions && hasAlterations) {
            assessment.complexity = 'high';
        } else if (hasExtensions || hasAlterations) {
            assessment.complexity = 'medium';
        } else {
            assessment.complexity = 'low';
        }

        // Assess coherence
        if (analysis.keyDetection && analysis.keyDetection.confidence > 0.8) {
            assessment.coherence = 'high';
            assessment.strengths.push('Strong tonal center');
        } else if (analysis.keyDetection && analysis.keyDetection.confidence > 0.5) {
            assessment.coherence = 'medium';
        } else {
            assessment.coherence = 'low';
            assessment.areas_for_improvement.push('Unclear tonal center');
        }

        // Pattern-based recommendations
        if (analysis.patternMatches && analysis.patternMatches.totalMatches > 0) {
            assessment.strengths.push('Contains recognizable harmonic patterns');
        } else {
            assessment.recommendations.push('Consider incorporating common harmonic patterns');
        }

        return assessment;
    }

    // Generate new sequences based on current analysis
    async generateSequences(options = {}) {
        try {
            const currentSequence = chordSequenceService.getCurrentSequence();
            
            if (currentSequence.length < 2) {
                throw new Error('Need at least 2 chords to generate sequences');
            }

            const generationOptions = {
                length: options.length || 8,
                count: options.count || 3,
                creativity: options.creativity || 0.7,
                ...options
            };

            // Generate sequences using multiple methods
            const markovSequences = sequenceGenerator.generateMarkovSequences(
                currentSequence, 
                generationOptions
            );

            const patternSequences = sequenceGenerator.generatePatternBasedSequences({
                ...generationOptions,
                style: this.lastAnalysis?.styleAnalysis?.dominantStyle || 'jazz',
                key: this.lastAnalysis?.keyDetection?.key || 'C'
            });

            const allSequences = [...markovSequences, ...patternSequences];

            eventBus.emit('sequencesGenerated', {
                sequences: allSequences,
                sourceSequence: currentSequence,
                options: generationOptions
            });

            return allSequences;

        } catch (error) {
            console.error('Sequence generation failed:', error);
            eventBus.emit('generationError', { error: error.message });
            return [];
        }
    }

    // Add analysis to history
    addToHistory(analysis) {
        this.analysisHistory.unshift(analysis);
        
        if (this.analysisHistory.length > this.maxHistorySize) {
            this.analysisHistory = this.analysisHistory.slice(0, this.maxHistorySize);
        }
    }

    // Get last analysis
    getLastAnalysis() {
        return this.lastAnalysis;
    }

    // Get analysis history
    getAnalysisHistory() {
        return [...this.analysisHistory];
    }

    // Clear analysis data
    clearAnalysis() {
        this.lastAnalysis = null;
        stateManager.setState({
            analysisResults: null,
            currentKey: null,
            detectedPatterns: []
        });
        
        eventBus.emit('analysisCleared');
    }

    // Export analysis results
    exportAnalysis(format = 'json') {
        if (!this.lastAnalysis) return null;

        switch (format) {
            case 'json':
                return JSON.stringify(this.lastAnalysis, null, 2);
            case 'text':
                return this.analysisToText(this.lastAnalysis);
            default:
                return this.lastAnalysis;
        }
    }

    // Convert analysis to readable text
    analysisToText(analysis) {
        if (!analysis) return 'No analysis available';

        let text = `Harmonic Analysis Report\n`;
        text += `Generated: ${new Date(analysis.timestamp).toLocaleString()}\n\n`;
        
        text += `Chord Sequence: ${analysis.sequence.join(' - ')}\n\n`;
        
        if (analysis.keyDetection) {
            text += `Key: ${keyDetector.getDisplayName(analysis.keyDetection)}\n`;
            text += `Confidence: ${(analysis.keyDetection.confidence * 100).toFixed(1)}%\n\n`;
        }
        
        if (analysis.styleAnalysis) {
            text += `Style: ${analysis.styleAnalysis.dominantStyle}\n`;
            text += `Characteristics: ${analysis.styleAnalysis.characteristics.join(', ')}\n\n`;
        }
        
        if (analysis.patternMatches && analysis.patternMatches.totalMatches > 0) {
            text += `Pattern Matches: ${analysis.patternMatches.totalMatches}\n`;
            if (analysis.patternMatches.bestMatch) {
                text += `Best Match: ${analysis.patternMatches.bestMatch.name}\n\n`;
            }
        }
        
        if (analysis.overallAssessment) {
            text += `Overall Assessment:\n`;
            text += `- Complexity: ${analysis.overallAssessment.complexity}\n`;
            text += `- Coherence: ${analysis.overallAssessment.coherence}\n`;
            if (analysis.overallAssessment.strengths.length > 0) {
                text += `- Strengths: ${analysis.overallAssessment.strengths.join(', ')}\n`;
            }
        }
        
        return text;
    }

    // Event handlers
    handleSequenceChange(data) {
        if (stateManager.getState('autoAnalysis')) {
            // Auto-analyze if enabled and sequence is substantial
            if (data.sequence && data.sequence.length >= 3) {
                setTimeout(() => this.performAnalysis(data.sequence), 500);
            }
        }
    }

    // Get service statistics
    getStats() {
        return {
            analysesPerformed: this.analysisHistory.length,
            lastAnalysisTime: this.lastAnalysis?.timestamp || null,
            avgSequenceLength: this.analysisHistory.length > 0 ?
                this.analysisHistory.reduce((sum, a) => sum + a.sequence.length, 0) / this.analysisHistory.length : 0
        };
    }
}

// Create singleton instance
export const analysisService = new AnalysisService();