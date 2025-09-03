// Chord Sequence Module

// Global chord sequence array
window.chordSequence = [];
window.activeInsertionPoint = null;

// Update sequence display
function updateSequenceDisplay(skipAnimation = false) {
    const container = document.getElementById('chordSequence');
    
    window.cleanupEventListeners();
    
    if (!skipAnimation) {
        const existingTags = container.querySelectorAll('.chord-tag');
        const positions = new Map();
        existingTags.forEach(tag => {
            const rect = tag.getBoundingClientRect();
            positions.set(tag, rect);
        });
    }
    
    const activeDropzoneElements = [];
    window.hoverState.activeDropzones.forEach((element, index) => {
        if (element.parentNode === container) {
            activeDropzoneElements.push({element, index});
        }
    });
    
    container.innerHTML = '';
    
    if (window.chordSequence.length === 0 && activeDropzoneElements.length === 0) {
        container.innerHTML = '<span class="empty-sequence">No chords added yet - use Quick Input or Chord Builder below</span>';
    } else {
        let displayIndex = 0;
        for (let i = 0; i <= window.chordSequence.length; i++) {
            const activeDropzone = activeDropzoneElements.find(d => d.index === i);
            if (activeDropzone) {
                container.appendChild(activeDropzone.element);
                activeDropzone.element.addEventListener('click', function(e) {
                    window.handleDropzoneClick(e, this, i);
                });
            }
            
            if (i < window.chordSequence.length) {
                const tag = document.createElement('div');
                tag.className = 'chord-tag';
                tag.dataset.index = i;
                tag.innerHTML = `${window.chordSequence[i]}<span class="remove">×</span>`;
                
                tag.addEventListener('mousedown', (e) => {
                    if (!e.target.classList.contains('remove')) {
                        window.handleMouseDown(e, tag, i);
                    }
                });
                
                const removeBtn = tag.querySelector('.remove');
                removeBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    window.handleRemoveChord(e, tag, i);
                });
                
                container.appendChild(tag);
            }
        }
    }

    window.eventHandlers.containerMouseMove = window.handleContainerMouseMove;
    window.eventHandlers.containerMouseLeave = window.handleContainerMouseLeave;
    container.addEventListener('mousemove', window.eventHandlers.containerMouseMove);
    container.addEventListener('mouseleave', window.eventHandlers.containerMouseLeave);
    
    // Update pattern suggestions when sequence changes
    if (typeof window.updatePatternSuggestions === 'function') {
        window.updatePatternSuggestions();
    }
}

// Add quick chords from textarea
function addQuickChords() {
    const input = document.getElementById('quickInput').value;
    if (!input.trim()) return;
    
    const chords = input.split(',').map(c => c.trim()).filter(c => c);
    
    if (window.hoverState.activeDropzones.size > 0) {
        const indices = Array.from(window.hoverState.activeDropzones.keys()).sort((a, b) => b - a);
        
        indices.forEach(index => {
            for (let i = chords.length - 1; i >= 0; i--) {
                if (chords[i]) {
                    window.chordSequence.splice(index, 0, chords[i]);
                }
            }
        });
        
        window.hoverState.activeDropzones.clear();
        window.activeInsertionPoint = null;
    } else {
        chords.forEach(chord => {
            if (chord) {
                window.chordSequence.push(chord);
            }
        });
    }
    
    updateSequenceDisplay();
    
    document.getElementById('quickInput').value = '';
}

// Clear just the quick input field
function clearQuickInput() {
    document.getElementById('quickInput').value = '';
}

// Clear entire sequence
function clearSequence() {
    window.chordSequence = [];
    window.activeInsertionPoint = null;
    window.hoverState.activeDropzones.clear();
    updateSequenceDisplay();
    document.getElementById('analysisResults').classList.add('hidden');
    document.getElementById('generatedSequences').classList.add('hidden');
}

// Analyze sequence
function analyzeSequence() {
    if (window.chordSequence.length < 2) {
        alert('Please add at least 2 chords to analyze');
        return;
    }
    
    if (typeof HarmonicAnalyzer !== 'undefined') {
        const analyzer = new HarmonicAnalyzer();
        const analysis = analyzer.analyze(window.chordSequence);
        displayAdvancedAnalysis(analysis);
    } else {
        displayBasicAnalysis();
    }
    
    document.getElementById('analysisResults').classList.remove('hidden');
}

