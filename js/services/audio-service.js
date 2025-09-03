// Audio Service - Business logic for audio playback and management
// Coordinates audio engine, effects, and playback state

import { eventBus } from '../core/event-bus.js';
import { stateManager } from '../core/state-manager.js';
import { audioContextManager } from '../audio/engine/audio-context.js';
import { effectsChain } from '../audio/effects/effects-chain.js';
import { instrumentCatalog } from '../audio/presets/instrument-catalog.js';
import { chordSequenceService } from './chord-sequence-service.js';

export class AudioService {
    constructor() {
        this.initialized = false;
        this.player = null;
        this.currentlyPlayingNotes = [];
        this.playbackState = 'stopped'; // stopped, playing, paused
        this.currentSequenceIndex = 0;
        this.playbackStartTime = 0;
        this.pausedTime = 0;
        
        this.setupEventListeners();
    }

    // Set up event listeners
    setupEventListeners() {
        eventBus.on('sequencePlayRequested', this.playSequence.bind(this));
        eventBus.on('playbackStopRequested', this.stopPlayback.bind(this));
        eventBus.on('playbackPauseRequested', this.pausePlayback.bind(this));
        eventBus.on('playbackResumeRequested', this.resumePlayback.bind(this));
        eventBus.on('instrumentChangeRequested', this.changeInstrument.bind(this));
        eventBus.on('tempoChangeRequested', this.changeTempo.bind(this));
        eventBus.on('volumeChangeRequested', this.changeVolume.bind(this));
    }

    // Initialize audio service
    async initialize() {
        if (this.initialized) return true;

        try {
            // Initialize audio context
            await audioContextManager.initialize();
            
            // Initialize effects chain
            await effectsChain.initialize();
            
            // Load WebAudioFont if available
            await this.initializeWebAudioFont();
            
            this.initialized = true;
            
            eventBus.emit('audioServiceInitialized', {
                initialized: true,
                hasWebAudioFont: !!this.player
            });
            
            console.log('AudioService initialized successfully');
            return true;
            
        } catch (error) {
            console.error('Failed to initialize AudioService:', error);
            eventBus.emit('audioServiceError', { error: error.message });
            return false;
        }
    }

    // Initialize WebAudioFont
    async initializeWebAudioFont() {
        return new Promise((resolve) => {
            if (typeof WebAudioFontPlayer !== 'undefined') {
                this.player = new WebAudioFontPlayer();
                this.player.loader.decodeAfterLoading(audioContextManager.audioContext, '_tone_0000_JCLive_sf2_file');
                
                console.log('WebAudioFont player initialized');
                resolve(true);
            } else {
                // Try to load WebAudioFont
                const script = document.createElement('script');
                script.src = 'https://surikov.github.io/webaudiofont/npm/dist/WebAudioFontPlayer.js';
                
                script.onload = () => {
                    this.player = new WebAudioFontPlayer();
                    this.player.loader.decodeAfterLoading(audioContextManager.audioContext, '_tone_0000_JCLive_sf2_file');
                    console.log('WebAudioFont loaded and initialized');
                    resolve(true);
                };
                
                script.onerror = () => {
                    console.warn('Failed to load WebAudioFont, using fallback synthesis');
                    resolve(false);
                };
                
                document.head.appendChild(script);
            }
        });
    }

    // Play chord sequence
    async playSequence(options = {}) {
        if (!await this.ensureInitialized()) return false;

        const sequence = chordSequenceService.getCurrentSequence();
        if (sequence.length === 0) {
            eventBus.emit('playbackError', { error: 'No chords in sequence' });
            return false;
        }

        const playbackOptions = {
            tempo: stateManager.getState('currentTempo') || 120,
            loop: options.loop || false,
            startFromIndex: options.startFromIndex || 0,
            onChordChange: options.onChordChange || null,
            onComplete: options.onComplete || null,
            ...options
        };

        try {
            this.playbackState = 'playing';
            this.currentSequenceIndex = playbackOptions.startFromIndex;
            this.playbackStartTime = audioContextManager.getCurrentTime();
            
            stateManager.setState({
                isPlaying: true,
                isPaused: false,
                currentChordIndex: this.currentSequenceIndex
            });

            eventBus.emit('playbackStarted', {
                sequence: sequence,
                options: playbackOptions
            });

            await this.playSequenceInternal(sequence, playbackOptions);
            
            return true;
            
        } catch (error) {
            console.error('Failed to play sequence:', error);
            this.stopPlayback();
            eventBus.emit('playbackError', { error: error.message });
            return false;
        }
    }

