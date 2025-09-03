/**
 * Audio Controls UI Component
 * Handles audio effects, instruments, and advanced controls
 */

import { audioLogger } from '../../utils/logger.js';
import { ErrorHandler } from '../../utils/error-handler.js';
import { DOMUtils } from '../helpers/dom-utils.js';

const logger = audioLogger;

export class AudioControls {
    constructor(eventBus, stateManager) {
        this.eventBus = eventBus;
        this.stateManager = stateManager;
        this.audioEngine = null;
        this.currentInstrument = null;
        this.effectsExpanded = false;
        this.instrumentsExpanded = true;
        
        // Bind methods
        this.handleEffectChange = this.handleEffectChange.bind(this);
        this.handleInstrumentChange = this.handleInstrumentChange.bind(this);
        
        logger.info('AudioControls', 'Component initialized');
    }

    /**
     * Initialize the audio controls component
     */
    async initialize(audioEngine) {
        try {
            this.audioEngine = audioEngine;
            this.setupEventListeners();
            this.createControlInterface();
            
            logger.info('AudioControls', 'Initialized successfully');
            return true;
            
        } catch (error) {
            ErrorHandler.handle(error, 'AudioControls.initialize');
            return false;
        }
    }

    /**
     * Setup event listeners
     * @private
     */
    setupEventListeners() {
        // Listen for audio engine events
        this.eventBus.on('audioEngine:instrumentChanged', this.handleInstrumentChange);
        this.eventBus.on('audioEngine:effectChanged', this.handleEffectChange);
        
        // Listen for control commands
        this.eventBus.on('audio:toggleEffects', () => this.toggleEffectsPanel());
        this.eventBus.on('audio:toggleInstruments', () => this.toggleInstrumentsPanel());
        this.eventBus.on('audio:resetEffects', () => this.resetEffects());
    }

