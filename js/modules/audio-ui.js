// Audio UI Module with Full Instrument Catalog and Effects Controls
// Save as: js/modules/audio-ui.js

class AudioUI {
    constructor() {
        console.log('AudioUI: Initializing...');
        
        this.audioEngine = new AudioEngine();
        this.currentSequence = [];
        this.selectedChordIndex = null;
        this.isPlaying = false;
        this.currentCategory = 'Keyboards';
        this.favoriteInstruments = JSON.parse(localStorage.getItem('favoriteInstruments') || '[]');
        this.advancedControlsExpanded = false;
        this.currentPreset = 'neutral';
        this.basePreset = 'neutral';
        this.customPresets = JSON.parse(localStorage.getItem('customAudioPresets') || '{}');
        
        this.createAudioControls();
        this.createDurationEditor();
        this.updateCustomPresetDropdown();
        
        console.log('AudioUI: Ready');
    }
    
    createAudioControls() {
        // Find insertion point
        const generationModule = document.querySelector('.module:last-of-type');
        if (!generationModule) {
            console.error('AudioUI: Cannot find insertion point');
            return;
        }
        
        const audioControlsHTML = `
            <div class="module" id="audioModule">
                <h2 class="module-title">🎹 Professional Audio System</h2>
                
                <!-- Instrument Selection -->
                <div class="instrument-selector">
                    <h3 class="section-header">🎼 Instrument Library</h3>
                    
                    <!-- Search and Favorites -->
                    <div class="instrument-controls">
                        <input type="text" id="instrumentSearch" placeholder="🔍 Search instruments..." 
                               oninput="window.audioUI.searchInstruments(this.value)">
                        <button class="btn btn-secondary" onclick="window.audioUI.showFavorites()">
                            ⭐ Favorites
                        </button>
                    </div>
                    
                    <!-- Category Tabs -->
                    <div class="category-tabs" id="categoryTabs">
                        <!-- Will be populated dynamically -->
                    </div>
                    
                    <!-- Instruments Grid -->
                    <div class="instruments-container">
                        <div class="instrument-grid" id="instrumentGrid">
                            <!-- Will be populated dynamically -->
                        </div>
                        <div class="loading-indicator hidden" id="instrumentLoading">
                            <div class="spinner"></div>
                            <span>Loading instrument...</span>
                        </div>
                    </div>
                </div>
                
                <!-- Visual Sequence Display -->
                <div class="sequence-visualizer">
                    <h3 class="section-header">Chord Sequence</h3>
                    <div class="visual-sequence" id="visualSequence">
                        <p style="color: #9ca3af; text-align: center;">No sequence loaded</p>
                    </div>
                </div>
                
                <!-- Playback Controls -->
                <div class="audio-controls">
                    <h3 class="section-header">Playback Controls</h3>
                    <div class="control-row">
                        <button class="btn btn-success" id="playBtn" onclick="window.audioUI.playSequence()">
                            ▶ Play
                        </button>
                        <button class="btn btn-secondary" id="pauseBtn" onclick="window.audioUI.pausePlayback()" disabled>
                            ⏸ Pause
                        </button>
                        <button class="btn btn-danger" id="stopBtn" onclick="window.audioUI.stopPlayback()" disabled>
                            ■ Stop
                        </button>
                        <button class="btn btn-primary" onclick="window.audioUI.playSelectedChord()">
                            Play Selected
                        </button>
                    </div>
                    
                    <div class="control-row">
                        <div class="form-group inline">
                            <label>Tempo:</label>
                            <input type="number" id="tempoInput" value="120" min="60" max="200" 
                                   onchange="window.audioUI.updateTempo()">
                            <span>BPM</span>
                        </div>
                        
                        <div class="form-group inline">
                            <label>Voice Leading:</label>
                            <select id="voicingStyle" onchange="window.audioUI.updateVoicingStyle()">
                                <option value="smooth">Smooth</option>
                                <option value="close">Close Position</option>
                                <option value="spread">Spread</option>
                                <option value="drop2">Drop 2</option>
                            </select>
                        </div>
                    </div>
                </div>
                
                <!-- Audio Effects Controls -->
                <div class="effects-section">
                    <h3 class="section-header">🎛️ Audio Effects</h3>
                    
                    <!-- Effect Presets (Now in Basic Controls) -->
                    <div class="effect-presets-section">
                        <h4 class="effect-group-title">📦 Effect Presets</h4>
                        <p style="font-size: 12px; color: #6b7280; margin: 5px 0 10px 0;">Quick presets for common audio scenarios</p>
                        <div class="preset-buttons">
                            <button class="btn btn-secondary" onclick="window.audioUI.loadPreset('neutral')">Neutral</button>
                            <button class="btn btn-secondary" onclick="window.audioUI.loadPreset('clean')">Clean</button>
                            <button class="btn btn-secondary" onclick="window.audioUI.loadPreset('warm')">Warm</button>
                            <button class="btn btn-secondary" onclick="window.audioUI.loadPreset('bright')">Bright</button>
                            <button class="btn btn-secondary" onclick="window.audioUI.loadPreset('concert')">Concert Hall</button>
                            <button class="btn btn-secondary" onclick="window.audioUI.loadPreset('studio')">Studio</button>
                            <button class="btn btn-secondary" onclick="window.audioUI.loadPreset('vintage')">Vintage</button>
                        </div>
                        
                        <!-- Current Preset Status -->
                        <div class="preset-status">
                            <span class="status-label">Current:</span>
                            <span class="status-value" id="presetStatus">Neutral</span>
                        </div>
                        
                        <!-- Custom Preset Controls -->
                        <div class="custom-preset-controls">
                            <button class="btn btn-primary btn-small" onclick="window.audioUI.saveCustomPreset()">
                                💾 Save as Custom
                            </button>
                            <select id="customPresetSelect" onchange="window.audioUI.loadCustomPreset(this.value)">
                                <option value="">My Presets...</option>
                            </select>
                            <button class="btn btn-danger btn-small" onclick="window.audioUI.deleteCustomPreset()" id="deletePresetBtn" style="display: none;">
                                🗑️
                            </button>
                        </div>
                    </div>
                    
                    <!-- Basic Controls (Always Visible) -->
                    <div class="basic-effects">
                        <div class="control-row">
                            <div class="form-group inline">
                                <label>Master Volume:</label>
                                <input type="range" id="volumeSlider" min="0" max="100" value="70" 
                                       oninput="window.audioUI.updateVolume(this.value)">
                                <span id="volumeValue">70%</span>
                            </div>
                            
                            <div class="form-group inline">
                                <label>Reverb:</label>
                                <input type="range" id="reverbSlider" min="0" max="100" value="30" 
                                       oninput="window.audioUI.updateReverb(this.value)">
                                <span id="reverbValue">30%</span>
                            </div>
                        </div>
                        
                        <div class="control-row">
                            <div class="form-group inline">
                                <label>Bass:</label>
                                <input type="range" id="bassSlider" min="-12" max="12" value="0" step="0.5"
                                       oninput="window.audioUI.updateEQ('bass', this.value)">
                                <span id="bassValue">0 dB</span>
                            </div>
                            
                            <div class="form-group inline">
                                <label>Mid:</label>
                                <input type="range" id="midSlider" min="-12" max="12" value="0" step="0.5"
                                       oninput="window.audioUI.updateEQ('mid', this.value)">
                                <span id="midValue">0 dB</span>
                            </div>
                            
                            <div class="form-group inline">
                                <label>Treble:</label>
                                <input type="range" id="trebleSlider" min="-12" max="12" value="0" step="0.5"
                                       oninput="window.audioUI.updateEQ('treble', this.value)">
                                <span id="trebleValue">0 dB</span>
                            </div>
                        </div>
                        
                        <div class="control-row">
                            <div class="form-group inline">
                                <label>Stereo Width:</label>
                                <input type="range" id="stereoWidthSlider" min="0" max="200" value="100" 
                                       oninput="window.audioUI.updateStereoWidth(this.value)">
                                <span id="stereoWidthValue">100%</span>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Advanced Controls Toggle -->
                    <div class="advanced-controls-header">
                        <button class="advanced-toggle-btn" onclick="window.audioUI.toggleAdvancedControls()">
                            <svg class="toggle-icon" id="advancedToggleIcon" width="20" height="20" viewBox="0 0 20 20">
                                <path d="M6 8l4 4 4-4" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>
                            </svg>
                            <span class="toggle-label">Advanced Controls</span>
                            <span class="toggle-hint">Click to expand</span>
                        </button>
                    </div>
                    
                    <!-- Advanced Controls (Hidden by Default) -->
                    <div class="advanced-effects hidden" id="advancedEffects">
                        <!-- Reverb Advanced -->
                        <div class="effect-group">
                            <h4 class="effect-group-title">🏛️ Reverb Settings</h4>
                            <div class="control-row">
                                <div class="form-group inline">
                                    <label>Room Size:</label>
                                    <input type="range" id="roomSizeSlider" min="0" max="100" value="50" 
                                           oninput="window.audioUI.updateReverbRoom(this.value)">
                                    <span id="roomSizeValue">50%</span>
                                </div>
                                
                                <div class="form-group inline">
                                    <label>Decay Time:</label>
                                    <input type="range" id="decaySlider" min="0.5" max="5" value="2" step="0.1"
                                           oninput="window.audioUI.updateReverbDecay(this.value)">
                                    <span id="decayValue">2.0s</span>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Delay -->
                        <div class="effect-group">
                            <h4 class="effect-group-title">⏱️ Delay</h4>
                            <div class="control-row">
                                <div class="form-group inline">
                                    <label>Delay Time:</label>
                                    <input type="range" id="delayTimeSlider" min="0" max="1" value="0.25" step="0.01"
                                           oninput="window.audioUI.updateDelay('delayTime', this.value)">
                                    <span id="delayTimeValue">250ms</span>
                                </div>
                                
                                <div class="form-group inline">
                                    <label>Feedback:</label>
                                    <input type="range" id="delayFeedbackSlider" min="0" max="80" value="30" 
                                           oninput="window.audioUI.updateDelay('delayFeedback', this.value)">
                                    <span id="delayFeedbackValue">30%</span>
                                </div>
                                
                                <div class="form-group inline">
                                    <label>Mix:</label>
                                    <input type="range" id="delayMixSlider" min="0" max="100" value="0" 
                                           oninput="window.audioUI.updateDelay('delayMix', this.value)">
                                    <span id="delayMixValue">0%</span>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Chorus -->
                        <div class="effect-group">
                            <h4 class="effect-group-title">🌊 Chorus</h4>
                            <div class="control-row">
                                <div class="form-group inline">
                                    <label>Rate:</label>
                                    <input type="range" id="chorusRateSlider" min="0.1" max="5" value="1.5" step="0.1"
                                           oninput="window.audioUI.updateChorus('chorusRate', this.value)">
                                    <span id="chorusRateValue">1.5 Hz</span>
                                </div>
                                
                                <div class="form-group inline">
                                    <label>Depth:</label>
                                    <input type="range" id="chorusDepthSlider" min="0" max="50" value="20" 
                                           oninput="window.audioUI.updateChorus('chorusDepth', this.value)">
                                    <span id="chorusDepthValue">20%</span>
                                </div>
                                
                                <div class="form-group inline">
                                    <label>Mix:</label>
                                    <input type="range" id="chorusMixSlider" min="0" max="100" value="0" 
                                           oninput="window.audioUI.updateChorus('chorusMix', this.value)">
                                    <span id="chorusMixValue">0%</span>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Dynamics -->
                        <div class="effect-group">
                            <h4 class="effect-group-title">💪 Dynamics</h4>
                            <div class="control-row">
                                <div class="form-group inline">
                                    <label>Threshold:</label>
                                    <input type="range" id="compThresholdSlider" min="-60" max="0" value="-24" 
                                           oninput="window.audioUI.updateCompression('compressionThreshold', this.value)">
                                    <span id="compThresholdValue">-24 dB</span>
                                </div>
                                
                                <div class="form-group inline">
                                    <label>Ratio:</label>
                                    <input type="range" id="compRatioSlider" min="1" max="20" value="6" 
                                           oninput="window.audioUI.updateCompression('compressionRatio', this.value)">
                                    <span id="compRatioValue">6:1</span>
                                </div>
                            </div>
                            
                            <div class="control-row">
                                <div class="form-group inline">
                                    <label>Attack:</label>
                                    <input type="range" id="compAttackSlider" min="0" max="0.1" value="0.003" step="0.001"
                                           oninput="window.audioUI.updateCompression('compressionAttack', this.value)">
                                    <span id="compAttackValue">3ms</span>
                                </div>
                                
                                <div class="form-group inline">
                                    <label>Release:</label>
                                    <input type="range" id="compReleaseSlider" min="0.01" max="1" value="0.25" step="0.01"
                                           oninput="window.audioUI.updateCompression('compressionRelease', this.value)">
                                    <span id="compReleaseValue">250ms</span>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Spatial -->
                        <div class="effect-group">
                            <h4 class="effect-group-title">🎧 Spatial</h4>
                            <div class="control-row">
                                <div class="form-group inline">
                                    <label>Pan:</label>
                                    <input type="range" id="panSlider" min="-100" max="100" value="0" 
                                           oninput="window.audioUI.updatePan(this.value)">
                                    <span id="panValue">Center</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Export Controls -->
                <div class="export-section">
                    <h3 class="section-header">Export Audio</h3>
                    <button class="btn btn-primary" onclick="window.audioUI.exportAudio()">
                        📥 Export as WAV
                    </button>
                    <span id="exportStatus" class="hidden" style="margin-left: 10px; color: var(--success);">
                        Exporting...
                    </span>
                    <div class="export-note">
                        All current effects and settings will be applied to the exported audio file.
                    </div>
                </div>
                
                <!-- Duration Editor -->
                <div class="duration-editor">
                    <h3 class="section-header">Chord Durations (beats)</h3>
                    <div class="duration-timeline" id="durationTimeline">
                        <p style="color: #9ca3af; text-align: center;">No chords in sequence</p>
                    </div>
                    <div class="duration-controls">
                        <button class="btn btn-secondary" onclick="window.audioUI.resetDurations()">
                            Reset Durations
                        </button>
                        <button class="btn btn-secondary" onclick="window.audioUI.applyPattern()">
                            Apply Pattern
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        generationModule.insertAdjacentHTML('afterend', audioControlsHTML);
        this.addStyles();
        this.initializeInstrumentUI();
    }
    
    addStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .instrument-selector {
                padding: 20px;
                background: linear-gradient(135deg, #f0f4ff, #faf0ff);
                border-radius: 10px;
                margin-bottom: 20px;
            }
            
            .instrument-controls {
                display: flex;
                gap: 10px;
                margin-bottom: 15px;
            }
            
            #instrumentSearch {
                flex: 1;
                padding: 10px;
                border: 2px solid #e5e7eb;
                border-radius: 8px;
                font-size: 14px;
            }
            
            .category-tabs {
                display: flex;
                flex-wrap: wrap;
                gap: 5px;
                margin-bottom: 20px;
                padding-bottom: 10px;
                border-bottom: 2px solid #e5e7eb;
            }
            
            .category-tab {
                padding: 8px 16px;
                background: white;
                border: 2px solid #e5e7eb;
                border-radius: 20px;
                cursor: pointer;
                transition: all 0.2s;
                font-size: 13px;
                font-weight: 600;
            }
            
            .category-tab:hover {
                background: #f3f4f6;
                transform: translateY(-1px);
            }
            
            .category-tab.active {
                background: var(--primary);
                color: white;
                border-color: var(--primary);
            }
            
            .instruments-container {
                position: relative;
                min-height: 200px;
            }
            
            .instrument-grid {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
                gap: 10px;
                animation: fadeIn 0.3s;
            }
            
            @keyframes fadeIn {
                from { opacity: 0; transform: translateY(10px); }
                to { opacity: 1; transform: translateY(0); }
            }
            
            .instrument-card {
                padding: 12px;
                background: white;
                border: 2px solid #e5e7eb;
                border-radius: 10px;
                cursor: pointer;
                transition: all 0.2s;
                position: relative;
            }
            
            .instrument-card:hover {
                transform: translateY(-2px);
                box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            }
            
            .instrument-card.active {
                background: var(--primary);
                color: white;
                border-color: var(--primary);
            }
            
            .instrument-card.active .favorite-btn {
                color: white;
            }
            
            .instrument-name {
                font-size: 13px;
                font-weight: 600;
                text-align: center;
                margin-bottom: 5px;
            }
            
            .instrument-id {
                font-size: 10px;
                color: #9ca3af;
                text-align: center;
            }
            
            .instrument-card.active .instrument-id {
                color: rgba(255,255,255,0.8);
            }
            
            .favorite-btn {
                position: absolute;
                top: 5px;
                right: 5px;
                background: none;
                border: none;
                cursor: pointer;
                font-size: 16px;
                color: #d1d5db;
                transition: all 0.2s;
            }
            
            .favorite-btn.active {
                color: #fbbf24;
            }
            
            .favorite-btn:hover {
                transform: scale(1.2);
            }
            
            .loading-indicator {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                text-align: center;
                background: white;
                padding: 20px;
                border-radius: 10px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            }
            
            .spinner {
                width: 40px;
                height: 40px;
                border: 4px solid #e5e7eb;
                border-top-color: var(--primary);
                border-radius: 50%;
                animation: spin 0.8s linear infinite;
                margin: 0 auto 10px;
            }
            
            @keyframes spin {
                to { transform: rotate(360deg); }
            }
            
            .search-result-category {
                font-size: 11px;
                color: #6b7280;
                margin-top: 2px;
            }
            
            .sequence-visualizer {
                padding: 20px;
                background: #f8f9fa;
                border-radius: 10px;
                margin-bottom: 20px;
            }
            
            .visual-sequence {
                display: flex;
                flex-wrap: wrap;
                gap: 8px;
                min-height: 50px;
                padding: 15px;
                background: white;
                border-radius: 8px;
            }
            
            .visual-chord {
                padding: 8px 12px;
                background: #e5e7eb;
                border-radius: 15px;
                cursor: pointer;
                transition: all 0.2s;
                font-family: 'Courier New', monospace;
                font-weight: 600;
            }
            
            .visual-chord:hover {
                background: #d1d5db;
                transform: scale(1.05);
            }
            
            .visual-chord.selected {
                background: var(--warning);
                color: white;
            }
            
            .visual-chord.playing {
                background: var(--success);
                color: white;
                animation: pulse 0.5s;
            }
            
            @keyframes pulse {
                0% { transform: scale(1); }
                50% { transform: scale(1.1); }
                100% { transform: scale(1); }
            }
            
            .effects-section {
                padding: 20px;
                background: linear-gradient(135deg, #f5f5ff, #fff5f5);
                border-radius: 10px;
                margin-bottom: 20px;
            }
            
            .effect-presets-section {
                padding: 15px;
                background: white;
                border-radius: 8px;
                margin-bottom: 20px;
                border: 1px solid rgba(102, 126, 234, 0.2);
            }
            
            .basic-effects {
                margin-bottom: 15px;
            }
            
            .advanced-controls-header {
                margin: 20px 0;
                border-top: 1px solid rgba(102, 126, 234, 0.2);
                padding-top: 20px;
            }
            
            .advanced-toggle-btn {
                display: flex;
                align-items: center;
                gap: 12px;
                padding: 12px 20px;
                background: linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1));
                border: 2px solid var(--primary);
                border-radius: 12px;
                cursor: pointer;
                transition: all 0.3s ease;
                width: auto;
                max-width: 300px;
                margin: 0 auto;
                font-weight: 600;
                color: var(--primary);
                position: relative;
                overflow: hidden;
            }
            
            .advanced-toggle-btn:hover {
                background: linear-gradient(135deg, rgba(102, 126, 234, 0.2), rgba(118, 75, 162, 0.2));
                transform: translateY(-2px);
                box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
            }
            
            .advanced-toggle-btn.expanded {
                background: linear-gradient(135deg, var(--primary), var(--secondary));
                color: white;
                border-color: var(--primary);
            }
            
            .toggle-icon {
                transition: transform 0.3s ease;
                flex-shrink: 0;
            }
            
            .toggle-label {
                font-size: 14px;
                flex-grow: 1;
            }
            
            .toggle-hint {
                font-size: 11px;
                opacity: 0.7;
                font-weight: 400;
                font-style: italic;
            }
            
            .advanced-toggle-btn::before {
                content: '';
                position: absolute;
                top: 0;
                left: -100%;
                width: 100%;
                height: 100%;
                background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
                transition: left 0.5s;
            }
            
            .advanced-toggle-btn:hover::before {
                left: 100%;
            }
            
            .advanced-effects {
                background: white;
                border-radius: 10px;
                padding: 20px;
                margin-top: 15px;
            }
            
            .effect-group {
                padding: 15px;
                background: #f9fafb;
                border-radius: 8px;
                margin-bottom: 15px;
            }
            
            .effect-group:last-child {
                margin-bottom: 0;
            }
            
            .effect-group-title {
                margin: 0 0 15px 0;
                font-size: 16px;
                font-weight: 600;
                color: var(--primary);
            }
            
            .preset-status {
                margin-top: 15px;
                padding: 10px;
                background: rgba(102, 126, 234, 0.1);
                border-radius: 6px;
                display: flex;
                align-items: center;
                gap: 10px;
            }
            
            .status-label {
                font-weight: 600;
                color: var(--primary);
            }
            
            .status-value {
                flex: 1;
                font-weight: 500;
                color: #374151;
            }
            
            .custom-preset-controls {
                margin-top: 15px;
                display: flex;
                gap: 10px;
                align-items: center;
            }
            
            .custom-preset-controls select {
                flex: 1;
                padding: 6px 10px;
                border: 2px solid #e5e7eb;
                border-radius: 6px;
                font-size: 13px;
            }
            
            .btn-small {
                padding: 6px 12px !important;
                font-size: 13px !important;
            }
            
            .preset-buttons {
                display: flex;
                flex-wrap: wrap;
                gap: 10px;
            }
            
            .preset-buttons button {
                flex: 1;
                min-width: 100px;
                position: relative;
                overflow: hidden;
                transition: all 0.2s ease;
            }
            
            .preset-buttons button:hover {
                transform: translateY(-2px);
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                background: linear-gradient(135deg, #7a8089, #5a6069);
            }
            
            .preset-buttons button:active {
                transform: translateY(0);
                box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
            }
            
            .preset-buttons button.selected {
                background: linear-gradient(135deg, var(--primary), var(--secondary));
                box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.3);
            }
            
            .preset-buttons button.selected:hover {
                background: linear-gradient(135deg, var(--primary), var(--secondary));
                box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
            }
            
            .preset-buttons button::after {
                content: '';
                position: absolute;
                top: 50%;
                left: 50%;
                width: 0;
                height: 0;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.3);
                transform: translate(-50%, -50%);
                transition: width 0.4s, height 0.4s;
            }
            
            .preset-buttons button:active::after {
                width: 200px;
                height: 200px;
            }
            
            .duration-timeline {
                display: flex;
                gap: 10px;
                padding: 15px;
                background: white;
                border-radius: 8px;
                overflow-x: auto;
                min-height: 80px;
            }
            
            .duration-block {
                min-width: 60px;
                padding: 10px;
                background: linear-gradient(135deg, var(--primary), var(--secondary));
                color: white;
                border-radius: 8px;
                text-align: center;
                cursor: pointer;
            }
            
            .duration-controls {
                display: flex;
                gap: 10px;
                margin-top: 10px;
            }
            
            .form-group.inline {
                display: flex;
                align-items: center;
                gap: 10px;
                margin: 0;
            }
            
            .form-group.inline label {
                margin: 0;
                white-space: nowrap;
                min-width: 100px;
            }
            
            .form-group.inline input[type="range"] {
                flex: 1;
                min-width: 80px;
            }
            
            .form-group.inline span {
                min-width: 60px;
                text-align: right;
            }
            
            .control-row {
                display: flex;
                gap: 20px;
                margin: 15px 0;
                align-items: center;
                flex-wrap: wrap;
            }
            
            .audio-controls {
                padding: 20px;
                background: #f8f9fa;
                border-radius: 10px;
                margin-bottom: 20px;
            }
            
            .export-section {
                padding: 20px;
                background: linear-gradient(135deg, #f0f4ff, #faf0ff);
                border-radius: 10px;
                margin-bottom: 20px;
            }
            
            .export-note {
                margin-top: 10px;
                font-size: 13px;
                color: #6b7280;
                font-style: italic;
            }
            
            .duration-editor {
                padding: 20px;
                background: #f8f9fa;
                border-radius: 10px;
            }
            
            .hidden {
                display: none !important;
            }
        `;
        document.head.appendChild(style);
    }
    
