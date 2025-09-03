/**
 * Form Controls UI Component
 * Handles form toggles, dropdowns, and control state management
 */

import { uiLogger } from '../../utils/logger.js';
import { ErrorHandler } from '../../utils/error-handler.js';
import { DOMUtils } from '../helpers/dom-utils.js';

const logger = uiLogger;

export class FormControls {
    constructor(eventBus, stateManager) {
        this.eventBus = eventBus;
        this.stateManager = stateManager;
        this.controls = new Map();
        this.toggleGroups = new Map();
        logger.info('FormControls', 'Component initialized');
    }

    /**
     * Initialize form controls with existing DOM structure
     */
    initialize(container) {
        try {
            this.container = DOMUtils.getElement(container) || document;
            this.setupExistingControls();
            this.attachEventListeners();
            
            // Debug logging to see what's being registered
            const controlIds = Array.from(this.controls.keys());
            console.log('FormControls initialized with controls:', controlIds);
            console.log('Key chord builder elements found:', {
                chordType: !!document.getElementById('chordType'),
                chordQuality: !!document.getElementById('chordQuality'),
                seventhType: !!document.getElementById('seventhType'),
                useSlashBass: !!document.getElementById('useSlashBass')
            });
            
            logger.info('FormControls', `Initialized with ${this.controls.size} controls`);
        } catch (error) {
            ErrorHandler.handle(error, 'FormControls.initialize');
        }
    }

    /**
     * Setup existing form controls
     * @private
     */
    setupExistingControls() {
        // Find all form controls in the container
        const selects = this.container.querySelectorAll('select');
        const checkboxes = this.container.querySelectorAll('input[type="checkbox"]');
        const inputs = this.container.querySelectorAll('input[type="text"], input[type="number"]');

        // Register selects
        selects.forEach(select => this.registerControl(select, 'select'));
        
        // Register checkboxes
        checkboxes.forEach(checkbox => this.registerControl(checkbox, 'checkbox'));
        
        // Register inputs
        inputs.forEach(input => this.registerControl(input, 'input'));
    }

    /**
     * Register a form control for management
     */
    registerControl(element, type, options = {}) {
        if (!DOMUtils.isElement(element)) return false;

        const id = element.id || element.name;
        if (!id) return false;

        const control = {
            element,
            type,
            id,
            options,
            value: this.getControlValue(element, type),
            enabled: !element.disabled,
            dependencies: options.dependencies || []
        };

        this.controls.set(id, control);
        logger.debug('FormControls', `Registered ${type} control: ${id}`);
        return true;
    }

    /**
     * Attach event listeners to form controls
     * @private
     */
    attachEventListeners() {
        this.controls.forEach((control, id) => {
            const { element, type } = control;

            switch (type) {
                case 'select':
                    element.addEventListener('change', (e) => {
                        this.handleSelectChange(id, e);
                    });
                    break;

                case 'checkbox':
                    element.addEventListener('change', (e) => {
                        this.handleCheckboxChange(id, e);
                    });
                    break;

                case 'input':
                    element.addEventListener('input', (e) => {
                        this.handleInputChange(id, e);
                    });
                    element.addEventListener('change', (e) => {
                        this.handleInputChange(id, e);
                    });
                    break;
            }
        });
    }

    /**
     * Handle select dropdown changes
     * @private
     */
    handleSelectChange(controlId, event) {
        const control = this.controls.get(controlId);
        if (!control) return;

        const oldValue = control.value;
        const newValue = event.target.value;
        
        control.value = newValue;
        
        // Debug logging
        console.log(`🔄 FormControls: ${controlId} changed from ${oldValue} to ${newValue}`);

        // Emit change event
        this.eventBus.emit('control:changed', {
            id: controlId,
            type: 'select',
            oldValue,
            newValue,
            element: event.target
        });

        // Handle specific control logic
        this.handleSpecialCases(controlId, newValue);

        // Legacy compatibility
        this.triggerLegacyHandlers(controlId, newValue);

        logger.debug('FormControls', `Select ${controlId} changed: ${oldValue} → ${newValue}`);
    }

    /**
     * Handle checkbox changes
     * @private
     */
    handleCheckboxChange(controlId, event) {
        const control = this.controls.get(controlId);
        if (!control) return;

        const oldValue = control.value;
        const newValue = event.target.checked;
        
        control.value = newValue;

        // Handle toggle groups (show/hide related elements)
        this.handleToggleGroup(controlId, newValue);

        // Emit change event
        this.eventBus.emit('control:changed', {
            id: controlId,
            type: 'checkbox',
            oldValue,
            newValue,
            element: event.target
        });

        // Legacy compatibility
        this.triggerLegacyHandlers(controlId, newValue);

        logger.debug('FormControls', `Checkbox ${controlId} changed: ${oldValue} → ${newValue}`);
    }

