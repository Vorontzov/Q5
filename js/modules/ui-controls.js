// UI Controls Module

// Tab switching
function switchTab(tabName) {
    document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    event.target.classList.add('active');
    document.getElementById(tabName).classList.add('active');
}

// Toggle slash bass
function toggleSlashBass() {
    const checkbox = document.getElementById('useSlashBass');
    const group = document.getElementById('slashBassGroup');
    if (checkbox.checked) {
        group.classList.remove('hidden');
    } else {
        group.classList.add('hidden');
    }
}

// Toggle seventh type dropdowns with context-sensitive options
function toggleSeventhType() {
    const quality = document.getElementById('chordQuality').value;
    const group = document.getElementById('seventhTypeGroup');
    const chordType = document.getElementById('chordType').value;
    const seventhTypeSelect = document.getElementById('seventhType');
    
    if (quality === '7' || quality === '9' || quality === '11' || quality === '13') {
        group.classList.remove('hidden');
        
        seventhTypeSelect.innerHTML = '';
        
        if (chordType === 'major') {
            if (quality === '7') {
                seventhTypeSelect.innerHTML = `
                    <option value="dominant">Dominant 7</option>
                    <option value="major">Major 7</option>
                `;
            } else {
                seventhTypeSelect.innerHTML = `
                    <option value="dominant">Dominant ${quality}</option>
                    <option value="major">Major ${quality}</option>
                `;
            }
        } else if (chordType === 'minor') {
            if (quality === '7') {
                seventhTypeSelect.innerHTML = `
                    <option value="minor">Minor 7</option>
                    <option value="minmaj">Minor-Major 7</option>
                `;
            } else {
                seventhTypeSelect.innerHTML = `
                    <option value="minor">Minor ${quality}</option>
                    <option value="minmaj">Minor-Major ${quality}</option>
                `;
            }
        } else if (chordType === 'diminished') {
            if (quality === '7') {
                seventhTypeSelect.innerHTML = `
                    <option value="dim">Diminished 7</option>
                    <option value="half">Half-diminished 7</option>
                `;
            } else {
                seventhTypeSelect.innerHTML = `
                    <option value="dim">Diminished ${quality}</option>
                    <option value="half">Half-diminished ${quality}</option>
                `;
            }
        } else if (chordType === 'augmented') {
            if (quality === '7') {
                seventhTypeSelect.innerHTML = `
                    <option value="aug">Augmented 7</option>
                    <option value="augmaj">Augmented Major 7</option>
                `;
            } else {
                seventhTypeSelect.innerHTML = `
                    <option value="aug">Augmented ${quality}</option>
                    <option value="augmaj">Augmented Major ${quality}</option>
                `;
            }
        }
    } else {
        group.classList.add('hidden');
    }
}

function togglePolyLowerSeventhType() {
    const quality = document.getElementById('polyLowerQuality').value;
    const group = document.getElementById('polyLowerSeventhTypeGroup');
    const chordType = document.getElementById('polyLowerType').value;
    const seventhTypeSelect = document.getElementById('polyLowerSeventhType');
    
    if (quality === '7' || quality === '9' || quality === '11' || quality === '13') {
        group.classList.remove('hidden');
        
        seventhTypeSelect.innerHTML = '';
        
        if (chordType === 'major') {
            if (quality === '7') {
                seventhTypeSelect.innerHTML = `
                    <option value="dominant">Dominant 7</option>
                    <option value="major">Major 7</option>
                `;
            } else {
                seventhTypeSelect.innerHTML = `
                    <option value="dominant">Dominant ${quality}</option>
                    <option value="major">Major ${quality}</option>
                `;
            }
        } else if (chordType === 'minor') {
            if (quality === '7') {
                seventhTypeSelect.innerHTML = `
                    <option value="minor">Minor 7</option>
                    <option value="minmaj">Minor-Major 7</option>
                `;
            } else {
                seventhTypeSelect.innerHTML = `
                    <option value="minor">Minor ${quality}</option>
                    <option value="minmaj">Minor-Major ${quality}</option>
                `;
            }
        } else if (chordType === 'diminished') {
            if (quality === '7') {
                seventhTypeSelect.innerHTML = `
                    <option value="dim">Diminished 7</option>
                    <option value="half">Half-diminished 7</option>
                `;
            } else {
                seventhTypeSelect.innerHTML = `
                    <option value="dim">Diminished ${quality}</option>
                    <option value="half">Half-diminished ${quality}</option>
                `;
            }
        } else if (chordType === 'augmented') {
            if (quality === '7') {
                seventhTypeSelect.innerHTML = `
                    <option value="aug">Augmented 7</option>
                    <option value="augmaj">Augmented Major 7</option>
                `;
            } else {
                seventhTypeSelect.innerHTML = `
                    <option value="aug">Augmented ${quality}</option>
                    <option value="augmaj">Augmented Major ${quality}</option>
                `;
            }
        }
    } else {
        group.classList.add('hidden');
    }
}

