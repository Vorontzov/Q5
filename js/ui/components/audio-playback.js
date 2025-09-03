/**
 * Audio Playback UI Component
 * Handles audio playback controls and sequence management
 */

import { audioLogger } from '../../utils/logger.js';
import { ErrorHandler } from '../../utils/error-handler.js';
import { DOMUtils } from '../helpers/dom-utils.js';

const logger = audioLogger;

export class AudioPlayback {
    constructor(eventBus, stateManager) {
        this.eventBus = eventBus;
        this.stateManager = stateManager;
        this.audioEngine = null;
        this.currentSequence = [];
        this.isPlaying = false;
        this.isPaused = false;
        this.currentIndex = 0;
        
        // Bind methods
        this.handleSequenceUpdate = this.handleSequenceUpdate.bind(this);
        this.handlePlaybackStateChange = this.handlePlaybackStateChange.bind(this);
        
        logger.info('AudioPlayback', 'Component initialized');
    }

    /**
     * Initialize the audio playback component
     */
    async initialize(audioEngine) {
        try {
            this.audioEngine = audioEngine;
            this.setupEventListeners();
            this.createPlaybackControls();
            
            // Subscribe to state changes
            this.stateManager.subscribe('chordSequence', this.handleSequenceUpdate);
            this.stateManager.subscribe('isPlaying', this.handlePlaybackStateChange);
            
            logger.info('AudioPlayback', 'Initialized successfully');
            return true;
            
        } catch (error) {
            ErrorHandler.handle(error, 'AudioPlayback.initialize');
            return false;
        }
    }

    /**
     * Setup event listeners for audio events
     * @private
     */
    setupEventListeners() {
        // Listen for sequence updates from other components
        this.eventBus.on('sequence:updated', (data) => {
            this.updateSequence(data.sequence);
        });

        // Listen for playback commands
        this.eventBus.on('audio:play', () => this.play());
        this.eventBus.on('audio:pause', () => this.pause());
        this.eventBus.on('audio:stop', () => this.stop());
        this.eventBus.on('audio:seekTo', (data) => this.seekTo(data.index));

        // Listen for audio engine events
        this.eventBus.on('audioEngine:ready', () => {
            this.updatePlaybackControls();
        });
    }

    /**
     * Create playback control elements
     * @private
     */
    createPlaybackControls() {
        const container = document.querySelector('#audioPlaybackControls');
        if (!container) {
            logger.warn('AudioPlayback', 'Playback controls container not found');
            return;
        }

        const controlsHTML = `
            <div class="playback-controls">
                <button class="btn-playback btn-play" id="playBtn" title="Play">
                    <span class="icon">▶</span>
                </button>
                <button class="btn-playback btn-pause" id="pauseBtn" title="Pause">
                    <span class="icon">⏸</span>
                </button>
                <button class="btn-playback btn-stop" id="stopBtn" title="Stop">
                    <span class="icon">⏹</span>
                </button>
                <button class="btn-playback btn-previous" id="prevBtn" title="Previous Chord">
                    <span class="icon">⏮</span>
                </button>
                <button class="btn-playback btn-next" id="nextBtn" title="Next Chord">
                    <span class="icon">⏭</span>
                </button>
            </div>
            <div class="playback-info">
                <span class="current-position" id="currentPosition">0 / 0</span>
                <span class="current-chord" id="currentChord">-</span>
            </div>
        `;

        container.innerHTML = controlsHTML;
        this.attachControlEventListeners();
    }

    /**
     * Attach event listeners to control buttons
     * @private
     */
    attachControlEventListeners() {
        const playBtn = document.getElementById('playBtn');
        const pauseBtn = document.getElementById('pauseBtn');
        const stopBtn = document.getElementById('stopBtn');
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');

        if (playBtn) playBtn.addEventListener('click', () => this.play());
        if (pauseBtn) pauseBtn.addEventListener('click', () => this.pause());
        if (stopBtn) stopBtn.addEventListener('click', () => this.stop());
        if (prevBtn) prevBtn.addEventListener('click', () => this.previous());
        if (nextBtn) nextBtn.addEventListener('click', () => this.next());
    }

    /**
     * Start playback
     */
    async play() {
        try {
            if (!this.audioEngine) {
                throw new Error('Audio engine not available');
            }

            if (!this.currentSequence.length) {
                logger.warn('AudioPlayback', 'No sequence to play');
                return false;
            }

            // Resume if paused, otherwise start from current position
            if (this.isPaused) {
                await this.audioEngine.resume();
            } else {
                await this.audioEngine.playSequence(this.currentSequence, this.currentIndex);
            }

            this.isPlaying = true;
            this.isPaused = false;
            this.stateManager.setState({ isPlaying: true, isPaused: false });
            
            this.updatePlaybackControls();
            this.eventBus.emit('playback:started', { 
                sequence: this.currentSequence, 
                index: this.currentIndex 
            });

            logger.info('AudioPlayback', 'Playback started');
            return true;

        } catch (error) {
            ErrorHandler.handle(error, 'AudioPlayback.play');
            return false;
        }
    }

    /**
     * Pause playback
     */
    pause() {
        try {
            if (!this.audioEngine || !this.isPlaying) {
                return false;
            }

            this.audioEngine.pause();
            this.isPlaying = false;
            this.isPaused = true;
            this.stateManager.setState({ isPlaying: false, isPaused: true });
            
            this.updatePlaybackControls();
            this.eventBus.emit('playback:paused', { index: this.currentIndex });

            logger.info('AudioPlayback', 'Playback paused');
            return true;

        } catch (error) {
            ErrorHandler.handle(error, 'AudioPlayback.pause');
            return false;
        }
    }

