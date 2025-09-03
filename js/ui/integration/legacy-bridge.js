// Legacy Bridge - Bridges new architecture with existing UI functions
// Ensures backward compatibility while enabling new features

import { eventBus } from '../../core/event-bus.js';
import { stateManager } from '../../core/state-manager.js';
import { analysisService } from '../../services/analysis-service.js';
import { chordSequenceService } from '../../services/chord-sequence-service.js';
import { analysisDisplay } from '../components/analysis-display.js';
import { generationDisplay } from '../components/generation-display.js';

export class LegacyBridge {
    constructor() {
        this.initialized = false;
        this.legacyFunctions = new Map();
        
        this.initialize();
    }

    initialize() {
        if (this.initialized) return;

        this.setupGlobalBridge();
        this.bridgeLegacyFunctions();
        this.setupStateSync();
        this.setupEventBridge();
        
        this.initialized = true;
        console.log('🌉 Legacy Bridge initialized - maintaining backward compatibility');
    }

    setupGlobalBridge() {
        // Make new services available globally for legacy code
        if (typeof window !== 'undefined') {
            window.HarmonicAnalyzer = {
                analysisService,
                chordSequenceService,
                analysisDisplay,
                generationDisplay,
                eventBus,
                stateManager
            };
        }
    }

    bridgeLegacyFunctions() {
        // Store original legacy functions if they exist
        if (typeof window !== 'undefined') {
            this.preserveLegacyFunction('analyzeSequence');
            this.preserveLegacyFunction('generateSequences');
            this.preserveLegacyFunction('addChord');
            this.preserveLegacyFunction('removeChord');
            this.preserveLegacyFunction('clearSequence');
            
            // Bridge analyzeSequence function
            window.analyzeSequence = this.createAnalyzeSequenceBridge();
            
            // Bridge generateSequences function  
            window.generateSequences = this.createGenerateSequencesBridge();
            
            // Bridge chord sequence functions
            window.addChord = this.createAddChordBridge();
            window.removeChord = this.createRemoveChordBridge();
            window.clearSequence = this.createClearSequenceBridge();
            
            // Additional bridge functions
            window.updateSequenceDisplay = this.createUpdateSequenceDisplayBridge();
            window.displayAnalysisResults = this.createDisplayAnalysisResultsBridge();
        }
    }

    preserveLegacyFunction(functionName) {
        if (typeof window !== 'undefined' && typeof window[functionName] === 'function') {
            this.legacyFunctions.set(functionName, window[functionName]);
            console.log(`📚 Preserved legacy function: ${functionName}`);
        }
    }

    createAnalyzeSequenceBridge() {
        return () => {
            // Use new analysis service
            const currentSequence = this.getCurrentSequenceFromLegacy();
            if (currentSequence && currentSequence.length > 0) {
                eventBus.emit('analysisRequested');
            } else {
                console.warn('No chord sequence available for analysis');
                alert('Please add chords to analyze first');
            }
        };
    }

    createGenerateSequencesBridge() {
        return () => {
            // Use new generation system with legacy UI integration
            const currentSequence = this.getCurrentSequenceFromLegacy();
            if (currentSequence && currentSequence.length >= 2) {
                // Get generation parameters from legacy UI
                const length = parseInt(document.getElementById('genLength')?.value) || 8;
                const count = parseInt(document.getElementById('genCount')?.value) || 3;
                
                const options = {
                    length: length,
                    count: count,
                    creativity: 0.7,
                    method: 'hybrid'
                };

                analysisService.generateSequences(options);
            } else {
                console.warn('Need at least 2 chords for generation');
                alert('Please add at least 2 chords first');
            }
        };
    }

    createAddChordBridge() {
        return (chord) => {
            if (chord) {
                chordSequenceService.addChord(chord);
                this.syncLegacySequence();
            }
        };
    }

    createRemoveChordBridge() {
        return (index) => {
            chordSequenceService.removeChord(index);
            this.syncLegacySequence();
        };
    }

    createClearSequenceBridge() {
        return () => {
            chordSequenceService.clearSequence();
            this.syncLegacySequence();
        };
    }

    createUpdateSequenceDisplayBridge() {
        return () => {
            // Update both new and legacy sequence displays
            const sequence = chordSequenceService.getCurrentSequence();
            this.updateLegacySequenceDisplay(sequence);
            eventBus.emit('sequenceDisplayUpdated', { sequence });
        };
    }

    createDisplayAnalysisResultsBridge() {
        return (results) => {
            // Bridge legacy analysis results display to new system
            if (results) {
                analysisDisplay.onAnalysisCompleted(results);
            }
        };
    }

    setupStateSync() {
        // Sync state between new and legacy systems
        eventBus.on('sequenceChanged', (data) => {
            this.syncLegacySequence(data.sequence);
        });

        eventBus.on('sequencesGenerated', (data) => {
            this.displayLegacyGenerationResults(data);
        });

        eventBus.on('analysisCompleted', (analysis) => {
            this.displayLegacyAnalysisResults(analysis);
        });
    }

