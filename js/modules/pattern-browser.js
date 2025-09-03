// Pattern Browser Module
// Provides UI for exploring the pattern database and suggestions

// Initialize pattern browser
function initPatternBrowser() {
    createPatternBrowserUI();
    loadPatternCategories();
}

// Create the pattern browser UI section
function createPatternBrowserUI() {
    // Find the analysis module and add pattern browser after it
    const analysisModule = document.querySelector('.module:nth-of-type(2)');
    
    const patternBrowserHTML = `
        <div class="module" id="patternBrowserModule">
            <h2 class="module-title">📚 Pattern Browser & Suggestions</h2>
            
            <!-- Pattern Suggestions -->
            <div id="patternSuggestions" class="pattern-suggestions hidden">
                <h3 class="section-header">🎯 Suggested Next Chords</h3>
                <div id="suggestionsList" class="suggestions-list"></div>
            </div>
            
            <!-- Pattern Browser -->
            <div class="pattern-browser-container">
                <div class="browser-controls">
                    <div class="form-group">
                        <label>Category:</label>
                        <select id="patternCategory" onchange="updatePatternSubcategory()">
                            <option value="">All Categories</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label>Subcategory:</label>
                        <select id="patternSubcategory" onchange="displayPatterns()">
                            <option value="">All Subcategories</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label>Filter by:</label>
                        <input type="text" id="patternFilter" placeholder="Search patterns..." onkeyup="displayPatterns()">
                    </div>
                </div>
                
                <div id="patternList" class="pattern-list"></div>
                
                <div id="selectedPattern" class="selected-pattern hidden">
                    <h3>Selected Pattern</h3>
                    <div class="pattern-details">
                        <div class="pattern-name"></div>
                        <div class="pattern-sequence"></div>
                        <div class="pattern-metadata"></div>
                    </div>
                    <div class="btn-group">
                        <button class="btn btn-primary" onclick="previewPattern()">Preview in Key</button>
                        <button class="btn btn-success" onclick="addPatternToSequence()">Add to Sequence</button>
                        <button class="btn btn-secondary" onclick="replaceSequenceWithPattern()">Replace Sequence</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    analysisModule.insertAdjacentHTML('afterend', patternBrowserHTML);
    
    // Add styles for pattern browser
    addPatternBrowserStyles();
}

// Add CSS styles for pattern browser
function addPatternBrowserStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .pattern-browser-container {
            margin-top: 20px;
        }
        
        .browser-controls {
            display: grid;
            grid-template-columns: 1fr 1fr 1fr;
            gap: 15px;
            margin-bottom: 20px;
        }
        
        .pattern-list {
            max-height: 400px;
            overflow-y: auto;
            border: 2px solid #e5e7eb;
            border-radius: 8px;
            padding: 15px;
            background: #f8f9fa;
        }
        
        .pattern-item {
            padding: 12px;
            margin: 8px 0;
            background: white;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.2s;
            border: 2px solid transparent;
        }
        
        .pattern-item:hover {
            border-color: var(--primary);
            transform: translateX(5px);
            box-shadow: 0 2px 8px rgba(102, 126, 234, 0.2);
        }
        
        .pattern-item.selected {
            background: linear-gradient(135deg, #f0f4ff, #faf0ff);
            border-color: var(--primary);
        }
        
        .pattern-item-name {
            font-weight: 600;
            color: var(--primary);
            margin-bottom: 5px;
        }
        
        .pattern-item-sequence {
            font-family: 'Courier New', monospace;
            color: #6b7280;
            font-size: 0.9em;
        }
        
        .pattern-item-tags {
            margin-top: 5px;
        }
        
        .pattern-tag {
            display: inline-block;
            padding: 2px 8px;
            margin: 2px;
            background: #e5e7eb;
            border-radius: 12px;
            font-size: 0.8em;
            color: #4b5563;
        }
        
        .selected-pattern {
            margin-top: 20px;
            padding: 20px;
            background: linear-gradient(135deg, #f0f4ff, #faf0ff);
            border-radius: 10px;
            border: 2px solid var(--primary);
        }
        
        .pattern-details {
            margin: 15px 0;
        }
        
        .pattern-name {
            font-size: 1.4em;
            font-weight: bold;
            color: var(--primary);
            margin-bottom: 10px;
        }
        
        .pattern-sequence {
            font-family: 'Courier New', monospace;
            font-size: 1.1em;
            color: #374151;
            padding: 10px;
            background: white;
            border-radius: 6px;
            margin: 10px 0;
        }
        
        .pattern-metadata {
            color: #6b7280;
            font-size: 0.9em;
        }
        
        .pattern-suggestions {
            padding: 20px;
            background: #f0fff4;
            border-radius: 10px;
            border: 2px solid var(--success);
            margin-bottom: 20px;
        }
        
        .suggestions-list {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            margin-top: 15px;
        }
        
        .suggestion-item {
            padding: 10px 15px;
            background: white;
            border: 2px solid var(--success);
            border-radius: 20px;
            cursor: pointer;
            transition: all 0.2s;
        }
        
        .suggestion-item:hover {
            background: var(--success);
            color: white;
            transform: scale(1.05);
        }
        
        .suggestion-chord {
            font-weight: 600;
            font-size: 1.1em;
        }
        
        .suggestion-pattern {
            font-size: 0.8em;
            color: #6b7280;
            margin-top: 3px;
        }
        
        .suggestion-item:hover .suggestion-pattern {
            color: rgba(255, 255, 255, 0.9);
        }
        
        @media (max-width: 768px) {
            .browser-controls {
                grid-template-columns: 1fr;
            }
        }
    `;
    document.head.appendChild(style);
}