    /**
     * Create the control interface
     * @private
     */
    createControlInterface() {
        const container = document.querySelector('#audioControlsContainer');
        if (!container) {
            logger.warn('AudioControls', 'Controls container not found');
            return;
        }

        const controlsHTML = `
            <div class="audio-controls-wrapper">
                <!-- Master Volume -->
                <div class="control-section">
                    <h3 class="control-header">🔊 Master Volume</h3>
                    <div class="volume-control">
                        <input type="range" id="masterVolume" min="0" max="100" value="70" 
                               class="volume-slider" title="Master Volume">
                        <span class="volume-display" id="volumeDisplay">70%</span>
                    </div>
                </div>

                <!-- Instrument Selection -->
                <div class="control-section ${this.instrumentsExpanded ? 'expanded' : ''}">
                    <h3 class="control-header collapsible" onclick="window.audioControls.toggleInstrumentsPanel()">
                        🎹 Instruments ${this.instrumentsExpanded ? '▼' : '▶'}
                    </h3>
                    <div class="instrument-controls" id="instrumentControls">
                        <div class="instrument-search">
                            <input type="text" id="instrumentSearch" placeholder="Search instruments..." 
                                   oninput="window.audioControls.filterInstruments(this.value)">
                        </div>
                        <div class="instrument-categories" id="instrumentCategories">
                            <!-- Will be populated dynamically -->
                        </div>
                        <div class="instrument-grid" id="instrumentGrid">
                            <!-- Will be populated dynamically -->
                        </div>
                    </div>
                </div>

                <!-- Basic Effects -->
                <div class="control-section">
                    <h3 class="control-header">🎚️ Basic Effects</h3>
                    <div class="basic-effects">
                        <div class="effect-control">
                            <label>Reverb</label>
                            <input type="range" id="reverbMix" min="0" max="100" value="30" 
                                   class="effect-slider" title="Reverb Mix">
                            <span class="effect-value" id="reverbValue">30%</span>
                        </div>
                        <div class="effect-control">
                            <label>Bass</label>
                            <input type="range" id="bassEQ" min="-12" max="12" value="0" 
                                   class="effect-slider" title="Bass EQ">
                            <span class="effect-value" id="bassValue">0dB</span>
                        </div>
                        <div class="effect-control">
                            <label>Treble</label>
                            <input type="range" id="trebleEQ" min="-12" max="12" value="0" 
                                   class="effect-slider" title="Treble EQ">
                            <span class="effect-value" id="trebleValue">0dB</span>
                        </div>
                    </div>
                </div>

                <!-- Advanced Effects (Collapsible) -->
                <div class="control-section ${this.effectsExpanded ? 'expanded' : ''}">
                    <h3 class="control-header collapsible" onclick="window.audioControls.toggleEffectsPanel()">
                        ⚙️ Advanced Effects ${this.effectsExpanded ? '▼' : '▶'}
                    </h3>
                    <div class="advanced-effects" id="advancedEffects" 
                         style="display: ${this.effectsExpanded ? 'block' : 'none'}">
                        
                        <!-- Compression -->
                        <div class="effect-group">
                            <h4>Compression</h4>
                            <div class="effect-control">
                                <label>Threshold</label>
                                <input type="range" id="compThreshold" min="-60" max="0" value="-24" 
                                       class="effect-slider">
                                <span class="effect-value" id="compThresholdValue">-24dB</span>
                            </div>
                            <div class="effect-control">
                                <label>Ratio</label>
                                <input type="range" id="compRatio" min="1" max="20" value="6" 
                                       class="effect-slider">
                                <span class="effect-value" id="compRatioValue">6:1</span>
                            </div>
                        </div>

                        <!-- Delay -->
                        <div class="effect-group">
                            <h4>Delay</h4>
                            <div class="effect-control">
                                <label>Time</label>
                                <input type="range" id="delayTime" min="0" max="1000" value="250" 
                                       class="effect-slider">
                                <span class="effect-value" id="delayTimeValue">250ms</span>
                            </div>
                            <div class="effect-control">
                                <label>Feedback</label>
                                <input type="range" id="delayFeedback" min="0" max="95" value="30" 
                                       class="effect-slider">
                                <span class="effect-value" id="delayFeedbackValue">30%</span>
                            </div>
                            <div class="effect-control">
                                <label>Mix</label>
                                <input type="range" id="delayMix" min="0" max="100" value="0" 
                                       class="effect-slider">
                                <span class="effect-value" id="delayMixValue">0%</span>
                            </div>
                        </div>

                        <!-- Chorus -->
                        <div class="effect-group">
                            <h4>Chorus</h4>
                            <div class="effect-control">
                                <label>Rate</label>
                                <input type="range" id="chorusRate" min="0.1" max="10" value="1.5" step="0.1" 
                                       class="effect-slider">
                                <span class="effect-value" id="chorusRateValue">1.5Hz</span>
                            </div>
                            <div class="effect-control">
                                <label>Depth</label>
                                <input type="range" id="chorusDepth" min="0" max="100" value="20" 
                                       class="effect-slider">
                                <span class="effect-value" id="chorusDepthValue">20%</span>
                            </div>
                            <div class="effect-control">
                                <label>Mix</label>
                                <input type="range" id="chorusMix" min="0" max="100" value="0" 
                                       class="effect-slider">
                                <span class="effect-value" id="chorusMixValue">0%</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Preset Management -->
                <div class="control-section">
                    <h3 class="control-header">💾 Presets</h3>
                    <div class="preset-controls">
                        <select id="presetSelect" class="preset-dropdown">
                            <option value="neutral">Neutral</option>
                            <option value="warm">Warm</option>
                            <option value="bright">Bright</option>
                            <option value="spacious">Spacious</option>
                            <option value="custom">Custom</option>
                        </select>
                        <button class="btn btn-secondary" onclick="window.audioControls.savePreset()">
                            Save
                        </button>
                        <button class="btn btn-secondary" onclick="window.audioControls.resetEffects()">
                            Reset
                        </button>
                    </div>
                </div>
            </div>
        `;

        container.innerHTML = controlsHTML;
        this.attachControlEventListeners();
        this.loadInstrumentCategories();
    }