    setupEventBridge() {
        // Bridge events between old and new systems
        if (typeof window !== 'undefined' && window.addEventListener) {
            // Listen for legacy UI events and forward to new system
            document.addEventListener('click', (event) => {
                const target = event.target;
                
                // Bridge analyze button clicks
                if (target.id === 'analyzeBtn' || target.textContent.includes('Analyze')) {
                    if (!target.classList.contains('new-system')) {
                        eventBus.emit('analysisRequested');
                    }
                }
                
                // Bridge generate button clicks
                if (target.id === 'generateBtn' || target.textContent.includes('Generate')) {
                    if (!target.classList.contains('new-system')) {
                        const currentSequence = this.getCurrentSequenceFromLegacy();
                        if (currentSequence && currentSequence.length >= 2) {
                            eventBus.emit('generationRequested');
                        }
                    }
                }
            });
        }
    }

    getCurrentSequenceFromLegacy() {
        // Try to get sequence from various legacy sources
        if (typeof window !== 'undefined') {
            if (window.chordSequence && Array.isArray(window.chordSequence)) {
                return [...window.chordSequence];
            }
            
            if (window.currentSequence && Array.isArray(window.currentSequence)) {
                return [...window.currentSequence];
            }
        }
        
        // Fallback to new service
        return chordSequenceService.getCurrentSequence();
    }

    syncLegacySequence(sequence = null) {
        const seq = sequence || chordSequenceService.getCurrentSequence();
        
        // Update legacy global sequence
        if (typeof window !== 'undefined') {
            window.chordSequence = [...seq];
            
            // Update legacy UI displays
            this.updateLegacySequenceDisplay(seq);
        }
    }

    updateLegacySequenceDisplay(sequence) {
        // Update sequence display in legacy UI
        const sequenceDisplay = document.getElementById('sequenceDisplay');
        if (sequenceDisplay) {
            sequenceDisplay.innerHTML = sequence.map((chord, index) => 
                `<span class="chord-item" data-index="${index}">${chord}</span>`
            ).join(' ');
        }

        // Update chord sequence container
        const chordContainer = document.querySelector('.chord-sequence');
        if (chordContainer) {
            chordContainer.innerHTML = sequence.map((chord, index) => 
                `<div class="chord-slot" data-index="${index}">
                    <span class="chord-name">${chord}</span>
                    <button class="remove-chord" onclick="removeChord(${index})">×</button>
                </div>`
            ).join('');
        }
    }

    displayLegacyGenerationResults(data) {
        // Display generation results in legacy format
        const container = document.getElementById('generatedList');
        if (container) {
            container.innerHTML = data.sequences.map((seqData, i) => `
                <div class="generated-sequence">
                    <strong>Sequence ${i + 1}:</strong><br>
                    ${seqData.sequence.join(', ')}
                    <div class="generation-meta">
                        Method: ${seqData.method}, Confidence: ${(seqData.confidence * 100).toFixed(0)}%
                    </div>
                </div>
            `).join('');
            
            // Show the container
            const generatedSequences = document.getElementById('generatedSequences');
            if (generatedSequences) {
                generatedSequences.classList.remove('hidden');
            }
        }
    }

    displayLegacyAnalysisResults(analysis) {
        // Display analysis results in legacy format
        const container = document.getElementById('analysisGrid');
        if (container) {
            let html = '';
            
            // Key detection
            if (analysis.keyDetection) {
                html += `
                    <div class="analysis-item">
                        <h4>Detected Key</h4>
                        <p>${analysis.keyDetection.key} ${analysis.keyDetection.mode}</p>
                        <p>Confidence: ${(analysis.keyDetection.confidence * 100).toFixed(1)}%</p>
                    </div>
                `;
            }
            
            // Style analysis
            if (analysis.styleAnalysis) {
                html += `
                    <div class="analysis-item">
                        <h4>Musical Style</h4>
                        <p>${analysis.styleAnalysis.dominantStyle}</p>
                        <p>${analysis.styleAnalysis.characteristics.join(', ')}</p>
                    </div>
                `;
            }
            
            // Pattern matches
            if (analysis.patternMatches && analysis.patternMatches.totalMatches > 0) {
                html += `
                    <div class="analysis-item">
                        <h4>Pattern Matches</h4>
                        <p>${analysis.patternMatches.totalMatches} patterns found</p>
                        ${analysis.patternMatches.bestMatch ? 
                            `<p>Best: ${analysis.patternMatches.bestMatch.name}</p>` : ''}
                    </div>
                `;
            }
            
            container.innerHTML = html;
            
            // Show analysis results
            const analysisResults = document.getElementById('analysisResults');
            if (analysisResults) {
                analysisResults.classList.remove('hidden');
            }
        }
    }

    // Call original legacy function if needed
    callLegacyFunction(functionName, ...args) {
        const legacyFunc = this.legacyFunctions.get(functionName);
        if (legacyFunc && typeof legacyFunc === 'function') {
            try {
                return legacyFunc.apply(window, args);
            } catch (error) {
                console.warn(`Error calling legacy function ${functionName}:`, error);
            }
        }
        return null;
    }

    // Get bridge status
    getStatus() {
        return {
            initialized: this.initialized,
            bridgedFunctions: Array.from(this.legacyFunctions.keys()),
            servicesAvailable: {
                analysisService: !!analysisService,
                chordSequenceService: !!chordSequenceService,
                analysisDisplay: !!analysisDisplay,
                generationDisplay: !!generationDisplay
            }
        };
    }
}

// Create singleton instance
export const legacyBridge = new LegacyBridge();

// Make available globally
if (typeof window !== 'undefined') {
    window.legacyBridge = legacyBridge;
}