    // Effects control methods
    toggleAdvancedControls() {
        this.advancedControlsExpanded = !this.advancedControlsExpanded;
        const advancedSection = document.getElementById('advancedEffects');
        const toggleIcon = document.getElementById('advancedToggleIcon');
        const toggleBtn = document.querySelector('.advanced-toggle-btn');
        const toggleHint = document.querySelector('.toggle-hint');
        
        if (this.advancedControlsExpanded) {
            advancedSection.classList.remove('hidden');
            toggleIcon.style.transform = 'rotate(180deg)';
            toggleBtn.classList.add('expanded');
            if (toggleHint) toggleHint.textContent = 'Click to collapse';
        } else {
            advancedSection.classList.add('hidden');
            toggleIcon.style.transform = 'rotate(0deg)';
            toggleBtn.classList.remove('expanded');
            if (toggleHint) toggleHint.textContent = 'Click to expand';
        }
    }
    
    updateVolume(value, fromPreset = false) {
        document.getElementById('volumeValue').textContent = value + '%';
        this.audioEngine.setMasterVolume(value);
        if (!fromPreset) this.markPresetAsModified();
    }
    
    updateReverb(value, fromPreset = false) {
        document.getElementById('reverbValue').textContent = value + '%';
        this.audioEngine.setReverbMix(value);
        if (!fromPreset) this.markPresetAsModified();
    }
    
