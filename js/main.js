// Main Application Entry Point - Professional Audio Edition
// Save as: js/main.js

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    // Initialize the sequence display
    window.updateSequenceDisplay();
    
    // Initialize the pattern browser
    if (typeof window.initPatternBrowser === 'function') {
        window.initPatternBrowser();
    }
    
    // Log initialization
    console.log('Harmonic Style Analyzer loaded - Professional Audio Edition');
    console.log('Audio System: WebAudioFont + AudioWorklet');
    console.log('Modules loaded:', {
        patternDatabase: typeof window.progressionDatabase !== 'undefined',
        musicTheory: typeof window.ChordParser !== 'undefined',
        harmonicAnalysis: typeof window.HarmonicAnalyzer !== 'undefined',
        patternBrowser: typeof window.initPatternBrowser !== 'function',
        dragDrop: typeof window.dragState !== 'undefined',
        chordBuilder: typeof window.buildChord !== 'undefined',
        chordSequence: typeof window.chordSequence !== 'undefined',
        uiControls: typeof window.switchTab !== 'undefined',
        audioEngine: typeof window.AudioEngine !== 'undefined',
        audioUI: typeof window.AudioUI !== 'undefined'
    });
    console.log('Pattern Database Stats:', {
        totalPatterns: countPatterns(),
        categories: Object.keys(window.progressionDatabase || {})
    });
});

// Count patterns in database
function countPatterns() {
    let count = 0;
    
    function countInObject(obj) {
        for (const key in obj) {
            if (Array.isArray(obj[key])) {
                count += obj[key].length;
            } else if (typeof obj[key] === 'object') {
                countInObject(obj[key]);
            }
        }
    }
    
    if (window.progressionDatabase) {
        countInObject(window.progressionDatabase);
    }
    
    return count;
}

// Initialize NEW audio system after page loads
window.addEventListener('load', function() {
    console.log('Page fully loaded, initializing audio system...');
    
    // Check if new audio engine is available
    if (typeof AudioEngine === 'undefined') {
        console.error('AudioEngine not loaded - check if audio-engine.js is loading correctly');
        return;
    } else {
        console.log('✓ AudioEngine class found');
    }
    
    if (typeof AudioUI === 'undefined') {
        console.error('AudioUI not loaded - check if audio-ui.js is loading correctly');
        return;
    } else {
        console.log('✓ AudioUI class found');
    }
    
    // Load WebAudioFont player
    console.log('Loading WebAudioFont player...');
    const wafScript = document.createElement('script');
    wafScript.src = 'https://surikov.github.io/webaudiofont/npm/dist/WebAudioFontPlayer.js';
    
    wafScript.onload = () => {
        console.log('✓ WebAudioFont player loaded successfully');
        
        try {
            // Create the new audio UI
            window.audioUI = new AudioUI();
            console.log('✓ Professional Audio UI created successfully');
            
            // Verify the audio module is in DOM
            const audioModule = document.getElementById('audioModule');
            if (audioModule) {
                console.log('✓ Audio module found in DOM');
            } else {
                console.error('✗ Audio module NOT found in DOM - UI creation may have failed');
            }
            
            // Hook into sequence updates
            if (window.updateSequenceDisplay) {
                const originalUpdate = window.updateSequenceDisplay;
                window.updateSequenceDisplay = function(skipAnimation) {
                    originalUpdate.call(this, skipAnimation);
                    if (window.audioUI && window.audioUI.onSequenceUpdate) {
                        window.audioUI.onSequenceUpdate();
                    }
                };
                console.log('✓ Hooked into sequence updates');
            }
            
            // Add play buttons to generated sequences
            if (window.generateSequences) {
                const originalGenerate = window.generateSequences;
                window.generateSequences = function() {
                    originalGenerate.call(this);
                    setTimeout(() => {
                        addPlayButtonsToGeneratedSequences();
                    }, 100);
                };
                console.log('✓ Hooked into sequence generation');
            }
            
            // Update with current sequence if it exists
            if (window.audioUI && window.audioUI.onSequenceUpdate) {
                window.audioUI.onSequenceUpdate();
                console.log('✓ Updated audio UI with current sequence');
            }
            
            console.log('✓ Audio system initialization complete!');
            
        } catch (error) {
            console.error('✗ Error creating AudioUI:', error);
            console.error('Stack trace:', error.stack);
        }
    };
    
    wafScript.onerror = (error) => {
        console.error('✗ Failed to load WebAudioFont:', error);
        console.log('Attempting to create audio UI with fallback synthesis...');
        
        try {
            // Still create audio UI with fallback
            window.audioUI = new AudioUI();
            console.log('✓ Audio UI created with fallback synthesis');
            
            // Verify the audio module is in DOM
            const audioModule = document.getElementById('audioModule');
            if (audioModule) {
                console.log('✓ Audio module found in DOM (fallback mode)');
            } else {
                console.error('✗ Audio module NOT found in DOM');
            }
            
            // Hook into sequence updates
            if (window.updateSequenceDisplay) {
                const originalUpdate = window.updateSequenceDisplay;
                window.updateSequenceDisplay = function(skipAnimation) {
                    originalUpdate.call(this, skipAnimation);
                    if (window.audioUI && window.audioUI.onSequenceUpdate) {
                        window.audioUI.onSequenceUpdate();
                    }
                };
                console.log('✓ Hooked into sequence updates (fallback mode)');
            }
            
            // Add play buttons to generated sequences
            if (window.generateSequences) {
                const originalGenerate = window.generateSequences;
                window.generateSequences = function() {
                    originalGenerate.call(this);
                    setTimeout(() => {
                        addPlayButtonsToGeneratedSequences();
                    }, 100);
                };
                console.log('✓ Hooked into sequence generation (fallback mode)');
            }
            
        } catch (fallbackError) {
            console.error('✗ Failed to create audio UI even in fallback mode:', fallbackError);
            console.error('Stack trace:', fallbackError.stack);
        }
    };
    
    document.head.appendChild(wafScript);
});

