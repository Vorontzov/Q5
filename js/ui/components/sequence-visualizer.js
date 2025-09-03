/**
 * Sequence Visualizer UI Component
 * Handles visual representation of chord sequences with playback indication
 */

import { audioLogger } from '../../utils/logger.js';
import { ErrorHandler } from '../../utils/error-handler.js';
import { DOMUtils } from '../helpers/dom-utils.js';

const logger = audioLogger;

export class SequenceVisualizer {
    constructor(eventBus, stateManager) {
        this.eventBus = eventBus;
        this.stateManager = stateManager;
        this.currentSequence = [];
        this.currentIndex = -1;
        this.isPlaying = false;
        this.visualization = 'bars'; // 'bars', 'circles', 'waveform'
        
        // Animation settings
        this.animationSpeed = 300;
        this.colors = {
            default: '#4a5568',
            playing: '#48bb78',
            completed: '#38a169',
            upcoming: '#e2e8f0'
        };
        
        // Bind methods
        this.handleSequenceUpdate = this.handleSequenceUpdate.bind(this);
        this.handlePlaybackProgress = this.handlePlaybackProgress.bind(this);
        
        logger.info('SequenceVisualizer', 'Component initialized');
    }

    /**
     * Initialize the sequence visualizer
     */
    async initialize() {
        try {
            this.setupEventListeners();
            this.createVisualizationContainer();
            
            // Subscribe to state changes
            this.stateManager.subscribe('chordSequence', this.handleSequenceUpdate);
            this.stateManager.subscribe('currentChordIndex', (index) => {
                this.updateCurrentIndex(index);
            });
            
            logger.info('SequenceVisualizer', 'Initialized successfully');
            return true;
            
        } catch (error) {
            ErrorHandler.handle(error, 'SequenceVisualizer.initialize');
            return false;
        }
    }

    /**
     * Setup event listeners
     * @private
     */
    setupEventListeners() {
        // Listen for playback events
        this.eventBus.on('playback:started', (data) => {
            this.isPlaying = true;
            this.updateVisualization();
        });

        this.eventBus.on('playback:paused', () => {
            this.isPlaying = false;
            this.updateVisualization();
        });

        this.eventBus.on('playback:stopped', () => {
            this.isPlaying = false;
            this.currentIndex = -1;
            this.updateVisualization();
        });

        this.eventBus.on('playback:progress', this.handlePlaybackProgress);

        // Listen for sequence events
        this.eventBus.on('sequence:loaded', (data) => {
            this.updateSequence(data.sequence);
        });

        // Listen for visualization commands
        this.eventBus.on('visualizer:changeStyle', (data) => {
            this.setVisualizationStyle(data.style);
        });
    }

    /**
     * Create the visualization container
     * @private
     */
    createVisualizationContainer() {
        const container = document.querySelector('#sequenceVisualizerContainer');
        if (!container) {
            logger.warn('SequenceVisualizer', 'Visualization container not found');
            return;
        }

        const visualizerHTML = `
            <div class="sequence-visualizer">
                <div class="visualizer-header">
                    <h3 class="visualizer-title">Chord Sequence</h3>
                    <div class="visualizer-controls">
                        <select id="visualizationStyle" class="style-select">
                            <option value="bars">Bars</option>
                            <option value="circles">Circles</option>
                            <option value="waveform">Waveform</option>
                        </select>
                        <button class="btn btn-small" onclick="window.sequenceVisualizer.toggleFullscreen()">
                            🔍
                        </button>
                    </div>
                </div>
                <div class="visualization-container" id="visualizationContainer">
                    <div class="empty-state">
                        <span class="empty-icon">🎵</span>
                        <p>No sequence loaded</p>
                    </div>
                </div>
                <div class="sequence-info" id="sequenceInfo">
                    <span class="chord-count">0 chords</span>
                    <span class="current-position">- / -</span>
                    <span class="estimated-duration">0:00</span>
                </div>
            </div>
        `;

        container.innerHTML = visualizerHTML;
        this.attachVisualizationEventListeners();
    }

    /**
     * Attach event listeners to visualization controls
     * @private
     */
    attachVisualizationEventListeners() {
        const styleSelect = document.getElementById('visualizationStyle');
        if (styleSelect) {
            styleSelect.addEventListener('change', (e) => {
                this.setVisualizationStyle(e.target.value);
            });
        }
    }

