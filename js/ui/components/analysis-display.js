// Analysis Display Component - Modern UI component for displaying analysis results
// Integrates new analysis system with legacy UI

import { eventBus } from '../../core/event-bus.js';
import { stateManager } from '../../core/state-manager.js';
import { analysisService } from '../../services/analysis-service.js';

export class AnalysisDisplay {
    constructor() {
        this.container = null;
        this.currentAnalysis = null;
        
        this.setupEventListeners();
        this.initialize();
    }

    initialize() {
        this.container = document.getElementById('analysisResults') || this.createContainer();
        this.setupUI();
    }

    createContainer() {
        const container = document.createElement('div');
        container.id = 'analysisResults';
        container.className = 'analysis-results';
        
        // Find a good place to insert it
        const mainContainer = document.querySelector('.container') || document.body;
        mainContainer.appendChild(container);
        
        return container;
    }

    setupEventListeners() {
        eventBus.on('analysisCompleted', this.onAnalysisCompleted.bind(this));
        eventBus.on('analysisError', this.onAnalysisError.bind(this));
        eventBus.on('analysisCleared', this.onAnalysisCleared.bind(this));
    }

    setupUI() {
        if (!this.container) return;

        this.container.innerHTML = `
            <div class="analysis-header">
                <h3>🎼 Harmonic Analysis</h3>
                <div class="analysis-controls">
                    <button id="analyzeBtn" class="btn btn-primary">Analyze Progression</button>
                    <button id="clearAnalysisBtn" class="btn btn-secondary">Clear</button>
                    <button id="exportAnalysisBtn" class="btn btn-secondary">Export</button>
                </div>
            </div>
            <div class="analysis-content" id="analysisContent">
                <div class="analysis-placeholder">
                    <p>Add chords and click "Analyze Progression" to see detailed harmonic analysis.</p>
                </div>
            </div>
        `;

        this.setupEventHandlers();
    }

