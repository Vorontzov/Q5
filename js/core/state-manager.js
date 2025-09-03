// Centralized State Management
// Manages application state with reactivity

import { eventBus } from './event-bus.js';

class StateManager {
    constructor() {
        this.state = {
            // Chord sequence state
            chordSequence: [],
            currentChordIndex: -1,
            
            // Audio state
            isPlaying: false,
            isPaused: false,
            currentTempo: 120,
            masterVolume: 70,
            currentInstrument: '0000_JCLive_sf2_file',
            
            // Analysis state
            currentKey: null,
            detectedPatterns: [],
            analysisResults: null,
            
            // UI state
            activeChordBuilder: 'tertian',
            patternBrowserFilter: 'all',
            isAudioModuleExpanded: false,
            isDiagnosticPanelOpen: false,
            
            // User preferences
            voicingStyle: 'smooth',
            autoAnalysis: true,
            showRomanNumerals: true
        };
        
        this.subscribers = new Map();
        this.history = [];
        this.historyIndex = -1;
        this.maxHistorySize = 50;
    }

    // Get current state or specific path
    getState(path = null) {
        if (!path) return { ...this.state };
        
        return path.split('.').reduce((current, key) => {
            return current && current[key];
        }, this.state);
    }

    // Set state with reactivity
    setState(path, value) {
        // Save current state to history before modification
        this.saveToHistory();
        
        if (typeof path === 'object') {
            // Bulk update
            Object.entries(path).forEach(([key, val]) => {
                this.setStateValue(key, val);
            });
        } else {
            // Single path update
            this.setStateValue(path, value);
        }
        
        // Emit global state change
        eventBus.emit('stateChanged', { path, value, state: this.state });
    }

    // Internal method to set state value
    setStateValue(path, value) {
        const keys = path.split('.');
        const lastKey = keys.pop();
        
        // Navigate to parent object
        const parent = keys.reduce((current, key) => {
            if (!current[key]) current[key] = {};
            return current[key];
        }, this.state);
        
        // Set the value
        const oldValue = parent[lastKey];
        parent[lastKey] = value;
        
        // Emit specific path change event
        eventBus.emit(`stateChanged:${path}`, { 
            oldValue, 
            newValue: value,
            fullPath: path 
        });
        
        // Emit change for parent paths
        let currentPath = '';
        keys.forEach(key => {
            currentPath = currentPath ? `${currentPath}.${key}` : key;
            eventBus.emit(`stateChanged:${currentPath}`, {
                path: path,
                value: value
            });
        });
    }

    // Subscribe to state changes
    subscribe(path, callback) {
        return eventBus.on(`stateChanged:${path}`, callback);
    }

    // Subscribe to any state change
    subscribeToAll(callback) {
        return eventBus.on('stateChanged', callback);
    }

    // Save current state to history
    saveToHistory() {
        // Remove any history after current index (if we went back)
        this.history = this.history.slice(0, this.historyIndex + 1);
        
        // Add current state to history
        this.history.push(JSON.parse(JSON.stringify(this.state)));
        
        // Limit history size
        if (this.history.length > this.maxHistorySize) {
            this.history.shift();
        } else {
            this.historyIndex++;
        }
    }

    // Undo last state change
    undo() {
        if (this.historyIndex > 0) {
            this.historyIndex--;
            this.state = JSON.parse(JSON.stringify(this.history[this.historyIndex]));
            eventBus.emit('stateChanged', { 
                type: 'undo', 
                state: this.state 
            });
            return true;
        }
        return false;
    }

    // Redo state change
    redo() {
        if (this.historyIndex < this.history.length - 1) {
            this.historyIndex++;
            this.state = JSON.parse(JSON.stringify(this.history[this.historyIndex]));
            eventBus.emit('stateChanged', { 
                type: 'redo', 
                state: this.state 
            });
            return true;
        }
        return false;
    }

    // Reset state to initial values
    reset() {
        this.saveToHistory();
        this.state = {
            chordSequence: [],
            currentChordIndex: -1,
            isPlaying: false,
            isPaused: false,
            currentTempo: 120,
            masterVolume: 70,
            currentInstrument: '0000_JCLive_sf2_file',
            currentKey: null,
            detectedPatterns: [],
            analysisResults: null,
            activeChordBuilder: 'tertian',
            patternBrowserFilter: 'all',
            isAudioModuleExpanded: false,
            isDiagnosticPanelOpen: false,
            voicingStyle: 'smooth',
            autoAnalysis: true,
            showRomanNumerals: true
        };
        
        eventBus.emit('stateChanged', { 
            type: 'reset', 
            state: this.state 
        });
    }

    // Get state history info
    getHistoryInfo() {
        return {
            currentIndex: this.historyIndex,
            totalEntries: this.history.length,
            canUndo: this.historyIndex > 0,
            canRedo: this.historyIndex < this.history.length - 1
        };
    }

    // Export state for persistence
    exportState() {
        return JSON.stringify(this.state);
    }

    // Import state from persistence
    importState(stateJson) {
        try {
            const importedState = JSON.parse(stateJson);
            this.saveToHistory();
            this.state = { ...this.state, ...importedState };
            eventBus.emit('stateChanged', { 
                type: 'import', 
                state: this.state 
            });
            return true;
        } catch (error) {
            console.error('Failed to import state:', error);
            return false;
        }
    }
}

// Create global instance
export const stateManager = new StateManager();

// Export class for testing
export { StateManager };