    /**
     * Attach event listeners to controls
     * @private
     */
    attachControlEventListeners() {
        // Volume control
        const volumeSlider = document.getElementById('masterVolume');
        if (volumeSlider) {
            volumeSlider.addEventListener('input', (e) => {
                this.updateMasterVolume(parseInt(e.target.value));
            });
        }

        // Basic effects
        const effectSliders = document.querySelectorAll('.effect-slider');
        effectSliders.forEach(slider => {
            slider.addEventListener('input', (e) => {
                this.updateEffect(e.target.id, parseFloat(e.target.value));
            });
        });

        // Preset selection
        const presetSelect = document.getElementById('presetSelect');
        if (presetSelect) {
            presetSelect.addEventListener('change', (e) => {
                this.loadPreset(e.target.value);
            });
        }
    }

    /**
     * Update master volume
     * @private
     */
    updateMasterVolume(volume) {
        try {
            if (this.audioEngine && this.audioEngine.setMasterVolume) {
                this.audioEngine.setMasterVolume(volume);
            }

            // Update display
            const display = document.getElementById('volumeDisplay');
            if (display) display.textContent = `${volume}%`;

            // Update state
            this.stateManager.setState({ masterVolume: volume });
            this.eventBus.emit('audio:volumeChanged', { volume });

        } catch (error) {
            ErrorHandler.handle(error, 'AudioControls.updateMasterVolume', { volume });
        }
    }

    /**
     * Update effect parameter
     * @private
     */
    updateEffect(effectId, value) {
        try {
            if (!this.audioEngine) return;

            // Map UI control IDs to audio engine parameters
            const effectMap = {
                'reverbMix': 'reverbMix',
                'bassEQ': 'bass',
                'trebleEQ': 'treble',
                'compThreshold': 'compressionThreshold',
                'compRatio': 'compressionRatio',
                'delayTime': 'delayTime',
                'delayFeedback': 'delayFeedback',
                'delayMix': 'delayMix',
                'chorusRate': 'chorusRate',
                'chorusDepth': 'chorusDepth',
                'chorusMix': 'chorusMix'
            };

            const parameter = effectMap[effectId];
            if (parameter && this.audioEngine.setEffect) {
                this.audioEngine.setEffect(parameter, value);
            }

            // Update display
            this.updateEffectDisplay(effectId, value);
            
            // Emit event
            this.eventBus.emit('audio:effectChanged', { parameter, value });

        } catch (error) {
            ErrorHandler.handle(error, 'AudioControls.updateEffect', { effectId, value });
        }
    }

    /**
     * Update effect value display
     * @private
     */
    updateEffectDisplay(effectId, value) {
        const displayId = effectId.replace(/([A-Z])/g, '$1') + 'Value';
        const display = document.getElementById(displayId);
        if (!display) return;

        // Format based on effect type
        let formattedValue;
        if (effectId.includes('Time')) {
            formattedValue = `${Math.round(value)}ms`;
        } else if (effectId.includes('Rate')) {
            formattedValue = `${value}Hz`;
        } else if (effectId.includes('EQ') || effectId.includes('Threshold')) {
            formattedValue = `${value}dB`;
        } else if (effectId.includes('Ratio')) {
            formattedValue = `${value}:1`;
        } else {
            formattedValue = `${Math.round(value)}%`;
        }

        display.textContent = formattedValue;
    }

    /**
     * Toggle effects panel
     */
    toggleEffectsPanel() {
        this.effectsExpanded = !this.effectsExpanded;
        const panel = document.getElementById('advancedEffects');
        const header = document.querySelector('.control-header.collapsible');
        
        if (panel && header) {
            panel.style.display = this.effectsExpanded ? 'block' : 'none';
            header.textContent = `⚙️ Advanced Effects ${this.effectsExpanded ? '▼' : '▶'}`;
        }

        this.eventBus.emit('ui:effectsPanelToggled', { expanded: this.effectsExpanded });
    }

    /**
     * Toggle instruments panel
     */
    toggleInstrumentsPanel() {
        this.instrumentsExpanded = !this.instrumentsExpanded;
        const section = document.querySelector('.control-section:nth-child(2)');
        const controls = document.getElementById('instrumentControls');
        
        if (section && controls) {
            section.classList.toggle('expanded', this.instrumentsExpanded);
            controls.style.display = this.instrumentsExpanded ? 'block' : 'none';
        }

        this.eventBus.emit('ui:instrumentsPanelToggled', { expanded: this.instrumentsExpanded });
    }