// Load pattern categories from database
function loadPatternCategories() {
    const categorySelect = document.getElementById('patternCategory');
    // Define the intended categories (original + Beatles)
    const intendedCategories = [
        'cadences', 'circleOfFifths', 'modal', 'classical', 'jazz', 'popRock', 
        'blues', 'gospel', 'rnb', 'metal', 'chromatic', 'filmScoring', 'world', 'beatles'
    ];
    
    // Get available categories and filter to only intended ones
    const legacyCategories = Object.keys(window.progressionDatabase || {});
    const modernCategories = window.patternIndex ? window.patternIndex.getCategories().filter(cat => !cat.startsWith('legacy.')) : [];
    const allAvailable = [...new Set([...legacyCategories, ...modernCategories])];
    const categories = intendedCategories.filter(cat => allAvailable.includes(cat));
    
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        // Special formatting for specific categories
        if (category === 'beatles') {
            option.textContent = 'The Beatles';
        } else if (category === 'popRock') {
            option.textContent = 'Pop Rock';
        } else if (category === 'circleOfFifths') {
            option.textContent = 'Circle Of Fifths';
        } else if (category === 'filmScoring') {
            option.textContent = 'Film Scoring';
        } else if (category === 'rnb') {
            option.textContent = 'R&B';
        } else {
            option.textContent = category.charAt(0).toUpperCase() + category.slice(1);
        }
        categorySelect.appendChild(option);
    });
}

// Update subcategory dropdown based on selected category
function updatePatternSubcategory() {
    const category = document.getElementById('patternCategory').value;
    const subcategorySelect = document.getElementById('patternSubcategory');
    
    subcategorySelect.innerHTML = '<option value="">All Subcategories</option>';
    
    // Handle modern pattern categories (like Beatles)
    if (category && window.patternIndex && window.patternIndex.getCategories().includes(category)) {
        const patterns = window.patternIndex.getPatternsByCategory(category);
        const subcategories = [...new Set(patterns.map(p => p.subcategory).filter(Boolean))];
        
        subcategories.forEach(subcategory => {
            const option = document.createElement('option');
            option.value = subcategory;
            // Format subcategory names nicely
            option.textContent = subcategory.charAt(0).toUpperCase() + subcategory.slice(1)
                .replace(/([A-Z])/g, ' $1')
                .replace(/_/g, ' ');
            subcategorySelect.appendChild(option);
        });
    }
    // Handle legacy pattern categories  
    else if (category && window.progressionDatabase && window.progressionDatabase[category]) {
        const subcategories = Object.keys(window.progressionDatabase[category]);
        
        subcategories.forEach(subcategory => {
            const option = document.createElement('option');
            option.value = subcategory;
            option.textContent = subcategory.charAt(0).toUpperCase() + subcategory.slice(1).replace(/_/g, ' ');
            subcategorySelect.appendChild(option);
        });
    }
    
    displayPatterns();
}

