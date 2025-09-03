// Chord Builder Module

// Global state for current chord
window.currentChord = '';

// Build chord based on current tab
function buildChord() {
    const activeTab = document.querySelector('.tab-content.active').id;
    
    switch(activeTab) {
        case 'tertian':
            buildTertianChord();
            break;
        case 'polychord':
            buildPolychord();
            break;
        case 'nontertian':
            buildNontertianChord();
            break;
        case 'custom':
            buildCustomChord();
            break;
    }
}

// Build tertian chord
function buildTertianChord() {
    const root = document.getElementById('rootNote').value;
    const type = document.getElementById('chordType').value;
    const quality = document.getElementById('chordQuality').value;
    const suspended = document.getElementById('suspended').value;
    const useSlash = document.getElementById('useSlashBass').checked;
    const slashBass = document.getElementById('slashBass').value;
    
    let chordName = root;
    
    if (suspended !== 'none') {
        chordName += suspended;
    } else {
        if (quality === '7' || quality === '9' || quality === '11' || quality === '13') {
            const seventhType = document.getElementById('seventhType').value;
            
            if (type === 'major') {
                if (seventhType === 'dominant') {
                    chordName += quality;
                } else if (seventhType === 'major') {
                    chordName += 'maj' + quality;
                }
            } else if (type === 'minor') {
                chordName += 'm';
                if (seventhType === 'minor') {
                    chordName += quality;
                } else if (seventhType === 'minmaj') {
                    chordName += 'Maj' + quality;
                }
            } else if (type === 'diminished') {
                if (seventhType === 'dim') {
                    chordName += 'dim' + quality;
                } else if (seventhType === 'half') {
                    chordName += 'm' + quality + 'b5';
                }
            } else if (type === 'augmented') {
                chordName += 'aug';
                if (seventhType === 'aug') {
                    chordName += quality;
                } else if (seventhType === 'augmaj') {
                    chordName += 'Maj' + quality;
                }
            }
        } else if (quality === 'triad') {
            if (type === 'minor') {
                chordName += 'm';
            } else if (type === 'diminished') {
                chordName += 'dim';
            } else if (type === 'augmented') {
                chordName += 'aug';
            }
        }
    }
    
    if (document.getElementById('add2').checked) chordName += 'add2';
    if (document.getElementById('add4').checked) chordName += 'add4';
    if (document.getElementById('add6').checked) chordName += 'add6';
    
    if (document.getElementById('b5').checked) chordName += 'b5';
    if (document.getElementById('sharp5').checked) chordName += '#5';
    if (document.getElementById('b9').checked) chordName += 'b9';
    if (document.getElementById('sharp9').checked) chordName += '#9';
    if (document.getElementById('sharp11').checked) chordName += '#11';
    if (document.getElementById('b13').checked) chordName += 'b13';
    
    if (useSlash) {
        chordName += '/' + slashBass;
    }
    
    window.currentChord = chordName;
    displayChord(chordName);
}

// Build polychord with full options
function buildPolychord() {
    let lower = buildPolyStructure('Lower');
    let upper = buildPolyStructure('Upper');
    
    window.currentChord = lower + '|' + upper;
    // Calculate actual notes for both upper and lower structures
    const lowerNotes = window.getChordNotes(lower);
    const upperNotes = window.getChordNotes(upper);
    
    // Combine notes with separator
    const allNotes = [...lowerNotes, '|', ...upperNotes];
    
    displayChord(window.currentChord, allNotes);
}

// Helper function to build polychord structures
function buildPolyStructure(prefix) {
    const root = document.getElementById(`poly${prefix}Root`).value;
    const type = document.getElementById(`poly${prefix}Type`).value;
    const quality = document.getElementById(`poly${prefix}Quality`).value;
    const suspended = document.getElementById(`poly${prefix}Sus`).value;
    
    let chordName = root;
    
    if (suspended !== 'none') {
        chordName += suspended;
    } else {
        if (quality === '7' || quality === '9' || quality === '11' || quality === '13') {
            const seventhType = document.getElementById(`poly${prefix}SeventhType`).value;
            
            if (type === 'major') {
                if (seventhType === 'dominant') {
                    chordName += quality;
                } else if (seventhType === 'major') {
                    chordName += 'maj' + quality;
                }
            } else if (type === 'minor') {
                chordName += 'm';
                if (seventhType === 'minor') {
                    chordName += quality;
                } else if (seventhType === 'minmaj') {
                    chordName += 'Maj' + quality;
                }
            } else if (type === 'diminished') {
                if (seventhType === 'dim') {
                    chordName += 'dim' + quality;
                } else if (seventhType === 'half') {
                    chordName += 'm' + quality + 'b5';
                }
            } else if (type === 'augmented') {
                chordName += 'aug';
                if (seventhType === 'aug') {
                    chordName += quality;
                } else if (seventhType === 'augmaj') {
                    chordName += 'Maj' + quality;
                }
            }
        } else if (quality === 'triad') {
            if (type === 'minor') {
                chordName += 'm';
            } else if (type === 'diminished') {
                chordName += 'dim';
            } else if (type === 'augmented') {
                chordName += 'aug';
            }
        }
    }
    
    if (document.getElementById(`poly${prefix}Add2`).checked) chordName += 'add2';
    if (document.getElementById(`poly${prefix}Add4`).checked) chordName += 'add4';
    if (document.getElementById(`poly${prefix}Add6`).checked) chordName += 'add6';
    
    if (document.getElementById(`poly${prefix}B5`).checked) chordName += 'b5';
    if (document.getElementById(`poly${prefix}Sharp5`).checked) chordName += '#5';
    if (document.getElementById(`poly${prefix}B9`).checked) chordName += 'b9';
    if (document.getElementById(`poly${prefix}Sharp9`).checked) chordName += '#9';
    if (document.getElementById(`poly${prefix}Sharp11`).checked) chordName += '#11';
    if (document.getElementById(`poly${prefix}B13`).checked) chordName += 'b13';
    
    return chordName;
}