    setupEventHandlers() {
        const analyzeBtn = document.getElementById('analyzeBtn');
        const clearBtn = document.getElementById('clearAnalysisBtn');
        const exportBtn = document.getElementById('exportAnalysisBtn');

        if (analyzeBtn) {
            analyzeBtn.addEventListener('click', () => {
                eventBus.emit('analysisRequested');
            });
        }

        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                analysisService.clearAnalysis();
            });
        }

        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                this.exportAnalysis();
            });
        }
    }

    onAnalysisCompleted(analysis) {
        this.currentAnalysis = analysis;
        this.renderAnalysis(analysis);
        this.showContainer();
    }

    onAnalysisError(data) {
        this.renderError(data.error);
        this.showContainer();
    }

    onAnalysisCleared() {
        this.currentAnalysis = null;
        this.renderPlaceholder();
    }

    renderAnalysis(analysis) {
        const content = document.getElementById('analysisContent');
        if (!content) return;

        content.innerHTML = `
            <div class="analysis-grid">
                ${this.renderKeySection(analysis.keyDetection)}
                ${this.renderRomanNumeralSection(analysis.romanNumeralAnalysis)}
                ${this.renderPatternSection(analysis.patternMatches)}
                ${this.renderStyleSection(analysis.styleAnalysis)}
                ${this.renderStructureSection(analysis.structuralAnalysis)}
                ${this.renderAssessmentSection(analysis.overallAssessment)}
            </div>
        `;
    }

    renderKeySection(keyDetection) {
        if (!keyDetection) {
            return `
                <div class="analysis-section">
                    <h4>🔑 Key Detection</h4>
                    <p class="no-data">Unable to detect key</p>
                </div>
            `;
        }

        const confidence = (keyDetection.confidence * 100).toFixed(1);
        const confidenceClass = keyDetection.confidence >= 0.8 ? 'high' : 
                              keyDetection.confidence >= 0.6 ? 'medium' : 'low';

        return `
            <div class="analysis-section">
                <h4>🔑 Key Detection</h4>
                <div class="key-result">
                    <div class="key-name">${keyDetection.key} ${keyDetection.mode}</div>
                    <div class="confidence ${confidenceClass}">
                        Confidence: ${confidence}%
                    </div>
                </div>
                ${keyDetection.alternatives && keyDetection.alternatives.length > 0 ? `
                    <div class="alternatives">
                        <h5>Alternative keys:</h5>
                        ${keyDetection.alternatives.map(alt => 
                            `<span class="alt-key">${alt.key} ${alt.mode} (${(alt.confidence * 100).toFixed(0)}%)</span>`
                        ).join('')}
                    </div>
                ` : ''}
            </div>
        `;
    }

    renderRomanNumeralSection(romanAnalysis) {
        if (!romanAnalysis || !romanAnalysis.analysis) {
            return `
                <div class="analysis-section">
                    <h4>🏛️ Roman Numeral Analysis</h4>
                    <p class="no-data">Roman numeral analysis not available</p>
                </div>
            `;
        }

        return `
            <div class="analysis-section">
                <h4>🏛️ Roman Numeral Analysis</h4>
                <div class="roman-numerals">
                    ${romanAnalysis.analysis.map((chord, index) => `
                        <div class="roman-chord">
                            <div class="original-chord">${chord.original}</div>
                            <div class="roman-numeral ${chord.isNatural ? 'natural' : 'chromatic'}">
                                ${chord.romanNumeral}
                            </div>
                            <div class="chord-function">${chord.function}</div>
                        </div>
                    `).join('')}
                </div>
                ${romanAnalysis.overallFunction ? `
                    <div class="progression-function">
                        <strong>Function:</strong> ${romanAnalysis.overallFunction}
                    </div>
                ` : ''}
            </div>
        `;
    }

    renderPatternSection(patternMatches) {
        if (!patternMatches || patternMatches.totalMatches === 0) {
            return `
                <div class="analysis-section">
                    <h4>🎯 Pattern Matches</h4>
                    <p class="no-data">No recognized patterns found</p>
                </div>
            `;
        }

        return `
            <div class="analysis-section">
                <h4>🎯 Pattern Matches</h4>
                <div class="pattern-summary">
                    Found ${patternMatches.totalMatches} matching patterns
                </div>
                ${patternMatches.bestMatch ? `
                    <div class="best-match">
                        <h5>Best Match:</h5>
                        <div class="pattern-match">
                            <div class="pattern-name">${patternMatches.bestMatch.name}</div>
                            <div class="pattern-type">${patternMatches.bestMatch.matchType} match</div>
                            <div class="pattern-description">${patternMatches.bestMatch.description || ''}</div>
                        </div>
                    </div>
                ` : ''}
                ${patternMatches.exactMatches.length > 1 ? `
                    <div class="other-matches">
                        <h5>Other exact matches:</h5>
                        ${patternMatches.exactMatches.slice(1, 4).map(match => `
                            <div class="pattern-match small">
                                <span class="pattern-name">${match.name}</span>
                                <span class="pattern-category">${match.category}</span>
                            </div>
                        `).join('')}
                    </div>
                ` : ''}
            </div>
        `;
    }

    renderStyleSection(styleAnalysis) {
        if (!styleAnalysis) {
            return `
                <div class="analysis-section">
                    <h4>🎨 Style Analysis</h4>
                    <p class="no-data">Style analysis not available</p>
                </div>
            `;
        }

        const confidence = (styleAnalysis.confidence * 100).toFixed(0);

        return `
            <div class="analysis-section">
                <h4>🎨 Style Analysis</h4>
                <div class="style-result">
                    <div class="dominant-style">
                        <span class="style-name">${styleAnalysis.dominantStyle}</span>
                        <span class="style-confidence">${confidence}% confidence</span>
                    </div>
                    ${styleAnalysis.characteristics.length > 0 ? `
                        <div class="style-characteristics">
                            ${styleAnalysis.characteristics.map(char => 
                                `<span class="characteristic">${char}</span>`
                            ).join('')}
                        </div>
                    ` : ''}
                </div>
                <div class="style-indicators">
                    ${Object.entries(styleAnalysis.indicators).map(([style, score]) => `
                        <div class="style-bar">
                            <span class="style-label">${style}</span>
                            <div class="bar-container">
                                <div class="bar-fill" style="width: ${(score / 10) * 100}%"></div>
                            </div>
                            <span class="score">${score}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    renderStructureSection(structuralAnalysis) {
        if (!structuralAnalysis) return '';

        return `
            <div class="analysis-section">
                <h4>🏗️ Structure</h4>
                <div class="structure-info">
                    <div class="structure-item">
                        <span class="label">Length:</span>
                        <span class="value">${structuralAnalysis.length} chords</span>
                    </div>
                    ${structuralAnalysis.symmetry ? `
                        <div class="structure-item">
                            <span class="label">Symmetry:</span>
                            <span class="value">${(structuralAnalysis.symmetry.functionalSymmetry * 100).toFixed(0)}%</span>
                        </div>
                    ` : ''}
                    ${structuralAnalysis.repetitions && structuralAnalysis.repetitions.length > 0 ? `
                        <div class="structure-item">
                            <span class="label">Repetitions:</span>
                            <span class="value">${structuralAnalysis.repetitions.length} patterns</span>
                        </div>
                    ` : ''}
                    ${structuralAnalysis.cadences && structuralAnalysis.cadences.length > 0 ? `
                        <div class="structure-item">
                            <span class="label">Cadences:</span>
                            <span class="value">${structuralAnalysis.cadences.map(c => c.name).join(', ')}</span>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }

    renderAssessmentSection(assessment) {
        if (!assessment) return '';

        return `
            <div class="analysis-section assessment-section">
                <h4>📊 Overall Assessment</h4>
                <div class="assessment-grid">
                    <div class="assessment-item">
                        <span class="label">Complexity:</span>
                        <span class="value complexity-${assessment.complexity}">${assessment.complexity}</span>
                    </div>
                    <div class="assessment-item">
                        <span class="label">Coherence:</span>
                        <span class="value coherence-${assessment.coherence}">${assessment.coherence}</span>
                    </div>
                    <div class="assessment-item">
                        <span class="label">Style:</span>
                        <span class="value">${assessment.style}</span>
                    </div>
                </div>
                ${assessment.strengths && assessment.strengths.length > 0 ? `
                    <div class="assessment-strengths">
                        <h5>✅ Strengths:</h5>
                        <ul>
                            ${assessment.strengths.map(s => `<li>${s}</li>`).join('')}
                        </ul>
                    </div>
                ` : ''}
                ${assessment.recommendations && assessment.recommendations.length > 0 ? `
                    <div class="assessment-recommendations">
                        <h5>💡 Recommendations:</h5>
                        <ul>
                            ${assessment.recommendations.map(r => `<li>${r}</li>`).join('')}
                        </ul>
                    </div>
                ` : ''}
            </div>
        `;
    }

    renderError(error) {
        const content = document.getElementById('analysisContent');
        if (!content) return;

        content.innerHTML = `
            <div class="analysis-error">
                <h4>❌ Analysis Error</h4>
                <p>${error}</p>
                <button class="btn btn-primary" onclick="eventBus.emit('analysisRequested')">
                    Try Again
                </button>
            </div>
        `;
    }

    renderPlaceholder() {
        const content = document.getElementById('analysisContent');
        if (!content) return;

        content.innerHTML = `
            <div class="analysis-placeholder">
                <p>Add chords and click "Analyze Progression" to see detailed harmonic analysis.</p>
            </div>
        `;
    }

    showContainer() {
        if (this.container) {
            this.container.classList.remove('hidden');
        }
    }

    hideContainer() {
        if (this.container) {
            this.container.classList.add('hidden');
        }
    }

    exportAnalysis() {
        if (!this.currentAnalysis) return;

        const analysisText = analysisService.exportAnalysis('text');
        
        // Create downloadable file
        const blob = new Blob([analysisText], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `harmonic-analysis-${Date.now()}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    }
}

// Create singleton instance
export const analysisDisplay = new AnalysisDisplay();

// Global integration for legacy compatibility
if (typeof window !== 'undefined') {
    window.analysisDisplay = analysisDisplay;
    
    // Legacy function integration
    window.analyzeSequence = function() {
        eventBus.emit('analysisRequested');
    };
}