    /**
     * Update the current sequence
     */
    updateSequence(sequence) {
        if (!Array.isArray(sequence)) {
            logger.warn('SequenceVisualizer', 'Invalid sequence provided');
            return false;
        }

        this.currentSequence = [...sequence];
        this.currentIndex = -1;
        this.updateVisualization();
        this.updateSequenceInfo();
        
        logger.debug('SequenceVisualizer', `Sequence updated: ${sequence.length} chords`);
        return true;
    }

    /**
     * Update current playback index
     */
    updateCurrentIndex(index) {
        this.currentIndex = index;
        this.updateVisualization();
    }

    /**
     * Set visualization style
     */
    setVisualizationStyle(style) {
        if (['bars', 'circles', 'waveform'].includes(style)) {
            this.visualization = style;
            this.updateVisualization();
            
            // Update select element
            const select = document.getElementById('visualizationStyle');
            if (select) select.value = style;
            
            logger.debug('SequenceVisualizer', `Visualization style changed to: ${style}`);
            this.eventBus.emit('visualizer:styleChanged', { style });
        }
    }

    /**
     * Update the visualization display
     * @private
     */
    updateVisualization() {
        const container = document.getElementById('visualizationContainer');
        if (!container) return;

        if (this.currentSequence.length === 0) {
            this.showEmptyState(container);
            return;
        }

        switch (this.visualization) {
            case 'bars':
                this.renderBarsVisualization(container);
                break;
            case 'circles':
                this.renderCirclesVisualization(container);
                break;
            case 'waveform':
                this.renderWaveformVisualization(container);
                break;
            default:
                this.renderBarsVisualization(container);
        }
    }