    /**
     * Stop playback
     */
    stop() {
        try {
            if (this.audioEngine) {
                this.audioEngine.stop();
            }

            this.isPlaying = false;
            this.isPaused = false;
            this.currentIndex = 0;
            this.stateManager.setState({ 
                isPlaying: false, 
                isPaused: false, 
                currentChordIndex: 0 
            });
            
            this.updatePlaybackControls();
            this.updatePositionDisplay();
            this.eventBus.emit('playback:stopped');

            logger.info('AudioPlayback', 'Playback stopped');
            return true;

        } catch (error) {
            ErrorHandler.handle(error, 'AudioPlayback.stop');
            return false;
        }
    }

    /**
     * Go to previous chord
     */
    previous() {
        if (this.currentIndex > 0) {
            this.seekTo(this.currentIndex - 1);
        }
    }

    /**
     * Go to next chord
     */
    next() {
        if (this.currentIndex < this.currentSequence.length - 1) {
            this.seekTo(this.currentIndex + 1);
        }
    }

    /**
     * Seek to specific position in sequence
     */
    seekTo(index) {
        try {
            if (index < 0 || index >= this.currentSequence.length) {
                return false;
            }

            const wasPlaying = this.isPlaying;
            
            // Stop current playback
            if (this.isPlaying) {
                this.stop();
            }

            // Update position
            this.currentIndex = index;
            this.stateManager.setState({ currentChordIndex: index });
            
            // Resume playback if it was playing
            if (wasPlaying) {
                this.play();
            }

            this.updatePositionDisplay();
            this.eventBus.emit('playback:seeked', { index });

            logger.debug('AudioPlayback', `Seeked to position ${index}`);
            return true;

        } catch (error) {
            ErrorHandler.handle(error, 'AudioPlayback.seekTo', { index });
            return false;
        }
    }

    /**
     * Update the current sequence
     */
    updateSequence(sequence) {
        if (!Array.isArray(sequence)) {
            logger.warn('AudioPlayback', 'Invalid sequence provided');
            return false;
        }

        this.currentSequence = [...sequence];
        this.currentIndex = 0;
        this.stop(); // Stop any current playback
        
        this.updatePositionDisplay();
        this.eventBus.emit('sequence:loaded', { sequence: this.currentSequence });
        
        logger.debug('AudioPlayback', `Sequence updated: ${sequence.length} chords`);
        return true;
    }

    /**
     * Handle sequence updates from state manager
     * @private
     */
    handleSequenceUpdate(sequence) {
        this.updateSequence(sequence);
    }

    /**
     * Handle playback state changes from state manager
     * @private
     */
    handlePlaybackStateChange(isPlaying) {
        this.isPlaying = isPlaying;
        this.updatePlaybackControls();
    }

    /**
     * Update playback control button states
     * @private
     */
    updatePlaybackControls() {
        const playBtn = document.getElementById('playBtn');
        const pauseBtn = document.getElementById('pauseBtn');
        const stopBtn = document.getElementById('stopBtn');
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');

        if (!playBtn || !pauseBtn || !stopBtn) return;

        // Update button states
        if (this.isPlaying) {
            playBtn.style.display = 'none';
            pauseBtn.style.display = 'inline-flex';
        } else {
            playBtn.style.display = 'inline-flex';
            pauseBtn.style.display = 'none';
        }

        // Enable/disable navigation buttons
        const hasSequence = this.currentSequence.length > 0;
        const canGoBack = this.currentIndex > 0;
        const canGoForward = this.currentIndex < this.currentSequence.length - 1;

        if (prevBtn) prevBtn.disabled = !hasSequence || !canGoBack;
        if (nextBtn) nextBtn.disabled = !hasSequence || !canGoForward;
        if (stopBtn) stopBtn.disabled = !hasSequence;
    }

    /**
     * Update position display
     * @private
     */
    updatePositionDisplay() {
        const positionEl = document.getElementById('currentPosition');
        const chordEl = document.getElementById('currentChord');

        if (positionEl) {
            positionEl.textContent = `${this.currentIndex + 1} / ${this.currentSequence.length}`;
        }

        if (chordEl) {
            const currentChord = this.currentSequence[this.currentIndex] || '-';
            chordEl.textContent = currentChord;
        }
    }

    /**
     * Set playback progress callback
     */
    onProgress(callback) {
        if (typeof callback === 'function') {
            this.eventBus.on('playback:progress', callback);
        }
    }

    /**
     * Get current playback state
     */
    getState() {
        return {
            isPlaying: this.isPlaying,
            isPaused: this.isPaused,
            currentIndex: this.currentIndex,
            sequence: [...this.currentSequence],
            hasAudioEngine: !!this.audioEngine
        };
    }

    /**
     * Cleanup event listeners and resources
     */
    cleanup() {
        this.stop();
        
        // Unsubscribe from state manager
        this.stateManager.unsubscribe('chordSequence', this.handleSequenceUpdate);
        this.stateManager.unsubscribe('isPlaying', this.handlePlaybackStateChange);
        
        // Remove event listeners
        this.eventBus.off('sequence:updated');
        this.eventBus.off('audio:play');
        this.eventBus.off('audio:pause');
        this.eventBus.off('audio:stop');
        this.eventBus.off('audio:seekTo');
        
        logger.info('AudioPlayback', 'Cleaned up');
    }
}

// Legacy compatibility - expose globally
window.AudioPlayback = AudioPlayback;