// Display advanced analysis results
function displayAdvancedAnalysis(analysis) {
    const grid = document.getElementById('analysisGrid');
    
    let patternHTML = '';
    if (analysis.patterns && analysis.patterns.length > 0) {
        const patternGroups = {};
        analysis.patterns.forEach(p => {
            const category = p.category || 'other';
            if (!patternGroups[category]) patternGroups[category] = [];
            patternGroups[category].push(p);
        });
        
        // Sort categories to show jazz patterns first if they exist
        const sortedCategories = Object.keys(patternGroups).sort((a, b) => {
            if (a === 'jazz') return -1;
            if (b === 'jazz') return 1;
            if (a === 'cadence') return -1;
            if (b === 'cadence') return 1;
            return 0;
        });
        
        for (const category of sortedCategories) {
            const patterns = patternGroups[category];
            patternHTML += `<div style="margin: 10px 0;">
                <strong style="color: var(--primary); text-transform: capitalize;">${category}:</strong><br>`;
            patterns.forEach(p => {
                // Use the actual chord progression from the pattern
                let chordDisplay = '';
                if (p.pattern && p.pattern.length > 0) {
                    // If pattern contains actual chords
                    chordDisplay = p.pattern.join('-');
                } else if (p.startIndex !== undefined && p.endIndex !== undefined) {
                    // Get chords from the sequence using indices
                    chordDisplay = window.chordSequence.slice(p.startIndex, p.endIndex + 1).join('-');
                } else {
                    // Fallback to matched roman numerals
                    chordDisplay = p.matched ? p.matched.join('-') : '';
                }
                
                patternHTML += `<span style="display: inline-block; margin: 3px; padding: 4px 8px; background: linear-gradient(135deg, #f0f4ff, #faf0ff); border-radius: 12px; font-size: 0.9em;">
                    ${p.name} <span style="color: #6b7280;">(${chordDisplay})</span>
                </span>`;
            });
            patternHTML += '</div>';
        }
    } else {
        patternHTML = '<em style="color: #9ca3af;">No common patterns detected - possibly an original progression!</em>';
    }
    
    let styleHTML = '';
    if (analysis.styleProfile && analysis.styleProfile.percentages) {
        const sorted = Object.entries(analysis.styleProfile.percentages)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 3);
        
        sorted.forEach(([style, percent]) => {
            styleHTML += `
                <div style="margin: 5px 0;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
                        <span style="text-transform: capitalize;">${style}</span>
                        <span>${percent.toFixed(0)}%</span>
                    </div>
                    <div style="background: #e5e7eb; border-radius: 4px; height: 8px;">
                        <div style="background: linear-gradient(90deg, var(--primary), var(--secondary)); width: ${percent}%; height: 100%; border-radius: 4px;"></div>
                    </div>
                </div>`;
        });
    }
    
    grid.innerHTML = `
        <div style="grid-column: 1 / -1; padding: 20px; background: #f8f9fa; border-radius: 8px; margin-bottom: 15px;">
            <h4 style="color: var(--secondary); margin-bottom: 10px;">Chord Progression:</h4>
            <div style="font-size: 1.1em; color: #4b5563; font-family: 'Courier New', monospace; line-height: 1.6;">
                ${window.chordSequence.join(' → ')}
            </div>
        </div>
        
        <div style="grid-column: 1 / -1; padding: 20px; background: linear-gradient(135deg, #f0f4ff, #faf0ff); border-radius: 8px; margin-bottom: 15px;">
            <h4 style="color: var(--primary); margin-bottom: 10px;">Roman Numeral Analysis:</h4>
            <div style="font-size: 1.2em; color: #4b5563; font-family: 'Courier New', monospace; font-weight: 600;">
                ${analysis.romanNumerals.join(' → ')}
            </div>
        </div>
        
        <div class="analysis-card">
            <h4>Detected Key</h4>
            <div class="analysis-value">${analysis.key.key}</div>
            <div style="font-size: 0.9em; color: #6b7280;">
                ${analysis.key.mode} (${(analysis.key.confidence * 100).toFixed(0)}% confidence)
            </div>
        </div>
        
        <div class="analysis-card">
            <h4>Complexity</h4>
            <div class="analysis-value">${analysis.statistics.complexity.toFixed(1)}</div>
            <div style="font-size: 0.9em; color: #6b7280;">
                ${analysis.statistics.complexity < 2 ? 'Simple' : 
                  analysis.statistics.complexity < 3 ? 'Moderate' : 'Complex'}
            </div>
        </div>
        
        <div class="analysis-card">
            <h4>Harmonic Rhythm</h4>
            <div class="analysis-value">${(analysis.harmonicRhythm.repetitionRate * 100).toFixed(0)}%</div>
            <div style="font-size: 0.9em; color: #6b7280;">Repetition rate</div>
        </div>
        
        <div style="grid-column: 1 / -1; padding: 15px; background: white; border-radius: 8px; border: 2px solid #e5e7eb;">
            <h4 style="color: var(--secondary); margin-bottom: 10px;">Identified Patterns:</h4>
            ${patternHTML}
        </div>
        
        <div style="grid-column: 1 / -1; padding: 15px; background: white; border-radius: 8px; border: 2px solid #e5e7eb;">
            <h4 style="color: var(--secondary); margin-bottom: 10px;">Style Profile:</h4>
            ${styleHTML || '<em style="color: #9ca3af;">Analyzing style characteristics...</em>'}
        </div>
    `;
}

