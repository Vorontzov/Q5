// Audio Engine using WebAudioFont with Full Effects Suite
// Save as: js/modules/audio-engine.js

class AudioEngine {
    constructor() {
        this.initialized = false;
        this.isPlaying = false;
        this.isPaused = false;
        this.currentSequenceIndex = 0;
        this.chordDurations = new Map();
        this.defaultDuration = 2;
        this.tempo = 120;
        
        // Audio context and nodes
        this.audioContext = null;
        this.player = null;
        
        // Effects nodes
        this.inputGain = null;
        this.compressor = null;
        this.bassEQ = null;
        this.midEQ = null;
        this.trebleEQ = null;
        this.stereoWidener = null;
        this.panner = null;
        this.reverb = null;
        this.reverbGain = null;
        this.delay = null;
        this.delayGain = null;
        this.delayFeedback = null;
        this.chorus = null;
        this.chorusGain = null;
        this.masterGain = null;
        
        // Effects parameters
        this.effects = {
            // Basic controls
            masterVolume: 70,
            reverbMix: 30,
            bass: 0,
            mid: 0,
            treble: 0,
            stereoWidth: 100,
            
            // Advanced controls
            reverbRoomSize: 50,
            reverbDecay: 2,
            pan: 0,
            compressionThreshold: -24,
            compressionRatio: 6,
            compressionAttack: 0.003,
            compressionRelease: 0.25,
            delayTime: 0.25,
            delayFeedback: 30,
            delayMix: 0,
            chorusRate: 1.5,
            chorusDepth: 20,
            chorusMix: 0
        };
        
        // WebAudioFont
        this.selectedPreset = null;
        this.instrumentPresets = {};
        this.instrumentReady = false;
        this.loadingInstrument = false;
        
        // Playback state
        this.scheduledNotes = [];
        this.startTime = 0;
        this.pauseTime = 0;
        this.playbackTimeouts = [];
        
        // Pause/Resume state
        this.pausedAtIndex = 0;
        this.pausedAtTime = 0;
        this.sequenceOptions = null;
        this.currentSequence = null;
        
        // Voice leading
        this.lastVoicing = null;
        this.voicingStyle = 'smooth';
        
        // Current instrument
        this.currentInstrument = '0000_JCLive_sf2_file';
        
        // Verified working instruments (same as before)
        this.instrumentCatalog = {
            'Keyboards': {
                '0000_JCLive_sf2_file': 'Acoustic Grand Piano',
                '0001_FluidR3_GM_sf2_file': 'Bright Acoustic Piano',
                '0040_JCLive_sf2_file': 'Electric Piano 1 (Rhodes)',
                '0041_JCLive_sf2_file': 'Electric Piano 2 (DX)',
                '0060_JCLive_sf2_file': 'Harpsichord',
                '0070_JCLive_sf2_file': 'Clavinet',

                '0170_JCLive_sf2_file': 'Percussive Organ',
                '0180_JCLive_sf2_file': 'Rock Organ',
                '0190_JCLive_sf2_file': 'Church Organ',
                '0200_JCLive_sf2_file': 'Reed Organ',
                '0210_JCLive_sf2_file': 'Accordion',
                '0230_JCLive_sf2_file': 'Tango Accordion'
            },
            'Guitars': {
                '0240_JCLive_sf2_file': 'Nylon Guitar (Classical)',
                '0250_JCLive_sf2_file': 'Steel Guitar (Acoustic)',
                '0260_JCLive_sf2_file': 'Jazz Guitar (Electric)',
                '0270_JCLive_sf2_file': 'Clean Electric Guitar',
                '0280_JCLive_sf2_file': 'Muted Electric Guitar',
                '0290_JCLive_sf2_file': 'Overdriven Guitar',
                '0300_JCLive_sf2_file': 'Distortion Guitar',
                '0310_JCLive_sf2_file': 'Guitar Harmonics'
            },
            'Bass': {
                '0320_JCLive_sf2_file': 'Acoustic Bass',
                '0330_JCLive_sf2_file': 'Electric Bass (Finger)',
                '0340_JCLive_sf2_file': 'Electric Bass (Pick)',
                '0350_JCLive_sf2_file': 'Fretless Bass',
                '0360_JCLive_sf2_file': 'Slap Bass 1',
                '0370_JCLive_sf2_file': 'Slap Bass 2',
                '0380_JCLive_sf2_file': 'Synth Bass 1',
                '0390_JCLive_sf2_file': 'Synth Bass 2'
            },
            'Strings': {
                '0400_JCLive_sf2_file': 'Violin',
                '0410_JCLive_sf2_file': 'Viola',
                '0420_JCLive_sf2_file': 'Cello',
                '0430_JCLive_sf2_file': 'Contrabass',
                '0440_JCLive_sf2_file': 'Tremolo Strings',
                '0450_JCLive_sf2_file': 'Pizzicato Strings',
                '0460_JCLive_sf2_file': 'Orchestral Harp',
                '0470_JCLive_sf2_file': 'Timpani',
                '0480_JCLive_sf2_file': 'String Ensemble 1',
                '0490_JCLive_sf2_file': 'String Ensemble 2',
                '0500_JCLive_sf2_file': 'Synth Strings 1',
                '0510_JCLive_sf2_file': 'Synth Strings 2'
            },
            'Brass': {
                '0560_JCLive_sf2_file': 'Trumpet',
                '0570_JCLive_sf2_file': 'Trombone',
                '0580_JCLive_sf2_file': 'Tuba',
                '0590_JCLive_sf2_file': 'Muted Trumpet',
                '0600_JCLive_sf2_file': 'French Horn',
                '0610_JCLive_sf2_file': 'Brass Section',
                '0620_JCLive_sf2_file': 'Synth Brass 1',
                '0630_JCLive_sf2_file': 'Synth Brass 2'
            },
            'Reed': {
                '0640_JCLive_sf2_file': 'Soprano Sax',
                '0650_JCLive_sf2_file': 'Alto Sax',
                '0660_JCLive_sf2_file': 'Tenor Sax',
                '0670_JCLive_sf2_file': 'Baritone Sax',
                '0680_JCLive_sf2_file': 'Oboe',
                '0690_JCLive_sf2_file': 'English Horn',
                '0700_JCLive_sf2_file': 'Bassoon',
                '0710_JCLive_sf2_file': 'Clarinet'
            },
            'Woodwinds': {
                '0720_JCLive_sf2_file': 'Piccolo',
                '0730_JCLive_sf2_file': 'Flute',
                '0740_JCLive_sf2_file': 'Recorder',
                '0750_JCLive_sf2_file': 'Pan Flute',
                '0760_JCLive_sf2_file': 'Blown Bottle',
                '0770_JCLive_sf2_file': 'Shakuhachi',
                '0780_JCLive_sf2_file': 'Whistle',
                '0790_JCLive_sf2_file': 'Ocarina'
            },
            'Synth Lead': {
                '0800_JCLive_sf2_file': 'Square Lead',
                '0810_JCLive_sf2_file': 'Sawtooth Lead',
                '0820_JCLive_sf2_file': 'Calliope Lead',
                '0830_JCLive_sf2_file': 'Chiff Lead',
                '0840_JCLive_sf2_file': 'Charang Lead',
                '0850_JCLive_sf2_file': 'Voice Lead',
                '0860_JCLive_sf2_file': 'Fifths Lead',
                '0870_JCLive_sf2_file': 'Bass + Lead'
            },
            'Synth Pad': {
                '0880_JCLive_sf2_file': 'New Age Pad',
                '0890_JCLive_sf2_file': 'Warm Pad',
                '0900_JCLive_sf2_file': 'Polysynth Pad',
                '0910_JCLive_sf2_file': 'Choir Pad',
                '0920_JCLive_sf2_file': 'Bowed Pad',
                '0930_JCLive_sf2_file': 'Metallic Pad',
                '0940_JCLive_sf2_file': 'Halo Pad',
                '0950_JCLive_sf2_file': 'Sweep Pad'
            },
            'Percussion': {
                '0080_JCLive_sf2_file': 'Celesta',
                '0090_JCLive_sf2_file': 'Glockenspiel',
                '0100_JCLive_sf2_file': 'Music Box',
                '0110_JCLive_sf2_file': 'Vibraphone',
                '0120_JCLive_sf2_file': 'Marimba',
                '0130_JCLive_sf2_file': 'Xylophone',
                '0140_JCLive_sf2_file': 'Tubular Bells',
                '0150_JCLive_sf2_file': 'Dulcimer'
            },
            'World': {
                '1040_JCLive_sf2_file': 'Sitar',
                '1050_JCLive_sf2_file': 'Banjo',
                '1060_JCLive_sf2_file': 'Shamisen',
                '1070_JCLive_sf2_file': 'Koto',
                '1080_JCLive_sf2_file': 'Kalimba',
                '1090_JCLive_sf2_file': 'Bagpipe',
                '1100_JCLive_sf2_file': 'Fiddle',
                '1110_JCLive_sf2_file': 'Shanai'
            },
            'Choir & Voice': {
                '0520_JCLive_sf2_file': 'Choir Aahs',
                '0530_JCLive_sf2_file': 'Voice Oohs',
                '0540_JCLive_sf2_file': 'Synth Voice',
                '0550_JCLive_sf2_file': 'Orchestra Hit'
            }
        };
        
        this.defaultInstruments = [
            '0000_JCLive_sf2_file',
            '0250_JCLive_sf2_file',
            '0480_JCLive_sf2_file',
            '0610_JCLive_sf2_file'
        ];
    }
    
