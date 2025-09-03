// Generation Display Component - UI for sequence generation
// Integrates new generation system with existing interface

import { eventBus } from '../../core/event-bus.js';
import { stateManager } from '../../core/state-manager.js';
import { analysisService } from '../../services/analysis-service.js';
import { chordSequenceService } from '../../services/chord-sequence-service.js';

export class GenerationDisplay {
    constructor() {
        this.container = null;
        this.generatedSequences = [];
        
        this.setupEventListeners();
        this.initialize();
    }

    initialize() {
        this.container = document.getElementById('generatedSequences') || this.createContainer();
        this.setupUI();
    }

    createContainer() {
        const container = document.createElement('div');
        container.id = 'generatedSequences';
        container.className = 'generation-results hidden';
        
        // Find generation module
        const generationModule = document.querySelector('.module h2')?.parentElement;
        if (generationModule) {
            generationModule.appendChild(container);
        }
        
        return container;
    }

    setupEventListeners() {
        eventBus.on('sequencesGenerated', this.onSequencesGenerated.bind(this));
        eventBus.on('generationError', this.onGenerationError.bind(this));
    }

    setupUI() {
        if (!this.container) return;

        // Enhanced generation controls
        const controls = this.createGenerationControls();
        const results = this.createResultsContainer();

        this.container.innerHTML = controls + results;
        this.setupEventHandlers();
    }

    createGenerationControls() {
        return `
            <div class="generation-controls">
                <div class="generation-options">
                    <div class="option-group">
                        <label>Length:</label>
                        <input type="number" id="genLength" value="8" min="4" max="32">
                    </div>
                    <div class="option-group">
                        <label>Count:</label>
                        <input type="number" id="genCount" value="3" min="1" max="10">
                    </div>
                    <div class="option-group">
                        <label>Creativity:</label>
                        <input type="range" id="genCreativity" value="0.7" min="0" max="1" step="0.1">
                        <span class="creativity-value">0.7</span>
                    </div>
                    <div class="option-group">
                        <label>Method:</label>
                        <select id="genMethod">
                            <option value="hybrid">Hybrid (Recommended)</option>
                            <option value="markov">Markov Chain</option>
                            <option value="pattern">Pattern-Based</option>
                        </select>
                    </div>
                </div>
                <div class="generation-actions">
                    <button id="generateBtn" class="btn btn-success">Generate Sequences</button>
                    <button id="clearGenBtn" class="btn btn-secondary">Clear</button>
                </div>
            </div>
        `;
    }

    createResultsContainer() {
        return `
            <div class="generation-results-content" id="generationResultsContent">
                <div id="generatedList" class="generated-list"></div>
            </div>
        `;
    }