// Fallback basic analysis display
function displayBasicAnalysis() {
    const analysis = {
        key: detectKey(window.chordSequence),
        total: window.chordSequence.length,
        unique: [...new Set(window.chordSequence)].length,
        mostCommon: findMostCommon(window.chordSequence)
    };
    
    const grid = document.getElementById('analysisGrid');
    grid.innerHTML = `
        <div style="grid-column: 1 / -1; padding: 20px; background: #f8f9fa; border-radius: 8px; margin-bottom: 15px;">
            <h4 style="color: var(--secondary); margin-bottom: 10px;">Analyzing Progression:</h4>
            <div style="font-size: 1.1em; color: #4b5563; font-family: 'Courier New', monospace; line-height: 1.6;">
                ${window.chordSequence.join(' → ')}
            </div>
        </div>
        <div class="analysis-card">
            <h4>Detected Key</h4>
            <div class="analysis-value">${analysis.key}</div>
        </div>
        <div class="analysis-card">
            <h4>Total Chords</h4>
            <div class="analysis-value">${analysis.total}</div>
        </div>
        <div class="analysis-card">
            <h4>Unique Chords</h4>
            <div class="analysis-value">${analysis.unique}</div>
        </div>
        <div class="analysis-card">
            <h4>Most Common</h4>
            <div class="analysis-value">${analysis.mostCommon}</div>
        </div>
    `;
}

// Detect key (basic implementation)
function detectKey(chords) {
    const keys = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#', 'Db', 'Ab', 'Eb', 'Bb', 'F'];
    const scores = {};
    
    keys.forEach(key => {
        scores[key + ' major'] = 0;
        scores[key + ' minor'] = 0;
        
        chords.forEach(chord => {
            let chordRoot = '';
            const possibleRoots = ['C#', 'Db', 'D#', 'Eb', 'E#', 'Fb', 'F#', 'Gb', 'G#', 'Ab', 'A#', 'Bb', 'B#', 'Cb',
                                 'C', 'D', 'E', 'F', 'G', 'A', 'B'];
            
            for (const possibleRoot of possibleRoots) {
                if (chord.startsWith(possibleRoot)) {
                    chordRoot = possibleRoot;
                    break;
                }
            }
            
            if (chordRoot === key) {
                scores[key + ' major'] += 2;
            }
        });
    });
    
    let bestKey = 'C major';
    let bestScore = 0;
    
    for (const [key, score] of Object.entries(scores)) {
        if (score > bestScore) {
            bestScore = score;
            bestKey = key;
        }
    }
    
    return bestKey;
}

// Find most common chord
function findMostCommon(chords) {
    const counts = {};
    chords.forEach(chord => {
        counts[chord] = (counts[chord] || 0) + 1;
    });
    
    let maxCount = 0;
    let mostCommon = '';
    
    for (const [chord, count] of Object.entries(counts)) {
        if (count > maxCount) {
            maxCount = count;
            mostCommon = chord;
        }
    }
    
    return mostCommon || 'N/A';
}

// Generate sequences
function generateSequences() {
    if (window.chordSequence.length < 2) {
        alert('Please add and analyze chords first');
        return;
    }
    
    const length = parseInt(document.getElementById('genLength').value) || 8;
    const count = parseInt(document.getElementById('genCount').value) || 3;
    const container = document.getElementById('generatedList');
    container.innerHTML = '';
    
    for (let i = 0; i < count; i++) {
        const generated = generateMarkovSequence(window.chordSequence, length);
        container.innerHTML += `
            <div class="generated-sequence">
                <strong>Sequence ${i + 1}</strong>
                <div class="chord-sequence-text">${generated.join(' - ')}</div>
                <div class="controls-container">
                    <button class="control-btn use-btn primary" onclick="useGeneratedSequence(${JSON.stringify(generated).replace(/"/g, '&quot;')})" title="Load this sequence into the main player">▶ Use This Sequence</button>
                </div>
            </div>
        `;
    }
    
    document.getElementById('generatedSequences').classList.remove('hidden');
}