    updateReverbRoom(value, fromPreset = false) {
        document.getElementById('roomSizeValue').textContent = value + '%';
        this.audioEngine.setReverbRoomSize(value);
        if (!fromPreset) this.markPresetAsModified();
    }
    
    updateReverbDecay(value, fromPreset = false) {
        document.getElementById('decayValue').textContent = value + 's';
        this.audioEngine.setReverbDecay(parseFloat(value));
        if (!fromPreset) this.markPresetAsModified();
    }
    
    updateEQ(band, value, fromPreset = false) {
        const displayValue = parseFloat(value);
        document.getElementById(band + 'Value').textContent = 
            (displayValue > 0 ? '+' : '') + displayValue.toFixed(1) + ' dB';
        this.audioEngine.setEQ(band, displayValue);
        if (!fromPreset) this.markPresetAsModified();
    }
    
    updateStereoWidth(value, fromPreset = false) {
        document.getElementById('stereoWidthValue').textContent = value + '%';
        this.audioEngine.setStereoWidth(value);
        if (!fromPreset) this.markPresetAsModified();
    }
    
    updatePan(value, fromPreset = false) {
        const panValue = parseInt(value);
        let displayText = 'Center';
        if (panValue < 0) displayText = Math.abs(panValue) + '% L';
        else if (panValue > 0) displayText = panValue + '% R';
        document.getElementById('panValue').textContent = displayText;
        this.audioEngine.setPan(panValue);
        if (!fromPreset) this.markPresetAsModified();
    }
    