    /**
     * Show empty state
     * @private
     */
    showEmptyState(container) {
        container.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">🎵</span>
                <p>No sequence loaded</p>
            </div>
        `;
    }

    /**
     * Render bars visualization
     * @private
     */
    renderBarsVisualization(container) {
        const barsHTML = this.currentSequence.map((chord, index) => {
            const state = this.getChordState(index);
            const height = this.getChordIntensity(chord);
            
            return `
                <div class="chord-bar ${state} ${this.isPlaying && index === this.currentIndex ? 'playing' : ''}"
                     data-index="${index}" 
                     style="height: ${height}%; background-color: ${this.getStateColor(state)};"
                     title="${chord}"
                     onclick="window.sequenceVisualizer.seekToChord(${index})">
                    <span class="chord-label">${chord}</span>
                </div>
            `;
        }).join('');

        container.innerHTML = `<div class="bars-visualization">${barsHTML}</div>`;
    }

    /**
     * Render circles visualization
     * @private
     */
    renderCirclesVisualization(container) {
        const circlesHTML = this.currentSequence.map((chord, index) => {
            const state = this.getChordState(index);
            const size = this.getChordIntensity(chord) * 0.8 + 20;
            
            return `
                <div class="chord-circle ${state} ${this.isPlaying && index === this.currentIndex ? 'playing' : ''}"
                     data-index="${index}"
                     style="width: ${size}px; height: ${size}px; background-color: ${this.getStateColor(state)};"
                     title="${chord}"
                     onclick="window.sequenceVisualizer.seekToChord(${index})">
                    <span class="chord-label">${chord}</span>
                </div>
            `;
        }).join('');

        container.innerHTML = `<div class="circles-visualization">${circlesHTML}</div>`;
    }

    /**
     * Render waveform visualization
     * @private
     */
    renderWaveformVisualization(container) {
        const canvas = document.createElement('canvas');
        canvas.width = container.clientWidth || 400;
        canvas.height = 200;
        canvas.className = 'waveform-canvas';
        
        const ctx = canvas.getContext('2d');
        const chordWidth = canvas.width / this.currentSequence.length;
        
        this.currentSequence.forEach((chord, index) => {
            const x = index * chordWidth;
            const state = this.getChordState(index);
            const amplitude = this.getChordIntensity(chord) * 0.8;
            
            // Draw waveform segment
            ctx.strokeStyle = this.getStateColor(state);
            ctx.lineWidth = this.isPlaying && index === this.currentIndex ? 3 : 2;
            
            ctx.beginPath();
            for (let i = 0; i < chordWidth; i += 2) {
                const y = canvas.height / 2 + (Math.sin((i + x) * 0.1) * amplitude);
                if (i === 0) ctx.moveTo(x + i, y);
                else ctx.lineTo(x + i, y);
            }
            ctx.stroke();
        });

        // Add click handling
        canvas.addEventListener('click', (e) => {
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const chordIndex = Math.floor((x / canvas.width) * this.currentSequence.length);
            this.seekToChord(chordIndex);
        });

        container.innerHTML = '';
        container.appendChild(canvas);
    }

    /**
     * Get chord state based on current playback position
     * @private
     */
    getChordState(index) {
        if (index < this.currentIndex) return 'completed';
        if (index === this.currentIndex) return 'playing';
        return 'upcoming';
    }

    /**
     * Get color for chord state
     * @private
     */
    getStateColor(state) {
        return this.colors[state] || this.colors.default;
    }

    /**
     * Get chord intensity for visual scaling
     * @private
     */
    getChordIntensity(chord) {
        // Simple heuristic based on chord complexity
        const complexity = chord.length + (chord.includes('7') ? 10 : 0) + 
                          (chord.includes('maj') ? 5 : 0) + (chord.includes('dim') ? 8 : 0);
        return Math.min(100, Math.max(20, complexity * 3));
    }

    /**
     * Seek to specific chord in sequence
     */
    seekToChord(index) {
        if (index >= 0 && index < this.currentSequence.length) {
            this.eventBus.emit('audio:seekTo', { index });
            logger.debug('SequenceVisualizer', `Seeking to chord ${index}: ${this.currentSequence[index]}`);
        }
    }

    /**
     * Toggle fullscreen mode
     */
    toggleFullscreen() {
        const container = document.querySelector('.sequence-visualizer');
        if (!container) return;

        container.classList.toggle('fullscreen');
        this.eventBus.emit('visualizer:fullscreenToggled', { 
            fullscreen: container.classList.contains('fullscreen') 
        });
    }

    /**
     * Update sequence information display
     * @private
     */
    updateSequenceInfo() {
        const infoContainer = document.getElementById('sequenceInfo');
        if (!infoContainer) return;

        const chordCount = this.currentSequence.length;
        const currentPos = this.currentIndex >= 0 ? this.currentIndex + 1 : '-';
        const estimatedDuration = this.calculateDuration();

        infoContainer.innerHTML = `
            <span class="chord-count">${chordCount} chords</span>
            <span class="current-position">${currentPos} / ${chordCount}</span>
            <span class="estimated-duration">${this.formatDuration(estimatedDuration)}</span>
        `;
    }

    /**
     * Calculate estimated sequence duration
     * @private
     */
    calculateDuration() {
        // Assume 2 seconds per chord as default
        return this.currentSequence.length * 2;
    }

    /**
     * Format duration in MM:SS
     * @private
     */
    formatDuration(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    /**
     * Handle sequence update from state manager
     * @private
     */
    handleSequenceUpdate(sequence) {
        this.updateSequence(sequence);
    }

    /**
     * Handle playback progress events
     * @private
     */
    handlePlaybackProgress(data) {
        if (data.index !== undefined) {
            this.updateCurrentIndex(data.index);
        }
        this.updateSequenceInfo();
    }

    /**
     * Get current visualization state
     */
    getState() {
        return {
            sequence: [...this.currentSequence],
            currentIndex: this.currentIndex,
            isPlaying: this.isPlaying,
            visualization: this.visualization
        };
    }

    /**
     * Cleanup event listeners and resources
     */
    cleanup() {
        // Unsubscribe from state manager
        this.stateManager.unsubscribe('chordSequence', this.handleSequenceUpdate);
        this.stateManager.unsubscribe('currentChordIndex', this.updateCurrentIndex);
        
        // Remove event listeners
        this.eventBus.off('playback:started');
        this.eventBus.off('playback:paused');
        this.eventBus.off('playback:stopped');
        this.eventBus.off('playback:progress', this.handlePlaybackProgress);
        
        logger.info('SequenceVisualizer', 'Cleaned up');
    }
}

// Legacy compatibility - expose globally
window.SequenceVisualizer = SequenceVisualizer;