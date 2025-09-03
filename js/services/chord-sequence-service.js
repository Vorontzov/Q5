// Chord Sequence Service - Business logic for chord progression management
// Handles chord sequence operations, validation, and state management

import { eventBus } from '../core/event-bus.js';
import { stateManager } from '../core/state-manager.js';
import { chordParser } from '../theory/chords/chord-parser.js';
import { ChordBuilder } from '../theory/chords/chord-builder.js';

export class ChordSequenceService {
    constructor() {
        this.maxSequenceLength = 32;
        this.undoStack = [];
        this.redoStack = [];
        this.maxUndoSteps = 20;
        
        this.setupEventListeners();
    }

    // Set up event listeners
    setupEventListeners() {
        eventBus.on('chordAdded', this.handleChordAdded.bind(this));
        eventBus.on('chordRemoved', this.handleChordRemoved.bind(this));
        eventBus.on('sequenceCleared', this.handleSequenceCleared.bind(this));
    }

    // Get current chord sequence
    getCurrentSequence() {
        return stateManager.getState('chordSequence') || [];
    }

    // Add chord to sequence
    addChord(chordSymbol, position = -1) {
        const currentSequence = this.getCurrentSequence();
        
        // Validate chord
        if (!this.isValidChordSymbol(chordSymbol)) {
            eventBus.emit('chordValidationError', { 
                chord: chordSymbol, 
                error: 'Invalid chord symbol' 
            });
            return false;
        }

        // Check sequence length limit
        if (currentSequence.length >= this.maxSequenceLength) {
            eventBus.emit('sequenceLimitError', { 
                maxLength: this.maxSequenceLength 
            });
            return false;
        }

        // Save state for undo
        this.saveUndoState();

        // Add chord to sequence
        const newSequence = [...currentSequence];
        
        if (position === -1) {
            newSequence.push(chordSymbol);
        } else {
            newSequence.splice(position, 0, chordSymbol);
        }

        // Update state
        stateManager.setState('chordSequence', newSequence);
        
        // Emit events
        eventBus.emit('chordAdded', { 
            chord: chordSymbol, 
            position: position === -1 ? newSequence.length - 1 : position,
            sequence: newSequence
        });

        return true;
    }

    // Add multiple chords
    addChords(chordSymbols, position = -1) {
        if (!Array.isArray(chordSymbols)) {
            return false;
        }

        const validChords = chordSymbols.filter(chord => 
            this.isValidChordSymbol(chord)
        );

        if (validChords.length === 0) {
            return false;
        }

        // Save state for undo
        this.saveUndoState();

        const currentSequence = this.getCurrentSequence();
        const newSequence = [...currentSequence];

        if (position === -1) {
            newSequence.push(...validChords);
        } else {
            newSequence.splice(position, 0, ...validChords);
        }

        // Respect sequence length limit
        if (newSequence.length > this.maxSequenceLength) {
            const truncatedSequence = newSequence.slice(0, this.maxSequenceLength);
            stateManager.setState('chordSequence', truncatedSequence);
            
            eventBus.emit('sequenceTruncated', { 
                originalLength: newSequence.length,
                truncatedLength: truncatedSequence.length
            });
        } else {
            stateManager.setState('chordSequence', newSequence);
        }

        eventBus.emit('chordsAdded', { 
            chords: validChords, 
            sequence: this.getCurrentSequence()
        });

        return true;
    }

    // Remove chord from sequence
    removeChord(position) {
        const currentSequence = this.getCurrentSequence();
        
        if (position < 0 || position >= currentSequence.length) {
            return false;
        }

        // Save state for undo
        this.saveUndoState();

        const removedChord = currentSequence[position];
        const newSequence = currentSequence.filter((_, index) => index !== position);

        stateManager.setState('chordSequence', newSequence);

        eventBus.emit('chordRemoved', { 
            chord: removedChord, 
            position: position,
            sequence: newSequence
        });

        return true;
    }

    // Replace chord in sequence
    replaceChord(position, newChordSymbol) {
        const currentSequence = this.getCurrentSequence();
        
        if (position < 0 || position >= currentSequence.length) {
            return false;
        }

        if (!this.isValidChordSymbol(newChordSymbol)) {
            eventBus.emit('chordValidationError', { 
                chord: newChordSymbol, 
                error: 'Invalid chord symbol' 
            });
            return false;
        }

        // Save state for undo
        this.saveUndoState();

        const oldChord = currentSequence[position];
        const newSequence = [...currentSequence];
        newSequence[position] = newChordSymbol;

        stateManager.setState('chordSequence', newSequence);

        eventBus.emit('chordReplaced', { 
            oldChord: oldChord,
            newChord: newChordSymbol,
            position: position,
            sequence: newSequence
        });

        return true;
    }

    // Move chord to new position
    moveChord(fromPosition, toPosition) {
        const currentSequence = this.getCurrentSequence();
        
        if (fromPosition < 0 || fromPosition >= currentSequence.length ||
            toPosition < 0 || toPosition >= currentSequence.length ||
            fromPosition === toPosition) {
            return false;
        }

        // Save state for undo
        this.saveUndoState();

        const newSequence = [...currentSequence];
        const [movedChord] = newSequence.splice(fromPosition, 1);
        newSequence.splice(toPosition, 0, movedChord);

        stateManager.setState('chordSequence', newSequence);

        eventBus.emit('chordMoved', { 
            chord: movedChord,
            fromPosition: fromPosition,
            toPosition: toPosition,
            sequence: newSequence
        });

        return true;
    }

