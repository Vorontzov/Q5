// Feature Flags for Progressive Enhancement
// Controls which features are enabled/disabled

export const featureFlags = {
    // Core features
    audioPlayback: true,
    chordBuilder: true,
    patternAnalysis: true,
    sequenceGeneration: true,
    
    // Advanced audio features
    effectsProcessing: true,
    voiceLeading: true,
    instrumentSwitching: true,
    audioExport: false, // Coming soon
    
    // Analysis features
    keyDetection: true,
    romanNumeralAnalysis: true,
    patternMatching: true,
    styleClassification: true,
    markovGeneration: true,
    
    // UI features
    dragAndDrop: true,
    keyboardShortcuts: false, // Coming soon
    touchSupport: true,
    darkMode: false, // Coming soon
    
    // Data features
    cloudSync: false, // Coming soon
    patternSharing: false, // Coming soon
    personalLibrary: false, // Coming soon
    
    // Developer features
    diagnosticPanel: true,
    performanceMonitoring: false,
    debugMode: false
};

// Check if a feature is enabled
export function isFeatureEnabled(featureName) {
    return featureFlags[featureName] === true;
}

// Enable a feature (runtime toggle)
export function enableFeature(featureName) {
    if (featureName in featureFlags) {
        featureFlags[featureName] = true;
        console.log(`Feature enabled: ${featureName}`);
        return true;
    }
    console.warn(`Unknown feature: ${featureName}`);
    return false;
}

// Disable a feature (runtime toggle)
export function disableFeature(featureName) {
    if (featureName in featureFlags) {
        featureFlags[featureName] = false;
        console.log(`Feature disabled: ${featureName}`);
        return true;
    }
    console.warn(`Unknown feature: ${featureName}`);
    return false;
}

// Get all enabled features
export function getEnabledFeatures() {
    return Object.entries(featureFlags)
        .filter(([_, enabled]) => enabled)
        .map(([feature, _]) => feature);
}