    updateDelay(param, value, fromPreset = false) {
        switch(param) {
            case 'delayTime':
                document.getElementById('delayTimeValue').textContent = (value * 1000).toFixed(0) + 'ms';
                this.audioEngine.setDelay(param, parseFloat(value));
                break;
            case 'delayFeedback':
                document.getElementById('delayFeedbackValue').textContent = value + '%';
                this.audioEngine.setDelay(param, parseFloat(value));
                break;
            case 'delayMix':
                document.getElementById('delayMixValue').textContent = value + '%';
                this.audioEngine.setDelay(param, parseFloat(value));
                break;
        }
        if (!fromPreset) this.markPresetAsModified();
    }
    
    updateChorus(param, value, fromPreset = false) {
        switch(param) {
            case 'chorusRate':
                document.getElementById('chorusRateValue').textContent = parseFloat(value).toFixed(1) + ' Hz';
                this.audioEngine.setChorus(param, parseFloat(value));
                break;
            case 'chorusDepth':
                document.getElementById('chorusDepthValue').textContent = value + '%';
                this.audioEngine.setChorus(param, parseFloat(value));
                break;
            case 'chorusMix':
                document.getElementById('chorusMixValue').textContent = value + '%';
                this.audioEngine.setChorus(param, parseFloat(value));
                break;
        }
        if (!fromPreset) this.markPresetAsModified();
    }
    