    setupEventHandlers() {
        const generateBtn = document.getElementById('generateBtn');
        const clearBtn = document.getElementById('clearGenBtn');
        const creativitySlider = document.getElementById('genCreativity');
        const creativityValue = document.querySelector('.creativity-value');

        if (generateBtn) {
            generateBtn.addEventListener('click', () => {
                this.generateSequences();
            });
        }

        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                this.clearResults();
            });
        }

        if (creativitySlider && creativityValue) {
            creativitySlider.addEventListener('input', () => {
                creativityValue.textContent = creativitySlider.value;
            });
        }
    }

    generateSequences() {
        const length = parseInt(document.getElementById('genLength')?.value) || 8;
        const count = parseInt(document.getElementById('genCount')?.value) || 3;
        const creativity = parseFloat(document.getElementById('genCreativity')?.value) || 0.7;
        const method = document.getElementById('genMethod')?.value || 'hybrid';

        const options = {
            length: length,
            count: count,
            creativity: creativity,
            method: method
        };

        // Show loading state
        this.showLoading();

        // Generate sequences
        analysisService.generateSequences(options);
    }

    onSequencesGenerated(data) {
        this.generatedSequences = data.sequences;
        this.renderSequences(data);
        this.showContainer();
    }

    onGenerationError(data) {
        this.renderError(data.error);
        this.showContainer();
    }

    renderSequences(data) {
        const list = document.getElementById('generatedList');
        if (!list) return;

        list.innerHTML = `
            <div class="generation-header">
                <h4>Generated Sequences</h4>
                <div class="generation-info">
                    Based on: ${data.sourceSequence.join(' - ')}
                </div>
            </div>
            <div class="sequences-container">
                ${data.sequences.map((seq, index) => this.renderSequence(seq, index)).join('')}
            </div>
        `;
    }

    renderSequence(sequenceData, index) {
        const confidence = sequenceData.confidence ? 
            `<span class="confidence">Confidence: ${(sequenceData.confidence * 100).toFixed(0)}%</span>` : '';
        
        const method = sequenceData.method ? 
            `<span class="method">${sequenceData.method}</span>` : '';

        const style = sequenceData.style ? 
            `<span class="style">${sequenceData.style}</span>` : '';

        return `
            <div class="generated-sequence" data-index="${index}">
                <div class="sequence-header">
                    <h5>Sequence ${index + 1}</h5>
                    <div class="sequence-meta">
                        ${method}
                        ${style}
                        ${confidence}
                    </div>
                </div>
                <div class="sequence-chords">
                    ${sequenceData.sequence.map(chord => 
                        `<span class="chord-item" onclick="chordSequenceService.addChord('${chord}')">${chord}</span>`
                    ).join('')}
                </div>
                <div class="sequence-actions">
                    <button class="btn btn-sm btn-primary" onclick="generationDisplay.useSequence(${index})">
                        Use This Sequence
                    </button>
                    <button class="btn btn-sm btn-secondary" onclick="generationDisplay.appendSequence(${index})">
                        Append to Current
                    </button>
                    <button class="btn btn-sm btn-secondary" onclick="generationDisplay.analyzeSequence(${index})">
                        Analyze
                    </button>
                </div>
            </div>
        `;
    }

    renderError(error) {
        const list = document.getElementById('generatedList');
        if (!list) return;

        list.innerHTML = `
            <div class="generation-error">
                <h4>❌ Generation Error</h4>
                <p>${error}</p>
                <button class="btn btn-primary" onclick="generationDisplay.generateSequences()">
                    Try Again
                </button>
            </div>
        `;
    }

    showLoading() {
        const list = document.getElementById('generatedList');
        if (!list) return;

        list.innerHTML = `
            <div class="generation-loading">
                <h4>🎵 Generating Sequences...</h4>
                <div class="loading-animation">
                    <div class="loading-note">♪</div>
                    <div class="loading-note">♫</div>
                    <div class="loading-note">♪</div>
                </div>
            </div>
        `;

        this.showContainer();
    }

    showContainer() {
        if (this.container) {
            this.container.classList.remove('hidden');
        }
    }

    clearResults() {
        this.generatedSequences = [];
        const list = document.getElementById('generatedList');
        if (list) {
            list.innerHTML = '';
        }
        if (this.container) {
            this.container.classList.add('hidden');
        }
    }

    // Action handlers
    useSequence(index) {
        if (index >= 0 && index < this.generatedSequences.length) {
            const sequence = this.generatedSequences[index].sequence;
            chordSequenceService.replaceSequence(sequence);
            
            // Show success feedback
            this.showFeedback(`Replaced current sequence with generated sequence ${index + 1}`);
        }
    }

    appendSequence(index) {
        if (index >= 0 && index < this.generatedSequences.length) {
            const sequence = this.generatedSequences[index].sequence;
            sequence.forEach(chord => chordSequenceService.addChord(chord));
            
            // Show success feedback
            this.showFeedback(`Appended generated sequence ${index + 1} to current sequence`);
        }
    }

    analyzeSequence(index) {
        if (index >= 0 && index < this.generatedSequences.length) {
            const sequence = this.generatedSequences[index].sequence;
            analysisService.performAnalysis(sequence);
        }
    }

    showFeedback(message) {
        // Create temporary feedback notification
        const feedback = document.createElement('div');
        feedback.className = 'generation-feedback';
        feedback.textContent = message;
        
        this.container.appendChild(feedback);
        
        setTimeout(() => {
            feedback.remove();
        }, 3000);
    }

    // Get current generation settings
    getCurrentSettings() {
        return {
            length: parseInt(document.getElementById('genLength')?.value) || 8,
            count: parseInt(document.getElementById('genCount')?.value) || 3,
            creativity: parseFloat(document.getElementById('genCreativity')?.value) || 0.7,
            method: document.getElementById('genMethod')?.value || 'hybrid'
        };
    }
}

// Create singleton instance
export const generationDisplay = new GenerationDisplay();

// Global integration for legacy compatibility
if (typeof window !== 'undefined') {
    window.generationDisplay = generationDisplay;
    
    // Legacy function integration
    window.generateSequences = function() {
        generationDisplay.generateSequences();
    };
}