    async initAudio() {
        if (this.initialized) {
            if (!this.instrumentReady) {
                await this.loadInstrument(this.currentInstrument);
            }
            return;
        }
        
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            if (this.audioContext.state === 'suspended') {
                await this.audioContext.resume();
            }
            
            if (typeof WebAudioFontPlayer !== 'undefined') {
                this.player = new WebAudioFontPlayer();
                console.log('WebAudioFont player created');
            } else {
                console.warn('WebAudioFont not loaded, using fallback');
                this.player = new SimplePlayer();
            }
            
            // Create the complete effects chain
            this.setupEffectsChain();
            
            this.initialized = true;
            console.log('AudioEngine: Core initialized with full effects suite');
            
            // Load user's selected instrument, or default piano if none selected
            const instrumentToLoad = this.currentInstrument || '0000_JCLive_sf2_file';
            await this.loadInstrument(instrumentToLoad);
            this.preloadDefaultInstruments();
            
            console.log('AudioEngine: Fully initialized');
            
        } catch (error) {
            console.error('AudioEngine: Failed to initialize:', error);
            throw error;
        }
    }
    
    setupEffectsChain() {
        // Input gain
        this.inputGain = this.audioContext.createGain();
        this.inputGain.gain.value = 1;
        
        // Compressor
        this.compressor = this.audioContext.createDynamicsCompressor();
        this.compressor.threshold.value = this.effects.compressionThreshold;
        this.compressor.knee.value = 30;
        this.compressor.ratio.value = this.effects.compressionRatio;
        this.compressor.attack.value = this.effects.compressionAttack;
        this.compressor.release.value = this.effects.compressionRelease;
        
        // EQ
        this.bassEQ = this.audioContext.createBiquadFilter();
        this.bassEQ.type = 'lowshelf';
        this.bassEQ.frequency.value = 320;
        this.bassEQ.gain.value = this.effects.bass;
        
        this.midEQ = this.audioContext.createBiquadFilter();
        this.midEQ.type = 'peaking';
        this.midEQ.frequency.value = 1000;
        this.midEQ.Q.value = 0.5;
        this.midEQ.gain.value = this.effects.mid;
        
        this.trebleEQ = this.audioContext.createBiquadFilter();
        this.trebleEQ.type = 'highshelf';
        this.trebleEQ.frequency.value = 3200;
        this.trebleEQ.gain.value = this.effects.treble;
        
        // Stereo panner
        this.panner = this.audioContext.createStereoPanner();
        this.panner.pan.value = this.effects.pan / 100;
        
        // Create stereo widener using channel splitter/merger
        this.setupStereoWidener();
        
        // Reverb
        this.reverb = this.audioContext.createConvolver();
        this.reverbGain = this.audioContext.createGain();
        this.reverbGain.gain.value = this.effects.reverbMix / 100;
        this.updateReverbImpulse();
        
        // Delay
        this.delay = this.audioContext.createDelay(5);
        this.delay.delayTime.value = this.effects.delayTime;
        this.delayGain = this.audioContext.createGain();
        this.delayGain.gain.value = this.effects.delayMix / 100;
        this.delayFeedback = this.audioContext.createGain();
        this.delayFeedback.gain.value = this.effects.delayFeedback / 100;
        
        // Chorus
        this.setupChorus();
        
        // Master gain
        this.masterGain = this.audioContext.createGain();
        this.masterGain.gain.value = this.effects.masterVolume / 100;
        
        // Connect the main signal chain
        this.inputGain.connect(this.compressor);
        this.compressor.connect(this.bassEQ);
        this.bassEQ.connect(this.midEQ);
        this.midEQ.connect(this.trebleEQ);
        this.trebleEQ.connect(this.panner);
        this.panner.connect(this.stereoWidener.input);
        this.stereoWidener.output.connect(this.masterGain);
        this.masterGain.connect(this.audioContext.destination);
        
        // Connect effects sends
        this.trebleEQ.connect(this.reverb);
        this.reverb.connect(this.reverbGain);
        this.reverbGain.connect(this.masterGain);
        
        this.trebleEQ.connect(this.delay);
        this.delay.connect(this.delayGain);
        this.delayGain.connect(this.masterGain);
        this.delay.connect(this.delayFeedback);
        this.delayFeedback.connect(this.delay);
        
        this.trebleEQ.connect(this.chorus.input);
        this.chorus.output.connect(this.chorusGain);
        this.chorusGain.connect(this.masterGain);
    }
    
    setupStereoWidener() {
        const splitter = this.audioContext.createChannelSplitter(2);
        const merger = this.audioContext.createChannelMerger(2);
        const midGain = this.audioContext.createGain();
        const sideGain = this.audioContext.createGain();
        
        // Calculate M/S gains based on width
        const width = this.effects.stereoWidth / 100;
        midGain.gain.value = 1 - (width - 1) * 0.5;
        sideGain.gain.value = width;
        
        this.stereoWidener = {
            input: splitter,
            output: merger,
            midGain: midGain,
            sideGain: sideGain
        };
        
        splitter.connect(midGain, 0);
        splitter.connect(midGain, 1);
        splitter.connect(sideGain, 0);
        splitter.connect(sideGain, 1);
        
        midGain.connect(merger, 0, 0);
        midGain.connect(merger, 0, 1);
        sideGain.connect(merger, 0, 0);
        const invertedSide = this.audioContext.createGain();
        invertedSide.gain.value = -1;
        sideGain.connect(invertedSide);
        invertedSide.connect(merger, 0, 1);
    }
    
    setupChorus() {
        const chorusDelay = this.audioContext.createDelay(0.1);
        const lfo = this.audioContext.createOscillator();
        const lfoGain = this.audioContext.createGain();
        
        lfo.frequency.value = this.effects.chorusRate;
        lfoGain.gain.value = this.effects.chorusDepth / 1000;
        
        lfo.connect(lfoGain);
        lfoGain.connect(chorusDelay.delayTime);
        lfo.start();
        
        this.chorusGain = this.audioContext.createGain();
        this.chorusGain.gain.value = this.effects.chorusMix / 100;
        
        this.chorus = {
            input: chorusDelay,
            output: chorusDelay,
            lfo: lfo,
            lfoGain: lfoGain
        };
    }
    
    updateReverbImpulse() {
        const roomSize = this.effects.reverbRoomSize / 100;
        const decay = this.effects.reverbDecay;
        const sampleRate = this.audioContext.sampleRate;
        const length = sampleRate * decay * (0.5 + roomSize * 1.5);
        const impulse = this.audioContext.createBuffer(2, length, sampleRate);
        
        for (let channel = 0; channel < 2; channel++) {
            const channelData = impulse.getChannelData(channel);
            for (let i = 0; i < length; i++) {
                const envelope = Math.pow(1 - i / length, 1 + roomSize * 2);
                channelData[i] = (Math.random() * 2 - 1) * envelope;
            }
        }
        
        this.reverb.buffer = impulse;
    }
    
    // Effect control methods
    setMasterVolume(value) {
        this.effects.masterVolume = value;
        if (this.masterGain) {
            this.masterGain.gain.value = value / 100;
        }
    }
    
    setReverbMix(value) {
        this.effects.reverbMix = value;
        if (this.reverbGain) {
            this.reverbGain.gain.value = value / 100;
        }
    }
    
    setReverbRoomSize(value) {
        this.effects.reverbRoomSize = value;
        this.updateReverbImpulse();
    }
    
    setReverbDecay(value) {
        this.effects.reverbDecay = value;
        this.updateReverbImpulse();
    }
    
    setEQ(band, value) {
        this.effects[band] = value;
        switch(band) {
            case 'bass':
                if (this.bassEQ) this.bassEQ.gain.value = value;
                break;
            case 'mid':
                if (this.midEQ) this.midEQ.gain.value = value;
                break;
            case 'treble':
                if (this.trebleEQ) this.trebleEQ.gain.value = value;
                break;
        }
    }
    
    setStereoWidth(value) {
        this.effects.stereoWidth = value;
        if (this.stereoWidener) {
            const width = value / 100;
            this.stereoWidener.midGain.gain.value = 1 - (width - 1) * 0.5;
            this.stereoWidener.sideGain.gain.value = width;
        }
    }
    
    setPan(value) {
        this.effects.pan = value;
        if (this.panner) {
            this.panner.pan.value = value / 100;
        }
    }
    
    setCompression(param, value) {
        this.effects[param] = value;
        if (this.compressor) {
            switch(param) {
                case 'compressionThreshold':
                    this.compressor.threshold.value = value;
                    break;
                case 'compressionRatio':
                    this.compressor.ratio.value = value;
                    break;
                case 'compressionAttack':
                    this.compressor.attack.value = value;
                    break;
                case 'compressionRelease':
                    this.compressor.release.value = value;
                    break;
            }
        }
    }
    
    setDelay(param, value) {
        switch(param) {
            case 'delayTime':
                this.effects.delayTime = value;
                if (this.delay) this.delay.delayTime.value = value;
                break;
            case 'delayFeedback':
                this.effects.delayFeedback = value;
                if (this.delayFeedback) this.delayFeedback.gain.value = value / 100;
                break;
            case 'delayMix':
                this.effects.delayMix = value;
                if (this.delayGain) this.delayGain.gain.value = value / 100;
                break;
        }
    }
    
    setChorus(param, value) {
        switch(param) {
            case 'chorusRate':
                this.effects.chorusRate = value;
                if (this.chorus && this.chorus.lfo) {
                    this.chorus.lfo.frequency.value = value;
                }
                break;
            case 'chorusDepth':
                this.effects.chorusDepth = value;
                if (this.chorus && this.chorus.lfoGain) {
                    this.chorus.lfoGain.gain.value = value / 1000;
                }
                break;
            case 'chorusMix':
                this.effects.chorusMix = value;
                if (this.chorusGain) {
                    this.chorusGain.gain.value = value / 100;
                }
                break;
        }
    }
    
    // Rest of the methods remain the same...
    async preloadDefaultInstruments() {
        for (const instrumentId of this.defaultInstruments) {
            if (!this.instrumentPresets[instrumentId]) {
                setTimeout(() => {
                    this.loadInstrument(instrumentId, true);
                }, 100);
            }
        }
    }
    
    getInstrumentUrl(instrumentId) {
        return `https://surikov.github.io/webaudiofontdata/sound/${instrumentId}.js`;
    }
    
    getInstrumentVariable(instrumentId) {
        return `_tone_${instrumentId}`;
    }
    
    async loadInstrument(instrumentId, silent = false) {
        if (this.loadingInstrument && !silent) {
            console.log('Already loading an instrument, please wait...');
            return;
        }
        
        this.loadingInstrument = true;
        this.instrumentReady = false;
        
        if (this.instrumentPresets[instrumentId]) {
            this.selectedPreset = this.instrumentPresets[instrumentId];
            this.currentInstrument = instrumentId;
            
            if (this.player && this.player.adjustPreset && this.audioContext) {
                this.player.adjustPreset(this.audioContext, this.selectedPreset);
            }
            
            this.instrumentReady = true;
            this.loadingInstrument = false;
            return;
        }
        
        try {
            const url = this.getInstrumentUrl(instrumentId);
            const variable = this.getInstrumentVariable(instrumentId);
            
            await this.loadScript(url);
            await new Promise(resolve => setTimeout(resolve, 100));
            
            const preset = window[variable];
            if (preset) {
                this.instrumentPresets[instrumentId] = preset;
                
                if (!silent) {
                    this.selectedPreset = preset;
                    this.currentInstrument = instrumentId;
                }
                
                if (this.player && this.player.adjustPreset && this.audioContext) {
                    this.player.adjustPreset(this.audioContext, preset);
                    await new Promise(resolve => setTimeout(resolve, 800));
                }
                
                this.instrumentReady = true;
                
                let instrumentName = instrumentId;
                for (const category in this.instrumentCatalog) {
                    if (this.instrumentCatalog[category][instrumentId]) {
                        instrumentName = this.instrumentCatalog[category][instrumentId];
                        break;
                    }
                }
                
                if (!silent) {
                    console.log('AudioEngine: Loaded instrument:', instrumentName);
                }
            } else {
                throw new Error('Instrument preset not found');
            }
        } catch (error) {
            console.error('AudioEngine: Failed to load instrument:', error);
            this.instrumentReady = false;
            
            if (!silent && instrumentId !== '0000_JCLive_sf2_file') {
                console.log('Falling back to default piano...');
                await this.loadInstrument('0000_JCLive_sf2_file');
            }
        } finally {
            this.loadingInstrument = false;
        }
    }
    
    loadScript(url) {
        return new Promise((resolve, reject) => {
            const existingScript = document.querySelector(`script[src="${url}"]`);
            if (existingScript) {
                resolve();
                return;
            }
            
            const script = document.createElement('script');
            script.src = url;
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }
    
    // Update playChord to use inputGain instead of compressor
    async playChord(chordSymbol, duration = 2) {
        if (!this.initialized) await this.initAudio();
        
        if (!this.instrumentReady) {
            console.log('Waiting for instrument to be ready...');
            await this.loadInstrument(this.currentInstrument);
        }
        
        const midiNotes = this.chordToMidiNotes(chordSymbol);
        if (midiNotes.length === 0) return;
        
        this.lastVoicing = midiNotes;
        const when = this.audioContext.currentTime;
        
        if (this.selectedPreset && this.player && this.instrumentReady) {
            midiNotes.forEach(note => {
                this.player.queueWaveTable(
                    this.audioContext,
                    this.inputGain, // Changed from compressor
                    this.selectedPreset,
                    when,
                    note,
                    duration,
                    0.5 / midiNotes.length
                );
            });
        } else {
            this.playChordFallback(midiNotes, duration);
        }
    }
    
    playChordFallback(midiNotes, duration) {
        const when = this.audioContext.currentTime;
        
        midiNotes.forEach(midi => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
            oscillator.type = 'triangle';
            
            gainNode.gain.setValueAtTime(0, when);
            gainNode.gain.linearRampToValueAtTime(0.2 / midiNotes.length, when + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(0.001, when + duration);
            
            oscillator.connect(gainNode);
            gainNode.connect(this.inputGain); // Changed from compressor
            
            oscillator.start(when);
            oscillator.stop(when + duration);
        });
    }
    
    // Export with effects
    async exportAudio(chordSequence, format = 'wav') {
        if (!this.initialized) await this.initAudio();
        
        const totalDuration = this.calculateTotalDuration(chordSequence);
        const sampleRate = 44100;
        const offlineContext = new OfflineAudioContext(2, totalDuration * sampleRate, sampleRate);
        
        // Recreate effects chain in offline context
        const offlineEffects = this.createOfflineEffectsChain(offlineContext);
        
        let currentTime = 0;
        const beatDuration = 60 / this.tempo;
        
        for (let i = 0; i < chordSequence.length; i++) {
            const chord = chordSequence[i];
            const duration = this.chordDurations.get(i) || this.defaultDuration;
            const durationInSeconds = duration * beatDuration;
            
            const midiNotes = this.chordToMidiNotes(chord);
            
            // Use WebAudioFont if available (same logic as working playback)
            const useWebAudioFont = this.selectedPreset && 
                                   this.player && 
                                   this.instrumentReady &&
                                   typeof this.player.queueWaveTable === 'function';
            
            midiNotes.forEach(midi => {
                if (useWebAudioFont) {
                    try {
                        // Use WebAudioFont with selected instrument (Church Organ, etc.)
                        this.player.queueWaveTable(
                            offlineContext,
                            offlineEffects.input,
                            this.selectedPreset,
                            currentTime,
                            midi,
                            durationInSeconds * 0.9,
                            0.5 / midiNotes.length  // Same velocity as working playback
                        );
                    } catch (error) {
                        console.warn('WebAudioFont export failed for note, using fallback:', error);
                        // Fallback to oscillator for this note
                        this.createExportFallbackNote(offlineContext, offlineEffects.input, midi, currentTime, durationInSeconds, midiNotes.length);
                    }
                } else {
                    // Fallback to oscillator if WebAudioFont not available
                    this.createExportFallbackNote(offlineContext, offlineEffects.input, midi, currentTime, durationInSeconds, midiNotes.length);
                }
            });
            
            currentTime += durationInSeconds;
        }
        
        const renderedBuffer = await offlineContext.startRendering();
        const wav = this.audioBufferToWav(renderedBuffer);
        return new Blob([wav], { type: 'audio/wav' });
    }
    
    // Helper method for fallback oscillator notes during export (keeps export code clean)
    createExportFallbackNote(offlineContext, destination, midi, currentTime, durationInSeconds, noteCount) {
        const oscillator = offlineContext.createOscillator();
        const gainNode = offlineContext.createGain();
        
        oscillator.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
        oscillator.type = 'triangle';
        
        gainNode.gain.setValueAtTime(0, currentTime);
        gainNode.gain.linearRampToValueAtTime(0.4 / noteCount, currentTime + 0.01); // Slightly louder than before
        gainNode.gain.exponentialRampToValueAtTime(0.001, currentTime + durationInSeconds * 0.9);
        
        oscillator.connect(gainNode);
        gainNode.connect(destination);
        
        oscillator.start(currentTime);
        oscillator.stop(currentTime + durationInSeconds * 0.9);
    }
    
    createOfflineEffectsChain(context) {
        // Recreate the effects chain with current settings for offline rendering
        const compressor = context.createDynamicsCompressor();
        compressor.threshold.value = this.effects.compressionThreshold;
        compressor.ratio.value = this.effects.compressionRatio;
        compressor.attack.value = this.effects.compressionAttack;
        compressor.release.value = this.effects.compressionRelease;
        
        const bassEQ = context.createBiquadFilter();
        bassEQ.type = 'lowshelf';
        bassEQ.frequency.value = 320;
        bassEQ.gain.value = this.effects.bass;
        
        const midEQ = context.createBiquadFilter();
        midEQ.type = 'peaking';
        midEQ.frequency.value = 1000;
        midEQ.Q.value = 0.5;
        midEQ.gain.value = this.effects.mid;
        
        const trebleEQ = context.createBiquadFilter();
        trebleEQ.type = 'highshelf';
        trebleEQ.frequency.value = 3200;
        trebleEQ.gain.value = this.effects.treble;
        
        const masterGain = context.createGain();
        masterGain.gain.value = this.effects.masterVolume / 100;
        
        // Connect chain
        compressor.connect(bassEQ);
        bassEQ.connect(midEQ);
        midEQ.connect(trebleEQ);
        trebleEQ.connect(masterGain);
        masterGain.connect(context.destination);
        
        // Add reverb if mix > 0
        if (this.effects.reverbMix > 0) {
            const reverb = context.createConvolver();
            const reverbGain = context.createGain();
            reverbGain.gain.value = this.effects.reverbMix / 100;
            
            // Generate impulse
            const decay = this.effects.reverbDecay;
            const length = context.sampleRate * decay;
            const impulse = context.createBuffer(2, length, context.sampleRate);
            
            for (let channel = 0; channel < 2; channel++) {
                const channelData = impulse.getChannelData(channel);
                for (let i = 0; i < length; i++) {
                    channelData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2);
                }
            }
            
            reverb.buffer = impulse;
            trebleEQ.connect(reverb);
            reverb.connect(reverbGain);
            reverbGain.connect(masterGain);
        }
        
        return { input: compressor };
    }
    
    // All other methods remain the same...
    chordToMidiNotes(chordSymbol, octave = 4) {
        const noteToMidi = {
            'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3,
            'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8,
            'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11
        };
        
        let root = '';
        let remaining = chordSymbol;
        
        const roots = ['C#', 'Db', 'D#', 'Eb', 'F#', 'Gb', 'G#', 'Ab', 'A#', 'Bb',
                      'C', 'D', 'E', 'F', 'G', 'A', 'B'];
        for (const r of roots) {
            if (chordSymbol.startsWith(r)) {
                root = r;
                remaining = chordSymbol.substring(r.length);
                break;
            }
        }
        
        if (!root) return [];
        
        const rootMidi = noteToMidi[root] + (octave * 12);
        const notes = [rootMidi];
        
        if (remaining.includes('m') && !remaining.includes('maj')) {
            notes.push(rootMidi + 3);
            notes.push(rootMidi + 7);
        } else if (remaining.includes('dim')) {
            notes.push(rootMidi + 3);
            notes.push(rootMidi + 6);
        } else if (remaining.includes('aug')) {
            notes.push(rootMidi + 4);
            notes.push(rootMidi + 8);
        } else {
            notes.push(rootMidi + 4);
            notes.push(rootMidi + 7);
        }
        
        if (remaining.includes('maj7')) {
            notes.push(rootMidi + 11);
        } else if (remaining.includes('7')) {
            notes.push(rootMidi + 10);
        }
        
        if (remaining.includes('9')) notes.push(rootMidi + 14);
        if (remaining.includes('11')) notes.push(rootMidi + 17);
        if (remaining.includes('13')) notes.push(rootMidi + 21);
        
        if (this.lastVoicing && this.voicingStyle === 'smooth') {
            return this.applyVoiceLeading(notes, this.lastVoicing);
        }
        
        return notes;
    }
    
    applyVoiceLeading(newNotes, previousNotes) {
        const voiced = [...newNotes];
        
        for (let i = 0; i < voiced.length && i < previousNotes.length; i++) {
            const targetNote = voiced[i];
            const prevNote = previousNotes[i];
            
            const options = [targetNote, targetNote - 12, targetNote + 12];
            let bestOption = targetNote;
            let minDistance = Math.abs(targetNote - prevNote);
            
            options.forEach(option => {
                const distance = Math.abs(option - prevNote);
                if (distance < minDistance && option > 36 && option < 84) {
                    minDistance = distance;
                    bestOption = option;
                }
            });
            
            voiced[i] = bestOption;
        }
        
        return voiced;
    }
    
    async playSequence(chordSequence, options = {}, startFromIndex = 0) {
        if (!this.initialized) await this.initAudio();
        
        if (!this.instrumentReady) {
            console.log('Instrument not ready, loading...');
            await this.loadInstrument(this.currentInstrument);
            await new Promise(resolve => setTimeout(resolve, 500));
        }
        
        if (this.isPlaying && !this.isPaused) {
            console.log('Stopping existing playback before starting new one');
            this.stop();
            await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        this.isPlaying = true;
        this.isPaused = false;
        this.currentSequence = chordSequence;
        this.sequenceOptions = options;
        
        if (startFromIndex === 0) {
            this.currentSequenceIndex = 0;
            this.lastVoicing = null;
        } else {
            this.currentSequenceIndex = startFromIndex;
        }
        
        this.scheduledNotes = [];
        this.playbackTimeouts = [];
        
        const tempo = options.tempo || this.tempo;
        const beatDuration = 60 / tempo;
        
        this.startTime = this.audioContext.currentTime;
        let currentTime = 0;
        
        const useWebAudioFont = this.selectedPreset && 
                               this.player && 
                               this.instrumentReady &&
                               typeof this.player.queueWaveTable === 'function';
        
        console.log('Playing sequence with:', useWebAudioFont ? 'WebAudioFont' : 'Fallback synthesis');
        
        for (let i = startFromIndex; i < chordSequence.length; i++) {
            const chord = chordSequence[i];
            const duration = this.chordDurations.get(i) || this.defaultDuration;
            const durationInSeconds = duration * beatDuration;
            
            const midiNotes = this.chordToMidiNotes(chord);
            if (midiNotes.length === 0) continue;
            
            this.lastVoicing = midiNotes;
            const when = this.startTime + currentTime;
            
            if (useWebAudioFont) {
                midiNotes.forEach(note => {
                    try {
                        const envelope = this.player.queueWaveTable(
                            this.audioContext,
                            this.inputGain,
                            this.selectedPreset,
                            when,
                            note,
                            durationInSeconds * 0.9,
                            0.5 / midiNotes.length
                        );
                        if (envelope) {
                            this.scheduledNotes.push(envelope);
                        }
                    } catch (error) {
                        console.error('Error queuing note:', error);
                    }
                });
            } else {
                const timeoutId = setTimeout(() => {
                    if (this.isPlaying && !this.isPaused) {
                        this.playChordFallback(midiNotes, durationInSeconds * 0.9);
                    }
                }, currentTime * 1000);
                this.playbackTimeouts.push(timeoutId);
            }
            
            if (options.onChordChange) {
                const timeoutId = setTimeout(() => {
                    if (this.isPlaying && !this.isPaused) {
                        options.onChordChange(i, chord);
                        this.currentSequenceIndex = i;
                    }
                }, currentTime * 1000);
                this.playbackTimeouts.push(timeoutId);
            }
            
            currentTime += durationInSeconds;
        }
        
        const completionTimeout = setTimeout(() => {
            if (!this.isPaused) {
                this.isPlaying = false;
                this.playbackTimeouts = [];
                if (options.onComplete) {
                    options.onComplete();
                }
            }
        }, currentTime * 1000);
        this.playbackTimeouts.push(completionTimeout);
    }
    
    pause() {
        if (!this.isPlaying || this.isPaused) return;
        
        this.isPaused = true;
        this.pausedAtIndex = this.currentSequenceIndex;
        this.pausedAtTime = this.audioContext.currentTime;
        
        this.playbackTimeouts.forEach(timeoutId => {
            clearTimeout(timeoutId);
        });
        this.playbackTimeouts = [];
        
        if (this.player && this.player.cancelQueue) {
            this.player.cancelQueue(this.audioContext);
        }
        
        console.log('Paused at index:', this.pausedAtIndex);
    }
    
    async resume() {
        if (!this.isPaused || !this.currentSequence) return;
        
        console.log('Resuming from index:', this.pausedAtIndex);
        this.isPaused = false;
        
        await this.playSequence(
            this.currentSequence, 
            this.sequenceOptions, 
            this.pausedAtIndex + 1
        );
    }
    
    stop() {
        this.isPlaying = false;
        this.isPaused = false;
        this.pausedAtIndex = 0;
        this.currentSequence = null;
        this.sequenceOptions = null;
        
        this.playbackTimeouts.forEach(timeoutId => {
            clearTimeout(timeoutId);
        });
        this.playbackTimeouts = [];
        
        if (this.player && this.player.cancelQueue) {
            this.player.cancelQueue(this.audioContext);
        }
        
        this.scheduledNotes = [];
        this.currentSequenceIndex = 0;
    }
    
    setChordDuration(index, duration) {
        this.chordDurations.set(index, duration);
    }
    
    getChordDuration(index) {
        return this.chordDurations.get(index) || this.defaultDuration;
    }
    
    resetDurations() {
        this.chordDurations.clear();
    }
    
    setTempo(bpm) {
        this.tempo = bpm;
    }
    
    setVoicingStyle(style) {
        this.voicingStyle = style;
    }
    
    calculateTotalDuration(chordSequence) {
        const beatDuration = 60 / this.tempo;
        let total = 0;
        
        for (let i = 0; i < chordSequence.length; i++) {
            const duration = this.chordDurations.get(i) || this.defaultDuration;
            total += duration * beatDuration;
        }
        
        return total;
    }
    
    audioBufferToWav(buffer) {
        const length = buffer.length * buffer.numberOfChannels * 2;
        const arrayBuffer = new ArrayBuffer(44 + length);
        const view = new DataView(arrayBuffer);
        const channels = [];
        let offset = 0;
        let pos = 0;
        
        const setUint16 = (data) => {
            view.setUint16(pos, data, true);
            pos += 2;
        };
        const setUint32 = (data) => {
            view.setUint32(pos, data, true);
            pos += 4;
        };
        
        setUint32(0x46464952);
        setUint32(36 + length);
        setUint32(0x45564157);
        setUint32(0x20746d66);
        setUint32(16);
        setUint16(1);
        setUint16(buffer.numberOfChannels);
        setUint32(buffer.sampleRate);
        setUint32(buffer.sampleRate * buffer.numberOfChannels * 2);
        setUint16(buffer.numberOfChannels * 2);
        setUint16(16);
        setUint32(0x61746164);
        setUint32(length);
        
        for (let i = 0; i < buffer.numberOfChannels; i++) {
            channels.push(buffer.getChannelData(i));
        }
        
        while (pos < arrayBuffer.byteLength) {
            for (let i = 0; i < buffer.numberOfChannels; i++) {
                let sample = channels[i][offset];
                sample = Math.max(-1, Math.min(1, sample));
                sample = sample < 0 ? sample * 0x8000 : sample * 0x7FFF;
                view.setInt16(pos, sample, true);
                pos += 2;
            }
            offset++;
        }
        
        return arrayBuffer;
    }
}

// Simple fallback player remains the same
class SimplePlayer {
    constructor() {
        this.envelopes = [];
    }
    
    queueWaveTable(audioContext, destination, preset, when, pitch, duration, velocity) {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.frequency.value = 440 * Math.pow(2, (pitch - 69) / 12);
        oscillator.type = 'triangle';
        
        gainNode.gain.setValueAtTime(0, when);
        gainNode.gain.linearRampToValueAtTime(velocity, when + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.001, when + duration);
        
        oscillator.connect(gainNode);
        gainNode.connect(destination);
        
        oscillator.start(when);
        oscillator.stop(when + duration);
        
        return { oscillator, gainNode };
    }
    
    adjustPreset(audioContext, preset) {
        return preset;
    }
    
    cancelQueue(audioContext) {}
}

window.AudioEngine = AudioEngine;