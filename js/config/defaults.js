// Default Application Settings
// Extracted from various modules

// Audio Engine Defaults
export const audioDefaults = {
    // Basic playback settings
    defaultDuration: 2,
    tempo: 120,
    masterVolume: 70,
    
    // Effects defaults
    effects: {
        // Basic controls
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
    },
    
    // Voice leading
    voicingStyle: 'smooth',
    
    // Default instrument
    currentInstrument: '0000_JCLive_sf2_file'
};

// UI Defaults
export const uiDefaults = {
    // Chord builder defaults
    chordBuilder: {
        rootNote: 'C',
        chordType: 'major',
        chordQuality: 'triad',
        seventhType: 'dominant',
        suspended: 'none',
        useSlashBass: false
    },
    
    // Analysis defaults
    analysis: {
        keyDetectionConfidence: 0.7,
        showRomanNumerals: true,
        showPatternSuggestions: true,
        maxSuggestions: 5
    },
    
    // Pattern browser defaults
    patternBrowser: {
        categoryFilter: 'all',
        sortBy: 'name',
        showPreview: true
    }
};

// Animation and timing defaults
export const animationDefaults = {
    // Drag and drop
    dragAnimationDuration: 200,
    dropFeedbackDuration: 150,
    
    // Chord sequence animations
    chordAddAnimation: 300,
    chordRemoveAnimation: 250,
    
    // UI transitions
    tabSwitchDuration: 200,
    moduleExpandDuration: 300,
    
    // Audio visualization
    waveformUpdateInterval: 50,
    levelMeterDecay: 0.95
};