    // Clear entire sequence
    clearSequence() {
        const currentSequence = this.getCurrentSequence();
        
        if (currentSequence.length === 0) {
            return false;
        }

        // Save state for undo
        this.saveUndoState();

        stateManager.setState('chordSequence', []);

        eventBus.emit('sequenceCleared', { 
            previousSequence: currentSequence
        });

        return true;
    }

    // Parse and add chord string (comma-separated)
    parseAndAddChords(chordString, separator = ',') {
        if (!chordString || typeof chordString !== 'string') {
            return false;
        }

        const chords = chordString
            .split(separator)
            .map(chord => chord.trim())
            .filter(chord => chord.length > 0);

        return this.addChords(chords);
    }

    // Validate chord symbol
    isValidChordSymbol(chordSymbol) {
        if (!chordSymbol || typeof chordSymbol !== 'string') {
            return false;
        }

        const parsed = chordParser.parse(chordSymbol);
        return chordParser.isValidParse(parsed);
    }

    // Get chord notes for sequence
    getSequenceNotes() {
        const sequence = this.getCurrentSequence();
        return sequence.map(chordSymbol => {
            const parsed = chordParser.parse(chordSymbol);
            return ChordBuilder.buildFromParsed(parsed);
        });
    }

    // Get parsed sequence
    getParsedSequence() {
        const sequence = this.getCurrentSequence();
        return sequence.map(chordSymbol => chordParser.parse(chordSymbol));
    }

    // Duplicate chord at position
    duplicateChord(position) {
        const currentSequence = this.getCurrentSequence();
        
        if (position < 0 || position >= currentSequence.length) {
            return false;
        }

        const chordToDuplicate = currentSequence[position];
        return this.addChord(chordToDuplicate, position + 1);
    }

    // Get sequence statistics
    getSequenceStats() {
        const sequence = this.getCurrentSequence();
        const uniqueChords = new Set(sequence);
        
        return {
            length: sequence.length,
            uniqueChords: uniqueChords.size,
            maxLength: this.maxSequenceLength,
            isEmpty: sequence.length === 0,
            isFull: sequence.length >= this.maxSequenceLength
        };
    }

    // Save state for undo
    saveUndoState() {
        const currentState = {
            sequence: this.getCurrentSequence(),
            timestamp: Date.now()
        };

        this.undoStack.push(currentState);
        
        // Clear redo stack when new action is performed
        this.redoStack = [];
        
        // Limit undo stack size
        if (this.undoStack.length > this.maxUndoSteps) {
            this.undoStack.shift();
        }
    }

    // Undo last action
    undo() {
        if (this.undoStack.length === 0) {
            return false;
        }

        const currentState = {
            sequence: this.getCurrentSequence(),
            timestamp: Date.now()
        };
        
        this.redoStack.push(currentState);

        const previousState = this.undoStack.pop();
        stateManager.setState('chordSequence', previousState.sequence);

        eventBus.emit('sequenceUndone', { 
            sequence: previousState.sequence
        });

        return true;
    }

    // Redo last undone action
    redo() {
        if (this.redoStack.length === 0) {
            return false;
        }

        const currentState = {
            sequence: this.getCurrentSequence(),
            timestamp: Date.now()
        };
        
        this.undoStack.push(currentState);

        const nextState = this.redoStack.pop();
        stateManager.setState('chordSequence', nextState.sequence);

        eventBus.emit('sequenceRedone', { 
            sequence: nextState.sequence
        });

        return true;
    }

    // Check if undo is available
    canUndo() {
        return this.undoStack.length > 0;
    }

    // Check if redo is available
    canRedo() {
        return this.redoStack.length > 0;
    }

    // Event handlers
    handleChordAdded(data) {
        // Additional processing after chord is added
        console.log(`Chord added: ${data.chord} at position ${data.position}`);
    }

    handleChordRemoved(data) {
        // Additional processing after chord is removed
        console.log(`Chord removed: ${data.chord} from position ${data.position}`);
    }

    handleSequenceCleared(data) {
        // Additional processing after sequence is cleared
        console.log('Sequence cleared');
    }

    // Export sequence in various formats
    exportSequence(format = 'string') {
        const sequence = this.getCurrentSequence();
        
        switch (format) {
            case 'string':
                return sequence.join(', ');
            case 'array':
                return [...sequence];
            case 'json':
                return JSON.stringify(sequence);
            default:
                return sequence;
        }
    }

    // Import sequence from various formats
    importSequence(data, format = 'string') {
        let sequence = [];
        
        try {
            switch (format) {
                case 'string':
                    sequence = data.split(',').map(chord => chord.trim());
                    break;
                case 'array':
                    sequence = Array.isArray(data) ? data : [];
                    break;
                case 'json':
                    sequence = JSON.parse(data);
                    break;
                default:
                    return false;
            }
            
            // Clear current sequence and add imported chords
            this.clearSequence();
            return this.addChords(sequence);
            
        } catch (error) {
            console.error('Failed to import sequence:', error);
            return false;
        }
    }
}

// Create global instance
export const chordSequenceService = new ChordSequenceService();