    updateCompression(param, value, fromPreset = false) {
        switch(param) {
            case 'compressionThreshold':
                document.getElementById('compThresholdValue').textContent = value + ' dB';
                this.audioEngine.setCompression(param, parseFloat(value));
                break;
            case 'compressionRatio':
                document.getElementById('compRatioValue').textContent = value + ':1';
                this.audioEngine.setCompression(param, parseFloat(value));
                break;
            case 'compressionAttack':
                document.getElementById('compAttackValue').textContent = (value * 1000).toFixed(0) + 'ms';
                this.audioEngine.setCompression(param, parseFloat(value));
                break;
            case 'compressionRelease':
                document.getElementById('compReleaseValue').textContent = (value * 1000).toFixed(0) + 'ms';
                this.audioEngine.setCompression(param, parseFloat(value));
                break;
        }
        if (!fromPreset) this.markPresetAsModified();
    }
    
    loadPreset(presetName) {
        const presets = {
            neutral: {
                reverb: 0, roomSize: 50, decay: 2,
                bass: 0, mid: 0, treble: 0,
                delayMix: 0, chorusMix: 0, stereoWidth: 100
            },
            clean: {
                reverb: 10, roomSize: 30, decay: 1.5,
                bass: 0, mid: 0, treble: 0,
                delayMix: 0, chorusMix: 0, stereoWidth: 100
            },
            warm: {
                reverb: 25, roomSize: 40, decay: 2,
                bass: 3, mid: 1, treble: -2,
                delayMix: 0, chorusMix: 15, stereoWidth: 110
            },
            bright: {
                reverb: 20, roomSize: 35, decay: 1.8,
                bass: -1, mid: 2, treble: 4,
                delayMix: 0, chorusMix: 10, stereoWidth: 120
            },
            concert: {
                reverb: 50, roomSize: 80, decay: 3.5,
                bass: 1, mid: 0, treble: 2,
                delayMix: 15, chorusMix: 5, stereoWidth: 150
            },
            studio: {
                reverb: 15, roomSize: 25, decay: 1.2,
                bass: 0, mid: 0, treble: 1,
                delayMix: 0, chorusMix: 0, stereoWidth: 100
            },
            vintage: {
                reverb: 35, roomSize: 50, decay: 2.5,
                bass: 2, mid: -1, treble: -3,
                delayMix: 20, chorusMix: 25, stereoWidth: 90
            }
        };
        
        // Check if it's a custom preset
        let preset;
        let isCustom = false;
        if (this.customPresets[presetName]) {
            preset = this.customPresets[presetName];
            isCustom = true;
        } else {
            preset = presets[presetName];
        }
        
        if (!preset) return;
        
        // Update current preset tracking
        this.currentPreset = presetName;
        this.basePreset = presetName;
        
        // Update status display
        const statusEl = document.getElementById('presetStatus');
        if (statusEl) {
            statusEl.textContent = isCustom ? `Custom: ${presetName}` : 
                                   presetName.charAt(0).toUpperCase() + presetName.slice(1);
        }
        
        // Update selected state on preset buttons
        document.querySelectorAll('.preset-buttons button').forEach(btn => {
            btn.classList.remove('selected');
            const btnText = btn.textContent.toLowerCase();
            if (btnText === presetName || 
                (btn.textContent === 'Concert Hall' && presetName === 'concert') ||
                (btn.textContent === 'Neutral' && presetName === 'neutral')) {
                btn.classList.add('selected');
            }
        });
        
        // Apply preset values
        document.getElementById('reverbSlider').value = preset.reverb;
        this.updateReverb(preset.reverb, true); // true = from preset
        
        document.getElementById('roomSizeSlider').value = preset.roomSize;
        this.updateReverbRoom(preset.roomSize, true);
        
        document.getElementById('decaySlider').value = preset.decay;
        this.updateReverbDecay(preset.decay, true);
        
        document.getElementById('bassSlider').value = preset.bass;
        this.updateEQ('bass', preset.bass, true);
        
        document.getElementById('midSlider').value = preset.mid;
        this.updateEQ('mid', preset.mid, true);
        
        document.getElementById('trebleSlider').value = preset.treble;
        this.updateEQ('treble', preset.treble, true);
        
        document.getElementById('delayMixSlider').value = preset.delayMix;
        this.updateDelay('delayMix', preset.delayMix, true);
        
        document.getElementById('chorusMixSlider').value = preset.chorusMix;
        this.updateChorus('chorusMix', preset.chorusMix, true);
        
        document.getElementById('stereoWidthSlider').value = preset.stereoWidth;
        this.updateStereoWidth(preset.stereoWidth, true);
    }
    
    markPresetAsModified() {
        if (this.currentPreset !== 'custom') {
            const statusEl = document.getElementById('presetStatus');
            if (statusEl) {
                const baseName = this.basePreset.charAt(0).toUpperCase() + this.basePreset.slice(1);
                statusEl.textContent = `${baseName} (Modified)`;
                statusEl.style.fontStyle = 'italic';
            }
            this.currentPreset = 'custom';
            
            // Remove selected state from all preset buttons
            document.querySelectorAll('.preset-buttons button').forEach(btn => {
                btn.classList.remove('selected');
            });
        }
    }
    