    /**
     * Handle input changes
     * @private
     */
    handleInputChange(controlId, event) {
        const control = this.controls.get(controlId);
        if (!control) return;

        const oldValue = control.value;
        const newValue = event.target.value;
        
        control.value = newValue;

        // Emit change event
        this.eventBus.emit('control:changed', {
            id: controlId,
            type: 'input',
            oldValue,
            newValue,
            element: event.target
        });

        logger.debug('FormControls', `Input ${controlId} changed: ${oldValue} → ${newValue}`);
    }

    /**
     * Handle special control cases (like seventh type dropdown)
     * @private
     */
    handleSpecialCases(controlId, value) {
        switch (controlId) {
            case 'chordQuality':
                this.updateSeventhTypeOptions();
                break;
            case 'chordType':
                this.updateSeventhTypeOptions();
                break;
            case 'polyLowerQuality':
                this.updatePolySeventhTypeOptions('Lower');
                break;
            case 'polyLowerType':
                this.updatePolySeventhTypeOptions('Lower');
                break;
            case 'polyUpperQuality':
                this.updatePolySeventhTypeOptions('Upper');
                break;
            case 'polyUpperType':
                this.updatePolySeventhTypeOptions('Upper');
                break;
            case 'useSlashBass':
                this.toggleSlashBass(value);
                break;
        }
    }

    /**
     * Update seventh type dropdown based on chord quality and type
     * @private
     */
    updateSeventhTypeOptions() {
        const qualityControl = this.controls.get('chordQuality');
        const typeControl = this.controls.get('chordType');
        const seventhControl = this.controls.get('seventhType');
        const seventhGroup = document.getElementById('seventhTypeGroup');

        if (!qualityControl || !typeControl || !seventhControl) return;

        const quality = qualityControl.value;
        const chordType = typeControl.value;
        const seventhSelect = seventhControl.element;

        // Show/hide seventh type group
        if (quality === '7' || quality === '9' || quality === '11' || quality === '13') {
            if (seventhGroup) seventhGroup.classList.remove('hidden');
            
            // Update options based on chord type
            seventhSelect.innerHTML = '';
            
            if (chordType === 'major') {
                seventhSelect.innerHTML = quality === '7' 
                    ? `<option value="dominant">Dominant 7</option><option value="major">Major 7</option>`
                    : `<option value="dominant">Dominant ${quality}</option><option value="major">Major ${quality}</option>`;
            } else if (chordType === 'minor') {
                seventhSelect.innerHTML = quality === '7'
                    ? `<option value="minor">Minor 7</option><option value="minmaj">Minor-Major 7</option>`
                    : `<option value="minor">Minor ${quality}</option><option value="minmaj">Minor-Major ${quality}</option>`;
            } else if (chordType === 'diminished') {
                seventhSelect.innerHTML = quality === '7'
                    ? `<option value="dim">Diminished 7</option><option value="half">Half-diminished 7</option>`
                    : `<option value="dim">Diminished ${quality}</option><option value="half">Half-diminished ${quality}</option>`;
            } else if (chordType === 'augmented') {
                seventhSelect.innerHTML = quality === '7'
                    ? `<option value="aug">Augmented 7</option><option value="augmaj">Augmented Major 7</option>`
                    : `<option value="aug">Augmented ${quality}</option><option value="augmaj">Augmented Major ${quality}</option>`;
            }
        } else {
            if (seventhGroup) seventhGroup.classList.add('hidden');
        }
    }

    /**
     * Update polychord seventh type dropdown based on chord quality and type
     * @private
     */
    updatePolySeventhTypeOptions(prefix) {
        const qualityControl = this.controls.get(`poly${prefix}Quality`);
        const typeControl = this.controls.get(`poly${prefix}Type`);
        const seventhControl = this.controls.get(`poly${prefix}SeventhType`);
        const seventhGroup = document.getElementById(`poly${prefix}SeventhTypeGroup`);

        if (!qualityControl || !typeControl || !seventhControl) return;

        const quality = qualityControl.value;
        const chordType = typeControl.value;
        const seventhSelect = seventhControl.element;

        // Show/hide seventh type group
        if (quality === '7' || quality === '9' || quality === '11' || quality === '13') {
            if (seventhGroup) seventhGroup.classList.remove('hidden');
            
            // Update options based on chord type
            seventhSelect.innerHTML = '';
            
            if (chordType === 'major') {
                seventhSelect.innerHTML = quality === '7' 
                    ? `<option value="dominant">Dominant 7</option><option value="major">Major 7</option>`
                    : `<option value="dominant">Dominant ${quality}</option><option value="major">Major ${quality}</option>`;
            } else if (chordType === 'minor') {
                seventhSelect.innerHTML = quality === '7'
                    ? `<option value="minor">Minor 7</option><option value="minmaj">Minor-Major 7</option>`
                    : `<option value="minor">Minor ${quality}</option><option value="minmaj">Minor-Major ${quality}</option>`;
            } else if (chordType === 'diminished') {
                seventhSelect.innerHTML = quality === '7'
                    ? `<option value="dim">Diminished 7</option><option value="half">Half-diminished 7</option>`
                    : `<option value="dim">Diminished ${quality}</option><option value="half">Half-diminished ${quality}</option>`;
            } else if (chordType === 'augmented') {
                seventhSelect.innerHTML = quality === '7'
                    ? `<option value="aug">Augmented 7</option><option value="augmaj">Augmented Major 7</option>`
                    : `<option value="aug">Augmented ${quality}</option><option value="augmaj">Augmented Major ${quality}</option>`;
            }
        } else {
            if (seventhGroup) seventhGroup.classList.add('hidden');
        }
    }

