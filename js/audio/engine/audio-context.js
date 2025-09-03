// Audio Context Manager - Web Audio API context and basic setup
// Extracted from original audio-engine.js

export class AudioContextManager {
    constructor() {
        this.audioContext = null;
        this.initialized = false;
        this.suspended = false;
        this.sampleRate = 44100;
        this.bufferSize = 4096;
    }

    // Initialize audio context
    async initialize() {
        if (this.initialized) {
            return this.audioContext;
        }

        try {
            // Create audio context
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            this.audioContext = new AudioContextClass({
                sampleRate: this.sampleRate,
                latencyHint: 'interactive'
            });

            // Handle browser autoplay policy
            if (this.audioContext.state === 'suspended') {
                this.suspended = true;
                console.log('AudioContext suspended due to autoplay policy');
            }

            this.initialized = true;
            console.log('AudioContext initialized:', {
                sampleRate: this.audioContext.sampleRate,
                state: this.audioContext.state,
                baseLatency: this.audioContext.baseLatency,
                outputLatency: this.audioContext.outputLatency
            });

            return this.audioContext;

        } catch (error) {
            console.error('Failed to initialize AudioContext:', error);
            throw error;
        }
    }

    // Resume audio context (handle autoplay policy)
    async resume() {
        if (!this.audioContext) {
            await this.initialize();
        }

        if (this.audioContext.state === 'suspended') {
            try {
                await this.audioContext.resume();
                this.suspended = false;
                console.log('AudioContext resumed');
                return true;
            } catch (error) {
                console.error('Failed to resume AudioContext:', error);
                return false;
            }
        }

        return true;
    }

    // Suspend audio context
    async suspend() {
        if (this.audioContext && this.audioContext.state === 'running') {
            try {
                await this.audioContext.suspend();
                this.suspended = true;
                console.log('AudioContext suspended');
                return true;
            } catch (error) {
                console.error('Failed to suspend AudioContext:', error);
                return false;
            }
        }
        return true;
    }

    // Close audio context
    async close() {
        if (this.audioContext) {
            try {
                await this.audioContext.close();
                this.audioContext = null;
                this.initialized = false;
                this.suspended = false;
                console.log('AudioContext closed');
            } catch (error) {
                console.error('Failed to close AudioContext:', error);
            }
        }
    }

    // Get current time
    getCurrentTime() {
        return this.audioContext ? this.audioContext.currentTime : 0;
    }

    // Get audio context state
    getState() {
        return this.audioContext ? this.audioContext.state : 'closed';
    }

    // Check if audio context is ready
    isReady() {
        return this.initialized && this.audioContext && !this.suspended;
    }

    // Create gain node
    createGainNode(gain = 1.0) {
        if (!this.audioContext) return null;
        
        const gainNode = this.audioContext.createGain();
        gainNode.gain.value = gain;
        return gainNode;
    }

    // Create analyser node
    createAnalyserNode(fftSize = 2048) {
        if (!this.audioContext) return null;
        
        const analyser = this.audioContext.createAnalyser();
        analyser.fftSize = fftSize;
        analyser.smoothingTimeConstant = 0.8;
        return analyser;
    }

    // Create biquad filter
    createBiquadFilter(type = 'lowpass', frequency = 1000, Q = 1) {
        if (!this.audioContext) return null;
        
        const filter = this.audioContext.createBiquadFilter();
        filter.type = type;
        filter.frequency.value = frequency;
        filter.Q.value = Q;
        return filter;
    }

    // Create delay node
    createDelayNode(maxDelayTime = 1.0) {
        if (!this.audioContext) return null;
        
        return this.audioContext.createDelay(maxDelayTime);
    }

    // Create compressor node
    createDynamicsCompressor() {
        if (!this.audioContext) return null;
        
        return this.audioContext.createDynamicsCompressor();
    }

    // Create convolver node (for reverb)
    createConvolver() {
        if (!this.audioContext) return null;
        
        return this.audioContext.createConvolver();
    }

    // Create oscillator node
    createOscillator(type = 'sine', frequency = 440) {
        if (!this.audioContext) return null;
        
        const oscillator = this.audioContext.createOscillator();
        oscillator.type = type;
        oscillator.frequency.value = frequency;
        return oscillator;
    }

    // Create buffer source node
    createBufferSource() {
        if (!this.audioContext) return null;
        
        return this.audioContext.createBufferSource();
    }

    // Create empty audio buffer
    createBuffer(numberOfChannels, length, sampleRate) {
        if (!this.audioContext) return null;
        
        return this.audioContext.createBuffer(
            numberOfChannels, 
            length, 
            sampleRate || this.audioContext.sampleRate
        );
    }

    // Decode audio data
    async decodeAudioData(audioData) {
        if (!this.audioContext) return null;
        
        try {
            return await this.audioContext.decodeAudioData(audioData);
        } catch (error) {
            console.error('Failed to decode audio data:', error);
            return null;
        }
    }

    // Get master output destination
    getDestination() {
        return this.audioContext ? this.audioContext.destination : null;
    }

    // Add user gesture handler to resume context
    addUserGestureHandler() {
        const resumeAudio = async () => {
            if (this.suspended) {
                await this.resume();
                // Remove listeners after first interaction
                document.removeEventListener('click', resumeAudio);
                document.removeEventListener('keydown', resumeAudio);
                document.removeEventListener('touchstart', resumeAudio);
            }
        };

        document.addEventListener('click', resumeAudio);
        document.addEventListener('keydown', resumeAudio);
        document.addEventListener('touchstart', resumeAudio);
    }

    // Get audio context info for diagnostics
    getInfo() {
        if (!this.audioContext) {
            return { status: 'Not initialized' };
        }

        return {
            state: this.audioContext.state,
            sampleRate: this.audioContext.sampleRate,
            baseLatency: this.audioContext.baseLatency,
            outputLatency: this.audioContext.outputLatency,
            currentTime: this.audioContext.currentTime,
            initialized: this.initialized,
            suspended: this.suspended
        };
    }
}

// Create global instance
export const audioContextManager = new AudioContextManager();

// Auto-add user gesture handler
if (typeof window !== 'undefined') {
    audioContextManager.addUserGestureHandler();
}