    saveCustomPreset() {
        const name = prompt('Enter a name for your custom preset:');
        if (!name || name.trim() === '') return;
        
        const presetData = {
            reverb: parseFloat(document.getElementById('reverbSlider').value),
            roomSize: parseFloat(document.getElementById('roomSizeSlider').value),
            decay: parseFloat(document.getElementById('decaySlider').value),
            bass: parseFloat(document.getElementById('bassSlider').value),
            mid: parseFloat(document.getElementById('midSlider').value),
            treble: parseFloat(document.getElementById('trebleSlider').value),
            delayMix: parseFloat(document.getElementById('delayMixSlider').value),
            chorusMix: parseFloat(document.getElementById('chorusMixSlider').value),
            stereoWidth: parseFloat(document.getElementById('stereoWidthSlider').value)
        };
        
        this.customPresets[name] = presetData;
        localStorage.setItem('customAudioPresets', JSON.stringify(this.customPresets));
        
        // Update dropdown
        this.updateCustomPresetDropdown();
        
        // Select the new preset
        const select = document.getElementById('customPresetSelect');
        if (select) {
            select.value = name;
            this.loadCustomPreset(name);
        }
        
        alert(`Preset "${name}" saved successfully!`);
    }
    
    loadCustomPreset(name) {
        if (!name || !this.customPresets[name]) {
            document.getElementById('deletePresetBtn').style.display = 'none';
            return;
        }
        
        document.getElementById('deletePresetBtn').style.display = 'inline-block';
        this.loadPreset(name);
    }
    
    deleteCustomPreset() {
        const select = document.getElementById('customPresetSelect');
        const name = select.value;
        
        if (!name || !this.customPresets[name]) return;
        
        if (confirm(`Delete preset "${name}"?`)) {
            delete this.customPresets[name];
            localStorage.setItem('customAudioPresets', JSON.stringify(this.customPresets));
            
            this.updateCustomPresetDropdown();
            select.value = '';
            document.getElementById('deletePresetBtn').style.display = 'none';
            
            // Reset to neutral
            this.loadPreset('neutral');
        }
    }
    
    updateCustomPresetDropdown() {
        const select = document.getElementById('customPresetSelect');
        if (!select) return;
        
        // Keep the first option
        const firstOption = select.options[0];
        select.innerHTML = '';
        select.appendChild(firstOption);
        
        // Add custom presets
        Object.keys(this.customPresets).forEach(name => {
            const option = document.createElement('option');
            option.value = name;
            option.textContent = name;
            select.appendChild(option);
        });
    }
    
    // All instrument-related methods remain the same
    initializeInstrumentUI() {
        const categoryTabs = document.getElementById('categoryTabs');
        const categories = Object.keys(this.audioEngine.instrumentCatalog);
        
        categories.forEach(category => {
            const tab = document.createElement('button');
            tab.className = 'category-tab' + (category === this.currentCategory ? ' active' : '');
            tab.textContent = category;
            tab.onclick = () => this.selectCategory(category);
            categoryTabs.appendChild(tab);
        });
        
        this.displayInstruments(this.currentCategory);
    }
    
    selectCategory(category) {
        this.currentCategory = category;
        
        document.querySelectorAll('.category-tab').forEach(tab => {
            tab.classList.toggle('active', tab.textContent === category);
        });
        
        this.displayInstruments(category);
    }
    
    displayInstruments(category, instruments = null) {
        const grid = document.getElementById('instrumentGrid');
        grid.innerHTML = '';
        
        const instrumentList = instruments || this.audioEngine.instrumentCatalog[category];
        
        if (!instrumentList) return;
        
        Object.entries(instrumentList).forEach(([id, name]) => {
            const card = document.createElement('div');
            card.className = 'instrument-card';
            card.dataset.instrumentId = id;
            
            if (id === this.audioEngine.currentInstrument) {
                card.classList.add('active');
            }
            
            const isFavorite = this.favoriteInstruments.includes(id);
            
            card.innerHTML = `
                <button class="favorite-btn ${isFavorite ? 'active' : ''}" 
                        onclick="event.stopPropagation(); window.audioUI.toggleFavorite('${id}')">
                    ${isFavorite ? '⭐' : '☆'}
                </button>
                <div class="instrument-name">${name}</div>
                <div class="instrument-id">${id.split('_')[0]}</div>
                ${instruments ? `<div class="search-result-category">${this.findInstrumentCategory(id)}</div>` : ''}
            `;
            
            card.onclick = () => this.selectInstrument(id);
            grid.appendChild(card);
        });
    }
    
    findInstrumentCategory(instrumentId) {
        for (const category in this.audioEngine.instrumentCatalog) {
            if (this.audioEngine.instrumentCatalog[category][instrumentId]) {
                return category;
            }
        }
        return '';
    }
    
    async selectInstrument(instrumentId) {
        document.querySelectorAll('.instrument-card').forEach(card => {
            card.classList.toggle('active', card.dataset.instrumentId === instrumentId);
        });
        
        const loadingEl = document.getElementById('instrumentLoading');
        if (loadingEl) {
            loadingEl.classList.remove('hidden');
        }
        
        // Check if currently playing - need to handle instrument change during playback
        const wasPlaying = this.audioEngine.isPlaying;
        const wasPaused = this.audioEngine.isPaused;
        let resumeFromIndex = 0;
        let resumeOptions = null;
        
        if (wasPlaying) {
            // Store playback state before stopping
            resumeFromIndex = this.audioEngine.currentSequenceIndex;
            resumeOptions = this.audioEngine.sequenceOptions;
            
            // Cancel currently queued notes
            if (this.audioEngine.player && this.audioEngine.player.cancelQueue) {
                this.audioEngine.player.cancelQueue(this.audioEngine.audioContext);
            }
            
            // Clear scheduled timeouts but don't fully stop (keep sequence info)
            this.audioEngine.playbackTimeouts.forEach(timeoutId => {
                clearTimeout(timeoutId);
            });
            this.audioEngine.playbackTimeouts = [];
        }
        
        await this.audioEngine.loadInstrument(instrumentId);
        
        // Ensure audio engine is initialized with the selected instrument
        if (!this.audioEngine.initialized) {
            await this.audioEngine.initAudio();
        }
        
        // If was playing, resume with new instrument
        if (wasPlaying && !wasPaused && this.audioEngine.currentSequence) {
            console.log('Resuming playback with new instrument from index:', resumeFromIndex);
            
            // Small delay to ensure instrument is fully loaded
            setTimeout(async () => {
                await this.audioEngine.playSequence(
                    this.audioEngine.currentSequence,
                    resumeOptions || {},
                    resumeFromIndex
                );
            }, 100);
        }
        
        if (loadingEl) {
            loadingEl.classList.add('hidden');
        }
    }
    