function togglePolyUpperSeventhType() {
    const quality = document.getElementById('polyUpperQuality').value;
    const group = document.getElementById('polyUpperSeventhTypeGroup');
    const chordType = document.getElementById('polyUpperType').value;
    const seventhTypeSelect = document.getElementById('polyUpperSeventhType');
    
    if (quality === '7' || quality === '9' || quality === '11' || quality === '13') {
        group.classList.remove('hidden');
        
        seventhTypeSelect.innerHTML = '';
        
        if (chordType === 'major') {
            if (quality === '7') {
                seventhTypeSelect.innerHTML = `
                    <option value="dominant">Dominant 7</option>
                    <option value="major">Major 7</option>
                `;
            } else {
                seventhTypeSelect.innerHTML = `
                    <option value="dominant">Dominant ${quality}</option>
                    <option value="major">Major ${quality}</option>
                `;
            }
        } else if (chordType === 'minor') {
            if (quality === '7') {
                seventhTypeSelect.innerHTML = `
                    <option value="minor">Minor 7</option>
                    <option value="minmaj">Minor-Major 7</option>
                `;
            } else {
                seventhTypeSelect.innerHTML = `
                    <option value="minor">Minor ${quality}</option>
                    <option value="minmaj">Minor-Major ${quality}</option>
                `;
            }
        } else if (chordType === 'diminished') {
            if (quality === '7') {
                seventhTypeSelect.innerHTML = `
                    <option value="dim">Diminished 7</option>
                    <option value="half">Half-diminished 7</option>
                `;
            } else {
                seventhTypeSelect.innerHTML = `
                    <option value="dim">Diminished ${quality}</option>
                    <option value="half">Half-diminished ${quality}</option>
                `;
            }
        } else if (chordType === 'augmented') {
            if (quality === '7') {
                seventhTypeSelect.innerHTML = `
                    <option value="aug">Augmented 7</option>
                    <option value="augmaj">Augmented Major 7</option>
                `;
            } else {
                seventhTypeSelect.innerHTML = `
                    <option value="aug">Augmented ${quality}</option>
                    <option value="augmaj">Augmented Major ${quality}</option>
                `;
            }
        }
    } else {
        group.classList.add('hidden');
    }
}

// Export functions to global scope
window.switchTab = switchTab;
window.toggleSlashBass = toggleSlashBass;
window.toggleSeventhType = toggleSeventhType;
window.togglePolyLowerSeventhType = togglePolyLowerSeventhType;
window.togglePolyUpperSeventhType = togglePolyUpperSeventhType;