    // Internal sequence playback logic
    async playSequenceInternal(sequence, options) {
        const chordDuration = (60 / options.tempo) * 2; // 2 beats per chord
        
        for (let i = options.startFromIndex; i < sequence.length; i++) {
            if (this.playbackState !== 'playing') break;
            
            this.currentSequenceIndex = i;
            stateManager.setState('currentChordIndex', i);
            
            const chord = sequence[i];
            const chordNotes = this.getChordNotes(chord);
            
            // Emit chord change event
            eventBus.emit('chordPlaying', {
                chord: chord,
                index: i,
                notes: chordNotes,
                totalChords: sequence.length
            });
            
            if (options.onChordChange) {
                options.onChordChange(i, chord);
            }
            
            // Play chord
            await this.playChord(chordNotes, chordDuration);
            
            // Wait for chord duration
            await this.wait(chordDuration * 1000);
        }
        
        // Handle completion
        if (this.playbackState === 'playing') {
            if (options.loop && sequence.length > 0) {
                // Restart from beginning
                await this.playSequenceInternal(sequence, {
                    ...options,
                    startFromIndex: 0
                });
            } else {
                this.stopPlayback();
                if (options.onComplete) {
                    options.onComplete();
                }
                eventBus.emit('playbackCompleted', { sequence });
            }
        }
    }

    // Play a single chord
    async playChord(notes, duration = 2) {
        if (!this.player) {
            // Fallback synthesis
            return this.playChordWithFallback(notes, duration);
        }

        const currentTime = audioContextManager.getCurrentTime();
        const instrument = this.getCurrentInstrument();
        
        // Stop any currently playing notes
        this.stopCurrentNotes();
        
        // Play new notes
        for (const note of notes) {
            const pitch = this.noteToPitch(note);
            const noteInfo = this.player.queueWaveTable(
                audioContextManager.audioContext,
                effectsChain.getInputNode() || audioContextManager.getDestination(),
                window[`_tone_${instrument}`] || window._tone_0000_JCLive_sf2_file,
                currentTime,
                pitch,
                duration,
                stateManager.getState('masterVolume') / 100 || 0.7
            );
            
            this.currentlyPlayingNotes.push(noteInfo);
        }
    }

    // Fallback chord synthesis without WebAudioFont
    async playChordWithFallback(notes, duration = 2) {
        const currentTime = audioContextManager.getCurrentTime();
        const oscillators = [];
        
        for (const note of notes) {
            const frequency = this.noteToFrequency(note);
            const oscillator = audioContextManager.createOscillator('sine', frequency);
            const gainNode = audioContextManager.createGainNode(0.1);
            
            oscillator.connect(gainNode);
            gainNode.connect(effectsChain.getInputNode() || audioContextManager.getDestination());
            
            // Envelope
            gainNode.gain.setValueAtTime(0, currentTime);
            gainNode.gain.linearRampToValueAtTime(0.1, currentTime + 0.1);
            gainNode.gain.linearRampToValueAtTime(0.05, currentTime + duration - 0.5);
            gainNode.gain.linearRampToValueAtTime(0, currentTime + duration);
            
            oscillator.start(currentTime);
            oscillator.stop(currentTime + duration);
            
            oscillators.push({ oscillator, gainNode });
        }
        
        this.currentlyPlayingNotes = oscillators;
    }

    // Stop currently playing notes
    stopCurrentNotes() {
        for (const note of this.currentlyPlayingNotes) {
            try {
                if (note.oscillator) {
                    note.oscillator.stop();
                } else if (note.cancel) {
                    note.cancel();
                }
            } catch (error) {
                // Note might already be stopped
            }
        }
        this.currentlyPlayingNotes = [];
    }