// Display patterns based on filters
function displayPatterns() {
    const category = document.getElementById('patternCategory').value;
    const subcategory = document.getElementById('patternSubcategory').value;
    const filter = document.getElementById('patternFilter').value.toLowerCase();
    const patternList = document.getElementById('patternList');
    
    let patterns = [];
    
    // First, get patterns from modern pattern index (Beatles and other modern patterns)
    if (window.patternIndex) {
        if (category && window.patternIndex.getCategories().includes(category)) {
            // Get patterns from modern system for specific category (like Beatles)
            let modernPatterns = window.patternIndex.getPatternsByCategory(category);
            
            // Filter by subcategory if one is selected
            if (subcategory) {
                modernPatterns = modernPatterns.filter(p => p.subcategory === subcategory);
            }
            
            patterns.push(...modernPatterns.map(p => ({
                name: p.name || 'Unnamed Pattern',
                pattern: p.pattern || [],
                category: p.category,
                subcategory: p.subcategory,
                description: p.description || '',
                examples: p.examples || [],
                style: p.style,
                era: p.era,
                song: p.song,
                chapter: p.chapter
            })));
        } else if (!category) {
            // Get all patterns from modern system if no category selected
            const allModernPatterns = window.patternIndex.getAllPatterns();
            patterns.push(...allModernPatterns.map(p => ({
                name: p.name || 'Unnamed Pattern',
                pattern: p.pattern || [],
                category: p.category,
                subcategory: p.subcategory,
                description: p.description || '',
                examples: p.examples || [],
                style: p.style,
                era: p.era,
                song: p.song,
                chapter: p.chapter
            })));
        }
    }
    
    // Also collect patterns from legacy system (for backwards compatibility)
    if (category && window.progressionDatabase && window.progressionDatabase[category]) {
        if (subcategory && window.progressionDatabase[category][subcategory]) {
            patterns.push(...window.progressionDatabase[category][subcategory]);
        } else {
            Object.values(window.progressionDatabase[category]).forEach(subcat => {
                if (Array.isArray(subcat)) {
                    patterns.push(...subcat);
                }
            });
        }
    } else if (!category && window.progressionDatabase) {
        // Get all legacy patterns if no category selected
        Object.values(window.progressionDatabase).forEach(cat => {
            Object.values(cat).forEach(subcat => {
                if (Array.isArray(subcat)) {
                    patterns.push(...subcat);
                }
            });
        });
    }
    
    // Apply text filter
    if (filter) {
        patterns = patterns.filter(p => 
            p.name.toLowerCase().includes(filter) ||
            p.pattern.join(' ').toLowerCase().includes(filter) ||
            (p.style && p.style.toLowerCase().includes(filter)) ||
            (p.era && p.era.toLowerCase().includes(filter)) ||
            (p.song && p.song.toLowerCase().includes(filter))
        );
    }
    
    // Display patterns
    patternList.innerHTML = '';
    
    if (patterns.length === 0) {
        patternList.innerHTML = '<p style="text-align: center; color: #9ca3af;">No patterns found</p>';
        return;
    }
    
    patterns.forEach((pattern, index) => {
        const patternItem = document.createElement('div');
        patternItem.className = 'pattern-item';
        patternItem.dataset.patternIndex = index;
        
        let tags = '';
        if (pattern.style) tags += `<span class="pattern-tag">${pattern.style}</span>`;
        if (pattern.era) tags += `<span class="pattern-tag">${pattern.era}</span>`;
        if (pattern.period) tags += `<span class="pattern-tag">${pattern.period}</span>`;
        if (pattern.mood) tags += `<span class="pattern-tag">${pattern.mood}</span>`;
        if (pattern.song) tags += `<span class="pattern-tag">♪ ${pattern.song}</span>`;
        
        patternItem.innerHTML = `
            <div class="pattern-item-name">${pattern.name}</div>
            <div class="pattern-item-sequence">${pattern.pattern.join(' - ')}</div>
            ${tags ? `<div class="pattern-item-tags">${tags}</div>` : ''}
        `;
        
        patternItem.onclick = () => selectPattern(pattern);
        patternList.appendChild(patternItem);
    });
}

// Select a pattern for preview/use
let selectedPattern = null;