// Add event listeners for chord builder controls (legacy compatibility)
function attachEventListeners() {
    console.log('🔧 Attaching legacy UI control event listeners...');
    
    // Main chord controls
    const chordType = document.getElementById('chordType');
    const chordQuality = document.getElementById('chordQuality');
    
    if (chordType) {
        chordType.addEventListener('change', function(e) {
            console.log('🔥 chordType changed! Value:', e.target.value);
            
            // Use the same debug function for chord type changes
            const debugToggleSeventhType = function() {
                console.log('🔍 DEBUG toggleSeventhType: Starting...');
                
                const qualityElement = document.getElementById('chordQuality');
                const groupElement = document.getElementById('seventhTypeGroup');
                const chordTypeElement = document.getElementById('chordType');
                const seventhTypeElement = document.getElementById('seventhType');
                
                console.log('🔍 Elements found:', {
                    quality: !!qualityElement,
                    group: !!groupElement,
                    chordType: !!chordTypeElement,
                    seventhType: !!seventhTypeElement
                });
                
                if (!qualityElement || !groupElement || !chordTypeElement || !seventhTypeElement) {
                    console.error('❌ Missing required elements for toggleSeventhType');
                    return;
                }
                
                const quality = qualityElement.value;
                const chordType = chordTypeElement.value;
                
                console.log('🔍 Values:', { quality, chordType });
                console.log('🔍 Group element before:', groupElement.className);
                
                if (quality === '7' || quality === '9' || quality === '11' || quality === '13') {
                    console.log('✅ Quality matches - removing hidden class');
                    groupElement.classList.remove('hidden');
                    console.log('🔍 Group element after remove:', groupElement.className);
                    
                    // Clear existing options
                    seventhTypeElement.innerHTML = '';
                    
                    // Add contextual options based on chord type
                    if (chordType === 'major') {
                        if (quality === '7') {
                            seventhTypeElement.innerHTML = `
                                <option value="dominant">Dominant 7</option>
                                <option value="major">Major 7</option>
                            `;
                            console.log('✅ Added Major 7th options');
                        } else {
                            seventhTypeElement.innerHTML = `
                                <option value="dominant">Dominant ${quality}</option>
                                <option value="major">Major ${quality}</option>
                            `;
                            console.log('✅ Added Major extended options');
                        }
                    } else if (chordType === 'minor') {
                        seventhTypeElement.innerHTML = `
                            <option value="minor">Minor ${quality}</option>
                            <option value="minmaj">Minor-Major ${quality}</option>
                        `;
                        console.log('✅ Added Minor options for', chordType, quality);
                    } else if (chordType === 'diminished') {
                        seventhTypeElement.innerHTML = `
                            <option value="dim">Diminished ${quality}</option>
                            <option value="half">Half-diminished ${quality}</option>
                        `;
                        console.log('✅ Added Diminished options');
                    } else if (chordType === 'augmented') {
                        seventhTypeElement.innerHTML = `
                            <option value="aug">Augmented ${quality}</option>
                            <option value="augmaj">Augmented Major ${quality}</option>
                        `;
                        console.log('✅ Added Augmented options');
                    } else {
                        // Default options
                        seventhTypeElement.innerHTML = `
                            <option value="dominant">Dominant ${quality}</option>
                            <option value="major">Major ${quality}</option>
                        `;
                        console.log('✅ Added default options for', chordType);
                    }
                    
                } else {
                    console.log('❌ Quality does not match - adding hidden class');
                    groupElement.classList.add('hidden');
                    console.log('🔍 Group element after add:', groupElement.className);
                }
                
                console.log('✅ DEBUG toggleSeventhType completed');
            };
            
            debugToggleSeventhType();
        });
        console.log('✓ chordType event listener attached');
    }
    if (chordQuality) {
        chordQuality.addEventListener('change', function(e) {
            console.log('🔥 chordQuality changed! Value:', e.target.value);
            
            // Debug function with detailed logging
            const debugToggleSeventhType = function() {
                console.log('🔍 DEBUG toggleSeventhType: Starting...');
                
                const qualityElement = document.getElementById('chordQuality');
                const groupElement = document.getElementById('seventhTypeGroup');
                const chordTypeElement = document.getElementById('chordType');
                const seventhTypeElement = document.getElementById('seventhType');
                
                console.log('🔍 Elements found:', {
                    quality: !!qualityElement,
                    group: !!groupElement,
                    chordType: !!chordTypeElement,
                    seventhType: !!seventhTypeElement
                });
                
                if (!qualityElement || !groupElement || !chordTypeElement || !seventhTypeElement) {
                    console.error('❌ Missing required elements for toggleSeventhType');
                    return;
                }
                
                const quality = qualityElement.value;
                const chordType = chordTypeElement.value;
                
                console.log('🔍 Values:', { quality, chordType });
                console.log('🔍 Group element before:', groupElement.className);
                
                if (quality === '7' || quality === '9' || quality === '11' || quality === '13') {
                    console.log('✅ Quality matches - removing hidden class');
                    groupElement.classList.remove('hidden');
                    console.log('🔍 Group element after remove:', groupElement.className);
                    
                    // Clear existing options
                    seventhTypeElement.innerHTML = '';
                    
                    // Add contextual options
                    if (chordType === 'major') {
                        if (quality === '7') {
                            seventhTypeElement.innerHTML = `
                                <option value="dominant">Dominant 7</option>
                                <option value="major">Major 7</option>
                            `;
                            console.log('✅ Added Major 7th options');
                        } else {
                            seventhTypeElement.innerHTML = `
                                <option value="dominant">Dominant ${quality}</option>
                                <option value="major">Major ${quality}</option>
                            `;
                            console.log('✅ Added Major extended options');
                        }
                    } else if (chordType === 'minor') {
                        seventhTypeElement.innerHTML = `
                            <option value="minor">Minor ${quality}</option>
                            <option value="minmaj">Minor-Major ${quality}</option>
                        `;
                        console.log('✅ Added Minor options');
                    } else {
                        // Default options
                        seventhTypeElement.innerHTML = `
                            <option value="dominant">Dominant ${quality}</option>
                            <option value="major">Major ${quality}</option>
                        `;
                        console.log('✅ Added default options');
                    }
                    
                } else {
                    console.log('❌ Quality does not match - adding hidden class');
                    groupElement.classList.add('hidden');
                    console.log('🔍 Group element after add:', groupElement.className);
                }
                
                console.log('✅ DEBUG toggleSeventhType completed');
            };
            
            debugToggleSeventhType();
        });
        console.log('✓ chordQuality event listener attached');
    }
    
    // Polychord lower structure controls
    const polyLowerType = document.getElementById('polyLowerType');
    const polyLowerQuality = document.getElementById('polyLowerQuality');
    
    if (polyLowerType) {
        polyLowerType.addEventListener('change', togglePolyLowerSeventhType);
        console.log('✓ polyLowerType event listener attached');
    }
    if (polyLowerQuality) {
        polyLowerQuality.addEventListener('change', togglePolyLowerSeventhType);
        console.log('✓ polyLowerQuality event listener attached');
    }
    
    // Polychord upper structure controls  
    const polyUpperType = document.getElementById('polyUpperType');
    const polyUpperQuality = document.getElementById('polyUpperQuality');
    
    if (polyUpperType) {
        polyUpperType.addEventListener('change', togglePolyUpperSeventhType);
        console.log('✓ polyUpperType event listener attached');
    }
    if (polyUpperQuality) {
        polyUpperQuality.addEventListener('change', togglePolyUpperSeventhType);
        console.log('✓ polyUpperQuality event listener attached');
    }
    
    // Slash bass toggle
    const useSlashBass = document.getElementById('useSlashBass');
    if (useSlashBass) {
        useSlashBass.addEventListener('change', toggleSlashBass);
        console.log('✓ useSlashBass event listener attached');
    }
    
    console.log('✅ Legacy UI Controls event listeners attached successfully');
}

// Try both immediate execution and DOMContentLoaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attachEventListeners);
} else {
    // DOM already loaded
    attachEventListeners();
}