    // Stop playback
    stopPlayback() {
        this.playbackState = 'stopped';
        this.currentSequenceIndex = 0;
        this.stopCurrentNotes();
        
        stateManager.setState({
            isPlaying: false,
            isPaused: false,
            currentChordIndex: -1
        });
        
        eventBus.emit('playbackStopped');
    }

    // Pause playback
    pausePlayback() {
        if (this.playbackState === 'playing') {
            this.playbackState = 'paused';
            this.pausedTime = audioContextManager.getCurrentTime();
            this.stopCurrentNotes();
            
            stateManager.setState('isPaused', true);
            eventBus.emit('playbackPaused');
        }
    }

    // Resume playback
    resumePlayback() {
        if (this.playbackState === 'paused') {
            this.playbackState = 'playing';
            
            stateManager.setState('isPaused', false);
            eventBus.emit('playbackResumed');
            
            // Continue playback from where it was paused
            // This would need more sophisticated implementation
        }
    }

    // Change instrument
    async changeInstrument(instrumentId) {
        if (!instrumentCatalog.isValidInstrument(instrumentId)) {
            eventBus.emit('instrumentChangeError', { 
                error: 'Invalid instrument ID',
                instrumentId 
            });
            return false;
        }

        try {
            // Load new instrument if using WebAudioFont
            if (this.player && window[`_tone_${instrumentId}`] === undefined) {
                this.player.loader.decodeAfterLoading(
                    audioContextManager.audioContext,
                    `_tone_${instrumentId}`
                );
            }
            
            stateManager.setState('currentInstrument', instrumentId);
            
            eventBus.emit('instrumentChanged', {
                instrumentId,
                instrumentName: instrumentCatalog.getInstrumentName(instrumentId)
            });
            
            return true;
            
        } catch (error) {
            console.error('Failed to change instrument:', error);
            eventBus.emit('instrumentChangeError', { error: error.message });
            return false;
        }
    }

    // Change tempo
    changeTempo(newTempo) {
        if (newTempo < 40 || newTempo > 200) {
            eventBus.emit('tempoChangeError', { 
                error: 'Tempo must be between 40 and 200 BPM' 
            });
            return false;
        }

        stateManager.setState('currentTempo', newTempo);
        eventBus.emit('tempoChanged', { tempo: newTempo });
        return true;
    }

    // Change volume
    changeVolume(newVolume) {
        if (newVolume < 0 || newVolume > 100) {
            eventBus.emit('volumeChangeError', { 
                error: 'Volume must be between 0 and 100' 
            });
            return false;
        }

        stateManager.setState('masterVolume', newVolume);
        eventBus.emit('volumeChanged', { volume: newVolume });
        return true;
    }

    // Utility methods
    async ensureInitialized() {
        if (!this.initialized) {
            return await this.initialize();
        }
        return true;
    }

    getCurrentInstrument() {
        return stateManager.getState('currentInstrument') || '0000_JCLive_sf2_file';
    }

    getChordNotes(chordSymbol) {
        // This would use ChordBuilder to get notes
        // Simplified for now
        return [chordSymbol]; // Placeholder
    }

    noteToPitch(note) {
        // Convert note name to MIDI pitch
        const noteMap = { 'C': 60, 'D': 62, 'E': 64, 'F': 65, 'G': 67, 'A': 69, 'B': 71 };
        return noteMap[note[0]] || 60;
    }

    noteToFrequency(note) {
        // Convert note name to frequency
        const pitch = this.noteToPitch(note);
        return 440 * Math.pow(2, (pitch - 69) / 12);
    }

    wait(milliseconds) {
        return new Promise(resolve => setTimeout(resolve, milliseconds));
    }

    // Get current playback state
    getPlaybackState() {
        return {
            state: this.playbackState,
            currentIndex: this.currentSequenceIndex,
            isPlaying: this.playbackState === 'playing',
            isPaused: this.playbackState === 'paused',
            currentInstrument: this.getCurrentInstrument(),
            tempo: stateManager.getState('currentTempo') || 120,
            volume: stateManager.getState('masterVolume') || 70
        };
    }

    // Cleanup
    cleanup() {
        this.stopPlayback();
        effectsChain.cleanup();
        this.initialized = false;
    }
}

// Create global instance
export const audioService = new AudioService();