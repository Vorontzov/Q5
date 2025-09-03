/**
 * Chord Tag UI Component
 * Handles individual chord tag creation, display, and interaction
 */

import { uiLogger } from '../../utils/logger.js';
import { ErrorHandler } from '../../utils/error-handler.js';
import { DOMUtils } from '../helpers/dom-utils.js';

const logger = uiLogger;

export class ChordTag {
    constructor(eventBus, stateManager) {
        this.eventBus = eventBus;
        this.stateManager = stateManager;
        logger.info('ChordTag', 'Component initialized');
    }

    /**
     * Create a chord tag element
     * @param {string} chordSymbol - The chord symbol to display
     * @param {number} index - Position in the sequence
     * @param {Object} options - Configuration options
     * @returns {HTMLElement} The chord tag element
     */
    createElement(chordSymbol, index, options = {}) {
        try {
            const tag = document.createElement('div');
            tag.className = 'chord-tag';
            tag.dataset.index = index;
            tag.innerHTML = `${chordSymbol}<span class="remove">×</span>`;

            // Add drag handling
            if (!options.noDrag) {
                this.attachDragHandling(tag, index);
            }

            // Add remove button handling
            this.attachRemoveHandling(tag, index);

            // Add click handling for chord editing
            if (options.editable) {
                this.attachEditHandling(tag, index);
            }

            logger.debug('ChordTag', `Created tag for ${chordSymbol} at index ${index}`);
            return tag;

        } catch (error) {
            ErrorHandler.handle(error, 'ChordTag.createElement', { chordSymbol, index });
            return this.createFallbackTag(chordSymbol);
        }
    }

    /**
     * Attach drag and drop functionality to a chord tag
     * @private
     */
    attachDragHandling(tag, index) {
        tag.addEventListener('mousedown', (e) => {
            if (!e.target.classList.contains('remove')) {
                // Delegate to global drag handler (maintaining compatibility)
                if (window.handleMouseDown) {
                    window.handleMouseDown(e, tag, index);
                } else {
                    this.eventBus.emit('chord:dragStart', { element: tag, index, event: e });
                }
            }
        });

        tag.draggable = true;
        tag.addEventListener('dragstart', (e) => {
            this.eventBus.emit('chord:dragStart', { element: tag, index, event: e });
        });
    }

    /**
     * Attach remove button functionality
     * @private
     */
    attachRemoveHandling(tag, index) {
        const removeBtn = tag.querySelector('.remove');
        removeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            
            // Delegate to global handler (maintaining compatibility)
            if (window.handleRemoveChord) {
                window.handleRemoveChord(e, tag, index);
            } else {
                this.eventBus.emit('chord:remove', { index, element: tag });
            }
        });
    }

    /**
     * Attach edit functionality
     * @private
     */
    attachEditHandling(tag, index) {
        tag.addEventListener('dblclick', () => {
            this.eventBus.emit('chord:edit', { index, element: tag });
        });
    }

    /**
     * Create a simple fallback tag if main creation fails
     * @private
     */
    createFallbackTag(chordSymbol) {
        const tag = document.createElement('span');
        tag.textContent = chordSymbol;
        tag.className = 'chord-tag fallback';
        return tag;
    }

    /**
     * Update tag content
     */
    updateContent(tag, newChordSymbol) {
        if (!tag || !DOMUtils.isElement(tag)) return false;

        try {
            const removeBtn = tag.querySelector('.remove');
            const removeHTML = removeBtn ? removeBtn.outerHTML : '<span class="remove">×</span>';
            tag.innerHTML = `${newChordSymbol}${removeHTML}`;
            
            // Re-attach remove handler after innerHTML change
            const newRemoveBtn = tag.querySelector('.remove');
            if (newRemoveBtn) {
                const index = parseInt(tag.dataset.index);
                newRemoveBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    if (window.handleRemoveChord) {
                        window.handleRemoveChord(e, tag, index);
                    } else {
                        this.eventBus.emit('chord:remove', { index, element: tag });
                    }
                });
            }

            return true;
        } catch (error) {
            ErrorHandler.handle(error, 'ChordTag.updateContent');
            return false;
        }
    }

    /**
     * Add visual states to tags
     */
    setState(tag, state) {
        if (!DOMUtils.isElement(tag)) return;

        // Remove existing state classes
        tag.classList.remove('playing', 'selected', 'error', 'dragging');
        
        // Add new state
        if (state && typeof state === 'string') {
            tag.classList.add(state);
        }
    }

    /**
     * Create multiple tags from array
     */
    createMultiple(chordArray, options = {}) {
        if (!Array.isArray(chordArray)) return [];

        return chordArray.map((chord, index) => {
            return this.createElement(chord, index, options);
        });
    }

    /**
     * Cleanup event listeners on a tag
     */
    cleanup(tag) {
        if (!DOMUtils.isElement(tag)) return;
        
        // Clone and replace to remove all event listeners
        const cleanTag = tag.cloneNode(true);
        if (tag.parentNode) {
            tag.parentNode.replaceChild(cleanTag, tag);
        }
    }
}

// Legacy compatibility - expose globally
window.ChordTag = ChordTag;