    searchInstruments(query) {
        if (!query) {
            this.displayInstruments(this.currentCategory);
            return;
        }
        
        const results = {};
        const lowerQuery = query.toLowerCase();
        
        for (const category in this.audioEngine.instrumentCatalog) {
            for (const [id, name] of Object.entries(this.audioEngine.instrumentCatalog[category])) {
                if (name.toLowerCase().includes(lowerQuery) || id.toLowerCase().includes(lowerQuery)) {
                    results[id] = name;
                }
            }
        }
        
        if (Object.keys(results).length > 0) {
            this.displayInstruments('Search Results', results);
        } else {
            const grid = document.getElementById('instrumentGrid');
            grid.innerHTML = '<p style="text-align: center; color: #9ca3af;">No instruments found</p>';
        }
    }
    
    toggleFavorite(instrumentId) {
        const index = this.favoriteInstruments.indexOf(instrumentId);
        
        if (index === -1) {
            this.favoriteInstruments.push(instrumentId);
        } else {
            this.favoriteInstruments.splice(index, 1);
        }
        
        localStorage.setItem('favoriteInstruments', JSON.stringify(this.favoriteInstruments));
        
        const btn = document.querySelector(`.instrument-card[data-instrument-id="${instrumentId}"] .favorite-btn`);
        if (btn) {
            btn.classList.toggle('active');
            btn.textContent = btn.classList.contains('active') ? '⭐' : '☆';
        }
    }
    
    showFavorites() {
        if (this.favoriteInstruments.length === 0) {
            const grid = document.getElementById('instrumentGrid');
            grid.innerHTML = '<p style="text-align: center; color: #9ca3af;">No favorite instruments yet</p>';
            return;
        }
        
        const favorites = {};
        this.favoriteInstruments.forEach(id => {
            for (const category in this.audioEngine.instrumentCatalog) {
                if (this.audioEngine.instrumentCatalog[category][id]) {
                    favorites[id] = this.audioEngine.instrumentCatalog[category][id];
                    break;
                }
            }
        });
        
        this.displayInstruments('Favorites', favorites);
        
        document.querySelectorAll('.category-tab').forEach(tab => {
            tab.classList.remove('active');
        });
    }
    
    // All other existing methods remain the same...
    createDurationEditor() {
        this.updateDurationTimeline();
    }
    
    updateDurationTimeline() {
        const timeline = document.getElementById('durationTimeline');
        if (!timeline) return;
        
        this.currentSequence = window.chordSequence || [];
        
        if (this.currentSequence.length === 0) {
            timeline.innerHTML = '<p style="color: #9ca3af; text-align: center;">No chords in sequence</p>';
            return;
        }
        
        timeline.innerHTML = '';
        
        this.currentSequence.forEach((chord, index) => {
            const duration = this.audioEngine.getChordDuration(index);
            
            const block = document.createElement('div');
            block.className = 'duration-block';
            block.innerHTML = `
                <div style="font-weight: bold;">${chord}</div>
                <div>${duration} beats</div>
                <div style="display: flex; gap: 5px; margin-top: 5px;">
                    <button onclick="window.audioUI.decreaseDuration(${index})" style="width: 20px; height: 20px; border: none; background: rgba(255,255,255,0.3); color: white; cursor: pointer; border-radius: 3px;">-</button>
                    <button onclick="window.audioUI.increaseDuration(${index})" style="width: 20px; height: 20px; border: none; background: rgba(255,255,255,0.3); color: white; cursor: pointer; border-radius: 3px;">+</button>
                </div>
            `;
            
            block.onclick = (e) => {
                if (e.target.tagName !== 'BUTTON') {
                    this.selectChord(index);
                }
            };
            
            timeline.appendChild(block);
        });
    }
    
    updateVisualSequence() {
        const container = document.getElementById('visualSequence');
        if (!container) return;
        
        if (this.currentSequence.length === 0) {
            container.innerHTML = '<p style="color: #9ca3af; text-align: center;">No sequence loaded</p>';
            return;
        }
        
        container.innerHTML = '';
        
        container.onclick = (e) => {
            if (e.target === container) {
                this.selectedChordIndex = null;
                document.querySelectorAll('.visual-chord').forEach(el => {
                    el.classList.remove('selected');
                });
            }
        };
        
        this.currentSequence.forEach((chord, index) => {
            const div = document.createElement('div');
            div.className = 'visual-chord';
            div.textContent = chord;
            div.onclick = (e) => {
                e.stopPropagation();
                this.selectChord(index);
            };
            container.appendChild(div);
        });
    }
    
    selectChord(index) {
        if (this.selectedChordIndex === index) {
            this.selectedChordIndex = null;
            document.querySelectorAll('.visual-chord').forEach(el => {
                el.classList.remove('selected');
            });
            return;
        }
        
        this.selectedChordIndex = index;
        
        document.querySelectorAll('.visual-chord').forEach((el, i) => {
            el.classList.toggle('selected', i === index);
        });
        
        if (this.currentSequence[index]) {
            this.audioEngine.playChord(this.currentSequence[index], 1);
        }
    }
    