    /**
     * Handle slash bass toggle functionality
     * @private
     */
    toggleSlashBass(checked) {
        const slashBassGroup = document.getElementById('slashBassGroup');
        if (slashBassGroup) {
            if (checked) {
                slashBassGroup.classList.remove('hidden');
            } else {
                slashBassGroup.classList.add('hidden');
            }
        }
    }

    /**
     * Handle toggle group show/hide functionality
     * @private
     */
    handleToggleGroup(controlId, checked) {
        const toggleMappings = {
            'useSlashBass': 'slashBassGroup'
        };

        const targetGroupId = toggleMappings[controlId];
        if (targetGroupId) {
            const group = document.getElementById(targetGroupId);
            if (group) {
                if (checked) {
                    group.classList.remove('hidden');
                } else {
                    group.classList.add('hidden');
                }
            }
        }
    }

    /**
     * Trigger legacy handler functions for backward compatibility
     * @private
     */
    triggerLegacyHandlers(controlId, value) {
        const legacyHandlers = {
            'useSlashBass': 'toggleSlashBass',
            'chordQuality': 'toggleSeventhType',
            'chordType': 'toggleSeventhType'
        };

        const handlerName = legacyHandlers[controlId];
        if (handlerName && typeof window[handlerName] === 'function') {
            window[handlerName]();
        }
    }

    /**
     * Get control value based on type
     * @private
     */
    getControlValue(element, type) {
        switch (type) {
            case 'checkbox':
                return element.checked;
            case 'select':
            case 'input':
                return element.value;
            default:
                return null;
        }
    }

    /**
     * Set control value
     */
    setControlValue(controlId, value) {
        const control = this.controls.get(controlId);
        if (!control) return false;

        const { element, type } = control;

        switch (type) {
            case 'checkbox':
                element.checked = Boolean(value);
                break;
            case 'select':
            case 'input':
                element.value = value;
                break;
        }

        control.value = value;
        return true;
    }

    /**
     * Enable or disable a control
     */
    setControlEnabled(controlId, enabled = true) {
        const control = this.controls.get(controlId);
        if (!control) return false;

        control.element.disabled = !enabled;
        control.enabled = enabled;

        if (enabled) {
            control.element.classList.remove('disabled');
        } else {
            control.element.classList.add('disabled');
        }

        return true;
    }

    /**
     * Get all control values
     */
    getAllValues() {
        const values = {};
        this.controls.forEach((control, id) => {
            values[id] = control.value;
        });
        return values;
    }

    /**
     * Set multiple control values
     */
    setValues(values) {
        Object.entries(values).forEach(([controlId, value]) => {
            this.setControlValue(controlId, value);
        });
    }

    /**
     * Reset all controls to default values
     */
    reset() {
        this.controls.forEach((control, id) => {
            const defaultValue = control.options.defaultValue;
            if (defaultValue !== undefined) {
                this.setControlValue(id, defaultValue);
            }
        });
    }

    /**
     * Cleanup event listeners
     */
    cleanup() {
        this.controls.forEach((control) => {
            const { element } = control;
            // Clone and replace to remove all listeners
            const cleanElement = element.cloneNode(true);
            if (element.parentNode) {
                element.parentNode.replaceChild(cleanElement, element);
            }
        });
        this.controls.clear();
    }
}

// Legacy compatibility - expose globally
window.FormControls = FormControls;

// Legacy wrapper functions
window.toggleSlashBass = function() {
    const checkbox = document.getElementById('useSlashBass');
    const group = document.getElementById('slashBassGroup');
    if (checkbox && group) {
        if (checkbox.checked) {
            group.classList.remove('hidden');
        } else {
            group.classList.add('hidden');
        }
    }
};

window.toggleSeventhType = function() {
    // Will be handled by FormControls.updateSeventhTypeOptions()
    if (window.globalFormControls) {
        window.globalFormControls.updateSeventhTypeOptions();
    }
};