function selectPattern(pattern) {
    selectedPattern = pattern;
    
    // Update UI
    document.querySelectorAll('.pattern-item').forEach(item => {
        item.classList.remove('selected');
    });
    
    event.currentTarget.classList.add('selected');
    
    const selectedDiv = document.getElementById('selectedPattern');
    selectedDiv.classList.remove('hidden');
    
    selectedDiv.querySelector('.pattern-name').textContent = pattern.name;
    selectedDiv.querySelector('.pattern-sequence').textContent = pattern.pattern.join(' → ');
    
    let metadata = `Category: ${pattern.category}`;
    if (pattern.style) metadata += ` | Style: ${pattern.style}`;
    if (pattern.era) metadata += ` | Era: ${pattern.era}`;
    if (pattern.mood) metadata += ` | Mood: ${pattern.mood}`;
    
    selectedDiv.querySelector('.pattern-metadata').textContent = metadata;
}

// Preview pattern in a specific key
function previewPattern() {
    if (!selectedPattern) return;
    
    const key = prompt('Enter key (e.g., C, Am, G, Dm):', 'C');
    if (!key) return;
    
    const transposed = window.transposePattern(selectedPattern.pattern, key);
    
    alert(`${selectedPattern.name} in ${key}:\n\n${transposed.join(' - ')}`);
}

// Add pattern to current sequence
function addPatternToSequence() {
    if (!selectedPattern) return;
    
    const key = prompt('Enter key to transpose to (e.g., C, Am, G, Dm):', 'C');
    if (!key) return;
    
    const transposed = window.transposePattern(selectedPattern.pattern, key);
    
    transposed.forEach(chord => {
        window.chordSequence.push(chord);
    });
    
    window.updateSequenceDisplay();
    
    alert(`Added "${selectedPattern.name}" to your sequence in key of ${key}`);
}

// Replace current sequence with pattern
function replaceSequenceWithPattern() {
    if (!selectedPattern) return;
    
    if (window.chordSequence.length > 0) {
        if (!confirm('This will replace your current sequence. Continue?')) return;
    }
    
    const key = prompt('Enter key (e.g., C, Am, G, Dm):', 'C');
    if (!key) return;
    
    const transposed = window.transposePattern(selectedPattern.pattern, key);
    
    window.chordSequence = transposed;
    window.updateSequenceDisplay();
    
    alert(`Replaced sequence with "${selectedPattern.name}" in key of ${key}`);
}

// Update pattern suggestions based on current sequence
function updatePatternSuggestions() {
    // Check if the suggestions element exists
    const suggestionsDiv = document.getElementById('patternSuggestions');
    if (!suggestionsDiv) {
        console.warn('Pattern suggestions div not found');
        return;
    }
    
    // Check if we have a sequence to work with
    if (!window.chordSequence || window.chordSequence.length < 2) {
        suggestionsDiv.classList.add('hidden');
        return;
    }
    
    const suggestions = window.getPatternSuggestions(window.chordSequence, 8);
    
    if (suggestions.length === 0) {
        suggestionsDiv.classList.add('hidden');
        return;
    }
    
    const suggestionsList = document.getElementById('suggestionsList');
    if (!suggestionsList) {
        console.warn('Suggestions list element not found');
        return;
    }
    
    suggestionsDiv.classList.remove('hidden');
    suggestionsList.innerHTML = '';
    
    suggestions.forEach(suggestion => {
        const nextChord = suggestion.nextChords[0];
        if (!nextChord) return;
        
        const suggestionItem = document.createElement('div');
        suggestionItem.className = 'suggestion-item';
        suggestionItem.innerHTML = `
            <div class="suggestion-chord">${nextChord}</div>
            <div class="suggestion-pattern">${suggestion.pattern.name}</div>
        `;
        
        suggestionItem.onclick = () => {
            window.chordSequence.push(nextChord);
            window.updateSequenceDisplay();
            updatePatternSuggestions();
        };
        
        suggestionsList.appendChild(suggestionItem);
    });
}

// Auto-detect patterns in current sequence
function detectPatternsInSequence() {
    if (window.chordSequence.length < 2) return [];
    
    return window.findPattern(window.chordSequence, 0.8);
}

// Export functions
window.initPatternBrowser = initPatternBrowser;
window.updatePatternSubcategory = updatePatternSubcategory;
window.displayPatterns = displayPatterns;
window.selectPattern = selectPattern;
window.previewPattern = previewPattern;
window.addPatternToSequence = addPatternToSequence;
window.replaceSequenceWithPattern = replaceSequenceWithPattern;
window.updatePatternSuggestions = updatePatternSuggestions;
window.detectPatternsInSequence = detectPatternsInSequence;