    /**
     * Load instrument categories
     * @private
     */
    async loadInstrumentCategories() {
        try {
            // This would typically load from the instrument catalog
            const categories = ['Piano', 'Organ', 'Guitar', 'Bass', 'Strings', 'Brass', 'Woodwinds', 'Drums'];
            
            const categoriesContainer = document.getElementById('instrumentCategories');
            if (!categoriesContainer) return;

            const categoriesHTML = categories.map(category => 
                `<button class="category-btn" onclick="window.audioControls.selectCategory('${category}')">${category}</button>`
            ).join('');

            categoriesContainer.innerHTML = categoriesHTML;

        } catch (error) {
            ErrorHandler.handle(error, 'AudioControls.loadInstrumentCategories');
        }
    }

    /**
     * Select instrument category
     */
    selectCategory(category) {
        logger.debug('AudioControls', `Selected category: ${category}`);
        this.eventBus.emit('instruments:categorySelected', { category });
        // This would load instruments for the selected category
    }

    /**
     * Filter instruments by search term
     */
    filterInstruments(searchTerm) {
        logger.debug('AudioControls', `Filtering instruments: ${searchTerm}`);
        this.eventBus.emit('instruments:filtered', { searchTerm });
    }

    /**
     * Load audio preset
     */
    loadPreset(presetName) {
        try {
            // Default presets
            const presets = {
                neutral: {
                    reverbMix: 30, bass: 0, treble: 0, masterVolume: 70
                },
                warm: {
                    reverbMix: 45, bass: 3, treble: -2, masterVolume: 75
                },
                bright: {
                    reverbMix: 20, bass: -2, treble: 4, masterVolume: 70
                },
                spacious: {
                    reverbMix: 60, bass: 0, treble: 1, masterVolume: 65
                }
            };

            const preset = presets[presetName];
            if (preset) {
                this.applyPreset(preset);
                this.eventBus.emit('audio:presetLoaded', { presetName, preset });
            }

        } catch (error) {
            ErrorHandler.handle(error, 'AudioControls.loadPreset', { presetName });
        }
    }

    /**
     * Apply preset values to controls
     * @private
     */
    applyPreset(preset) {
        Object.entries(preset).forEach(([parameter, value]) => {
            const control = document.getElementById(parameter);
            if (control) {
                control.value = value;
                this.updateEffect(parameter, value);
            }
        });
    }

    /**
     * Save current settings as preset
     */
    savePreset() {
        // Implementation for saving custom presets
        logger.info('AudioControls', 'Save preset requested');
        this.eventBus.emit('audio:savePresetRequested');
    }

    /**
     * Reset all effects to default
     */
    resetEffects() {
        this.loadPreset('neutral');
        logger.info('AudioControls', 'Effects reset to default');
    }

    /**
     * Handle instrument change events
     * @private
     */
    handleInstrumentChange(data) {
        this.currentInstrument = data.instrument;
        logger.debug('AudioControls', `Instrument changed: ${data.instrument}`);
    }

    /**
     * Handle effect change events
     * @private
     */
    handleEffectChange(data) {
        logger.debug('AudioControls', `Effect changed: ${data.parameter} = ${data.value}`);
    }

    /**
     * Get current control values
     */
    getControlValues() {
        const controls = document.querySelectorAll('.effect-slider, .volume-slider');
        const values = {};
        
        controls.forEach(control => {
            values[control.id] = parseFloat(control.value);
        });

        return values;
    }

    /**
     * Cleanup event listeners and resources
     */
    cleanup() {
        // Remove event listeners
        this.eventBus.off('audioEngine:instrumentChanged', this.handleInstrumentChange);
        this.eventBus.off('audioEngine:effectChanged', this.handleEffectChange);
        
        logger.info('AudioControls', 'Cleaned up');
    }
}

// Legacy compatibility - expose globally
window.AudioControls = AudioControls;