    async playSequence() {
        if (this.audioEngine.isPaused) {
            console.log('Resuming playback');
            await this.audioEngine.resume();
            
            const playBtn = document.getElementById('playBtn');
            const pauseBtn = document.getElementById('pauseBtn');
            const stopBtn = document.getElementById('stopBtn');
            if (playBtn) {
                playBtn.disabled = true;
                playBtn.innerHTML = '▶ Playing...';
            }
            if (pauseBtn) {
                pauseBtn.disabled = false;
                pauseBtn.innerHTML = '⏸ Pause';
            }
            if (stopBtn) stopBtn.disabled = false;
            
            return;
        }
        
        if (this.currentSequence.length === 0) {
            alert('No chords in sequence');
            return;
        }
        
        if (this.isPlaying) {
            console.log('Already playing - stopping first');
            this.stopPlayback();
            await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        this.selectedChordIndex = null;
        
        if (!this.audioEngine.initialized) {
            console.log('Initializing audio engine...');
            await this.audioEngine.initAudio();
        }
        
        this.isPlaying = true;
        const playBtn = document.getElementById('playBtn');
        const pauseBtn = document.getElementById('pauseBtn');
        const stopBtn = document.getElementById('stopBtn');
        if (playBtn) {
            playBtn.disabled = true;
            playBtn.innerHTML = '▶ Playing...';
        }
        if (pauseBtn) pauseBtn.disabled = false;
        if (stopBtn) stopBtn.disabled = false;
        
        document.querySelectorAll('.visual-chord').forEach(el => {
            el.classList.remove('playing', 'played', 'selected');
        });
        
        await this.audioEngine.playSequence(this.currentSequence, {
            tempo: parseInt(document.getElementById('tempoInput')?.value || 120),
            onChordChange: (index, chord) => {
                document.querySelectorAll('.visual-chord').forEach(el => {
                    el.classList.remove('playing');
                });
                
                const chordElements = document.querySelectorAll('.visual-chord');
                if (chordElements[index]) {
                    chordElements[index].classList.add('playing');
                }
            },
            onComplete: () => {
                this.stopPlayback();
            }
        });
    }
    
    pausePlayback() {
        console.log('Pausing playback');
        this.audioEngine.pause();
        
        const playBtn = document.getElementById('playBtn');
        const pauseBtn = document.getElementById('pauseBtn');
        
        if (playBtn) {
            playBtn.disabled = false;
            playBtn.innerHTML = '▶ Resume';
        }
        if (pauseBtn) {
            pauseBtn.disabled = true;
        }
    }
    
    stopPlayback() {
        console.log('Stopping playback');
        this.isPlaying = false;
        this.audioEngine.stop();
        
        const playBtn = document.getElementById('playBtn');
        const pauseBtn = document.getElementById('pauseBtn');
        const stopBtn = document.getElementById('stopBtn');
        if (playBtn) {
            playBtn.disabled = false;
            playBtn.innerHTML = '▶ Play';
        }
        if (pauseBtn) {
            pauseBtn.disabled = true;
            pauseBtn.innerHTML = '⏸ Pause';
        }
        if (stopBtn) stopBtn.disabled = true;
        
        document.querySelectorAll('.visual-chord').forEach(el => {
            el.classList.remove('playing', 'played');
        });
        
        if (this.selectedChordIndex !== null) {
            const selectedChord = document.querySelectorAll('.visual-chord')[this.selectedChordIndex];
            if (selectedChord) {
                selectedChord.classList.add('selected');
            }
        }
    }
    
    async playSelectedChord() {
        if (this.selectedChordIndex !== null && this.currentSequence[this.selectedChordIndex]) {
            if (!this.audioEngine.initialized) {
                await this.audioEngine.initAudio();
            }
            this.audioEngine.playChord(this.currentSequence[this.selectedChordIndex], 2);
        } else {
            alert('Please select a chord first');
        }
    }
    
    getSelectedInstrumentName() {
        // Get human-readable name of currently selected instrument
        if (!this.audioEngine.currentInstrument) return 'Piano';
        
        const instrumentId = this.audioEngine.currentInstrument;
        for (const category in this.audioEngine.instrumentCatalog) {
            if (this.audioEngine.instrumentCatalog[category][instrumentId]) {
                return this.audioEngine.instrumentCatalog[category][instrumentId]
                    .replace(/[^a-zA-Z0-9]/g, '-')  // Replace special chars with dashes
                    .replace(/-+/g, '-')            // Replace multiple dashes with single
                    .replace(/^-|-$/g, '');         // Remove leading/trailing dashes
            }
        }
        return 'Piano';
    }

        async exportAudio() {
        if (this.currentSequence.length === 0) {
            alert('No chords to export');
            return;
        }
        
        const exportStatus = document.getElementById('exportStatus');
        if (exportStatus) exportStatus.classList.remove('hidden');
        
        try {
            const blob = await this.audioEngine.exportAudio(this.currentSequence);
            
            // Create a more descriptive filename with current instrument
            const instrumentName = this.getSelectedInstrumentName() || 'Piano';
            const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
            const filename = `harmonic-analyzer-${instrumentName}-${timestamp}.wav`;
            
            // Try File System Access API first for save dialog
            if ('showSaveFilePicker' in window) {
                try {
                    const fileHandle = await window.showSaveFilePicker({
                        suggestedName: filename,
                        types: [{
                            description: 'WAV Audio Files',
                            accept: { 'audio/wav': ['.wav'] }
                        }]
                    });
                    
                    const writableStream = await fileHandle.createWritable();
                    await writableStream.write(blob);
                    await writableStream.close();
                    
                    console.log('File saved using save dialog');
                    
                    // Also add to download history for user convenience
                    // Create a small download entry so it appears in browser history
                    setTimeout(() => {
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = filename;
                        a.style.display = 'none';
                        
                        // Quick download for history (won't actually download since file already saved)
                        document.body.appendChild(a);
                        a.click();
                        
                        setTimeout(() => {
                            document.body.removeChild(a);
                            URL.revokeObjectURL(url);
                        }, 50);
                    }, 100);
                    
                    return; // Success with save dialog
                } catch (err) {
                    if (err.name === 'AbortError') {
                        console.log('User cancelled save dialog');
                        return; // User cancelled, don't fall back
                    } else {
                        console.warn('Save dialog failed, falling back to download:', err);
                        // Fall through to traditional download method
                    }
                }
            }
            
            // Fallback: Traditional download method (appears in download history)
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            a.style.display = 'none';
            
            // Add to DOM temporarily for better browser compatibility
            document.body.appendChild(a);
            a.click();
            
            // Clean up
            setTimeout(() => {
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            }, 100);
            
            console.log('Export completed using download method');
            
        } catch (error) {
            console.error('Export failed:', error);
            alert('Export failed: ' + error.message);
        } finally {
            // Always hide status, regardless of which path was taken
            if (exportStatus) exportStatus.classList.add('hidden');
        }
    }
    
    increaseDuration(index) {
        const current = this.audioEngine.getChordDuration(index);
        this.audioEngine.setChordDuration(index, Math.min(current + 0.5, 8));
        this.updateDurationTimeline();
    }
    
    decreaseDuration(index) {
        const current = this.audioEngine.getChordDuration(index);
        this.audioEngine.setChordDuration(index, Math.max(current - 0.5, 0.5));
        this.updateDurationTimeline();
    }
    
    resetDurations() {
        this.audioEngine.resetDurations();
        this.updateDurationTimeline();
    }
    
    applyPattern() {
        const patterns = {
            'Ballad': [4, 2, 2, 4],
            'Jazz': [2, 2, 2, 2],
            'Pop': [1, 1, 1, 1],
            'Waltz': [3, 3, 3, 3]
        };
        
        const pattern = prompt('Enter pattern (Ballad, Jazz, Pop, Waltz):', 'Jazz');
        const durations = patterns[pattern] || patterns['Jazz'];
        
        this.currentSequence.forEach((_, index) => {
            this.audioEngine.setChordDuration(index, durations[index % durations.length]);
        });
        
        this.updateDurationTimeline();
    }
    
    updateTempo() {
        const tempoInput = document.getElementById('tempoInput');
        if (tempoInput) {
            const tempo = parseInt(tempoInput.value) || 120;
            this.audioEngine.setTempo(tempo);
        }
    }
    
    updateVoicingStyle() {
        const voicingSelect = document.getElementById('voicingStyle');
        if (voicingSelect) {
            const style = voicingSelect.value;
            this.audioEngine.setVoicingStyle(style);
        }
    }
    
    onSequenceUpdate() {
        this.currentSequence = window.chordSequence || [];
        this.updateDurationTimeline();
        this.updateVisualSequence();
    }
}

// Export
window.AudioUI = AudioUI;