// Add play buttons to generated sequences
function addPlayButtonsToGeneratedSequences() {
    const generatedSequences = document.querySelectorAll('.generated-sequence');
    
    generatedSequences.forEach((seqDiv, index) => {
        // Check if buttons already exist
        if (seqDiv.querySelector('.generated-sequence-controls')) return;
        
        // Extract chords from the sequence text
        const sequenceText = seqDiv.textContent;
        const chordMatch = sequenceText.match(/Sequence \d+:\s*(.+)/);
        if (!chordMatch) return;
        
        const chords = chordMatch[1].split(',').map(c => c.trim());
        
        // Create button container
        const buttonContainer = document.createElement('div');
        buttonContainer.className = 'generated-sequence-controls';
        buttonContainer.style.cssText = 'margin-top: 10px; display: flex; gap: 10px;';
        
        // Play button
        const playBtn = document.createElement('button');
        playBtn.className = 'btn btn-success';
        playBtn.innerHTML = '▶ Play';
        playBtn.onclick = () => playGeneratedSequence(chords);
        
        // Use button
        const useBtn = document.createElement('button');
        useBtn.className = 'btn btn-primary';
        useBtn.innerHTML = 'Use This Sequence';
        useBtn.onclick = () => useGeneratedSequence(chords);
        
        buttonContainer.appendChild(playBtn);
        buttonContainer.appendChild(useBtn);
        
        seqDiv.appendChild(buttonContainer);
    });
    
    console.log(`Added play buttons to ${generatedSequences.length} generated sequences`);
}

// Play a generated sequence
async function playGeneratedSequence(chords) {
    if (!window.audioUI || !window.audioUI.audioEngine) {
        alert('Audio system not initialized');
        console.error('Audio system not available');
        return;
    }
    
    // Temporarily set the sequence and play
    const originalSequence = window.audioUI.currentSequence;
    window.audioUI.currentSequence = chords;
    
    await window.audioUI.audioEngine.playSequence(chords, {
        tempo: 120,
        onChordChange: (i, chord) => {
            console.log(`Playing generated: ${chord}`);
        },
        onComplete: () => {
            window.audioUI.currentSequence = originalSequence;
        }
    });
}

// Use a generated sequence
function useGeneratedSequence(chords) {
    window.chordSequence = [...chords];
    window.updateSequenceDisplay();
    
    // Scroll to sequence display
    document.getElementById('chordSequence').scrollIntoView({ behavior: 'smooth' });
}

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (window.audioUI && window.audioUI.audioEngine) {
        window.audioUI.audioEngine.stop();
    }
    if (window.cleanupEventListeners) {
        window.cleanupEventListeners();
    }
    if (window.hoverState && window.hoverState.timeout) {
        clearTimeout(window.hoverState.timeout);
    }
});

// Export functions
window.playGeneratedSequence = playGeneratedSequence;
window.useGeneratedSequence = useGeneratedSequence;
window.addPlayButtonsToGeneratedSequences = addPlayButtonsToGeneratedSequences;