// Build non-tertian chord
function buildNontertianChord() {
    const root = document.getElementById('nontertianRoot').value;
    const type = document.getElementById('nontertianType').value;
    const numTones = document.getElementById('nontertianTones').value;
    
    const intervals = {
        'secundal-minor': 1,
        'secundal-major': 2,
        'quartal': 5,
        'quintal': 7,
        'septimal-minor': 10,
        'septimal-major': 11
    };
    
    const interval = intervals[type];
    const rootNum = window.noteToNumber[root];
    let notes = [root];
    let currentNum = rootNum;
    
    for (let i = 1; i < parseInt(numTones); i++) {
        currentNum = (currentNum + interval) % 12;
        notes.push(window.numberToNote[currentNum]);
    }
    
    window.currentChord = `${root}(${type})`;
    document.getElementById('builtChordName').textContent = window.currentChord;
    document.getElementById('builtChordNotes').textContent = 'Notes: ' + notes.join(' - ');
}

// Build custom chord
function buildCustomChord() {
    const noteSelects = document.querySelectorAll('.custom-note');
    const notes = [];
    
    noteSelects.forEach(select => {
        if (select.value) notes.push(select.value);
    });
    
    if (notes.length === 0) {
        alert('Please select at least one note');
        return;
    }
    
    const identified = window.identifyChord(notes);
    window.currentChord = identified || 'Custom: ' + notes.join('-');
    displayChord(window.currentChord, notes);
}

// Add custom note row
function addCustomNote() {
    const container = document.getElementById('customNotes');
    const newRow = document.createElement('div');
    newRow.className = 'custom-note-row';
    newRow.innerHTML = `
        <select class="custom-note">
            <option value="">--</option>
            <option value="C">C</option>
            <option value="C#">C#</option>
            <option value="Db">D♭</option>
            <option value="D">D</option>
            <option value="D#">D#</option>
            <option value="Eb">E♭</option>
            <option value="E">E</option>
            <option value="E#">E#</option>
            <option value="Fb">F♭</option>
            <option value="F">F</option>
            <option value="F#">F#</option>
            <option value="Gb">G♭</option>
            <option value="G">G</option>
            <option value="G#">G#</option>
            <option value="Ab">A♭</option>
            <option value="A">A</option>
            <option value="A#">A#</option>
            <option value="Bb">B♭</option>
            <option value="B">B</option>
            <option value="B#">B#</option>
            <option value="Cb">C♭</option>
        </select>
        <button class="btn btn-danger" onclick="this.parentElement.remove()">×</button>
    `;
    container.appendChild(newRow);
}

// Display chord
function displayChord(chordName, customNotes = null) {
    document.getElementById('builtChordName').textContent = chordName;
    
    if (customNotes) {
        document.getElementById('builtChordNotes').textContent = 'Notes: ' + customNotes.join(' - ');
    } else {
        const notes = window.getChordNotes(chordName);
        document.getElementById('builtChordNotes').textContent = 'Notes: ' + notes.join(' - ');
    }
}

// Add chord to sequence
function addToSequence() {
    if (!window.currentChord || window.currentChord === '--') {
        alert('Please build a chord first');
        return;
    }
    
    if (window.hoverState.activeDropzones.size > 0) {
        const indices = Array.from(window.hoverState.activeDropzones.keys()).sort((a, b) => b - a);
        
        indices.forEach(index => {
            window.chordSequence.splice(index, 0, window.currentChord);
        });
        
        window.hoverState.activeDropzones.clear();
        window.activeInsertionPoint = null;
    } else {
        window.chordSequence.push(window.currentChord);
    }
    
    window.updateSequenceDisplay();
    
    document.getElementById('builtChordName').textContent = 'Added: ' + window.currentChord;
}

// Export functions to global scope
window.buildChord = buildChord;
window.buildTertianChord = buildTertianChord;
window.buildPolychord = buildPolychord;
window.buildPolyStructure = buildPolyStructure;
window.buildNontertianChord = buildNontertianChord;
window.buildCustomChord = buildCustomChord;
window.addCustomNote = addCustomNote;
window.displayChord = displayChord;
window.addToSequence = addToSequence;