// Generate Markov sequence
function generateMarkovSequence(source, length) {
    const sequence = [];
    
    const transitions = {};
    for (let i = 0; i < source.length - 1; i++) {
        const current = source[i];
        const next = source[i + 1];
        
        if (!transitions[current]) {
            transitions[current] = [];
        }
        transitions[current].push(next);
    }
    
    let current = source[Math.floor(Math.random() * source.length)];
    sequence.push(current);
    
    for (let i = 1; i < length; i++) {
        if (transitions[current] && transitions[current].length > 0) {
            const options = transitions[current];
            current = options[Math.floor(Math.random() * options.length)];
        } else {
            current = source[Math.floor(Math.random() * source.length)];
        }
        sequence.push(current);
    }
    
    return sequence;
}

// Export functions to global scope
window.updateSequenceDisplay = updateSequenceDisplay;
window.addQuickChords = addQuickChords;
window.clearQuickInput = clearQuickInput;
window.clearSequence = clearSequence;
window.analyzeSequence = analyzeSequence;
window.generateSequences = generateSequences;


// Load generated sequence into main audio player and current sequence area
function useGeneratedSequence(chords) {
    console.log('Loading generated sequence into main player:', chords);
    
    try {
        // 1. Load into main chord sequence (Current Sequence area)
        if (window.chordSequence && Array.isArray(window.chordSequence)) {
            // Clear current sequence
            window.chordSequence.length = 0;
            // Add new chords
            chords.forEach(chord => {
                window.chordSequence.push(chord);
            });
            
            // Update sequence display
            if (typeof updateSequenceDisplay === 'function') {
                updateSequenceDisplay();
            }
        }
        
        // 2. Load into AudioUI's current sequence for playback
        if (window.audioUI) {
            window.audioUI.currentSequence = [...chords];
            
            // Update the visual sequence display in audio module
            if (typeof window.audioUI.onSequenceUpdate === 'function') {
                window.audioUI.onSequenceUpdate();
            } else {
                // Manually update visual sequence if method doesn't exist
                const visualSequence = document.getElementById('visualSequence');
                if (visualSequence) {
                    visualSequence.innerHTML = '';
                    chords.forEach((chord, index) => {
                        const div = document.createElement('div');
                        div.className = 'visual-chord';
                        div.textContent = chord;
                        div.onclick = (e) => {
                            e.stopPropagation();
                            if (window.audioUI.selectChord) {
                                window.audioUI.selectChord(index);
                            }
                        };
                        visualSequence.appendChild(div);
                    });
                }
            }
        }
        
        // 3. Update quick input field
        const quickInput = document.getElementById('quickInput');
        if (quickInput) {
            quickInput.value = chords.join(' ');
        }
        
        // 4. Show success notification
        const message = `Sequence loaded: ${chords.join(' - ')}`;
        let statusArea = document.querySelector('.status-message');
        if (!statusArea) {
            statusArea = document.createElement('div');
            statusArea.className = 'status-message';
            statusArea.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: var(--accent-color, #3b82f6);
                color: white;
                padding: 12px 20px;
                border-radius: 6px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.2);
                z-index: 1000;
                font-size: 14px;
                font-weight: 500;
                max-width: 300px;
                word-wrap: break-word;
            `;
            document.body.appendChild(statusArea);
        }
        
        statusArea.textContent = message;
        statusArea.style.display = 'block';
        statusArea.style.opacity = '1';
        
        // Hide after 3 seconds
        setTimeout(() => {
            if (statusArea) {
                statusArea.style.opacity = '0';
                statusArea.style.transition = 'opacity 0.3s ease-out';
                setTimeout(() => {
                    if (statusArea && statusArea.parentNode) {
                        statusArea.parentNode.removeChild(statusArea);
                    }
                }, 300);
            }
        }, 3000);
        
        console.log('Sequence successfully loaded into main player');
        
    } catch (error) {
        console.error('Error loading sequence:', error);
        alert('Unable to load sequence. Please try again.');
    }
}

// Export function for global access
window.useGeneratedSequence = useGeneratedSequence;