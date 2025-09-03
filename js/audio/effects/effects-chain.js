// Effects Chain Manager - Manages audio effects processing chain
// Coordinates multiple effects in proper order

import { audioContextManager } from '../engine/audio-context.js';
import { eventBus } from '../../core/event-bus.js';

export class EffectsChain {
    constructor() {
        this.audioContext = null;
        this.inputNode = null;
        this.outputNode = null;
        this.effects = new Map();
        this.chain = [];
        this.bypass = false;
        this.initialized = false;
    }

    // Initialize effects chain
    async initialize() {
        if (this.initialized) return;
        
        this.audioContext = await audioContextManager.initialize();
        
        // Create input and output nodes
        this.inputNode = audioContextManager.createGainNode(1.0);
        this.outputNode = audioContextManager.createGainNode(1.0);
        
        // Initially connect input directly to output
        this.inputNode.connect(this.outputNode);
        
        this.initialized = true;
        console.log('EffectsChain initialized');
    }

    // Add effect to chain
    addEffect(effectName, effectInstance, position = -1) {
        if (!this.initialized) {
            console.error('EffectsChain not initialized');
            return false;
        }

        this.effects.set(effectName, {
            instance: effectInstance,
            enabled: true,
            bypass: false
        });

        if (position === -1) {
            this.chain.push(effectName);
        } else {
            this.chain.splice(position, 0, effectName);
        }

        this.rebuildChain();
        
        eventBus.emit('effectAdded', { 
            effectName, 
            position: this.chain.indexOf(effectName) 
        });
        
        return true;
    }

    // Remove effect from chain
    removeEffect(effectName) {
        if (!this.effects.has(effectName)) {
            return false;
        }

        const effect = this.effects.get(effectName);
        
        // Cleanup effect if it has cleanup method
        if (effect.instance && typeof effect.instance.cleanup === 'function') {
            effect.instance.cleanup();
        }

        this.effects.delete(effectName);
        const index = this.chain.indexOf(effectName);
        if (index !== -1) {
            this.chain.splice(index, 1);
        }

        this.rebuildChain();
        
        eventBus.emit('effectRemoved', { effectName });
        
        return true;
    }

    // Enable/disable effect
    setEffectEnabled(effectName, enabled) {
        const effect = this.effects.get(effectName);
        if (!effect) return false;

        effect.enabled = enabled;
        this.rebuildChain();
        
        eventBus.emit('effectToggled', { effectName, enabled });
        
        return true;
    }

    // Bypass effect (keep in chain but bypass processing)
    setEffectBypass(effectName, bypass) {
        const effect = this.effects.get(effectName);
        if (!effect) return false;

        effect.bypass = bypass;
        
        if (effect.instance && typeof effect.instance.setBypass === 'function') {
            effect.instance.setBypass(bypass);
        }
        
        eventBus.emit('effectBypassed', { effectName, bypass });
        
        return true;
    }

    // Reorder effects in chain
    reorderEffect(effectName, newPosition) {
        const currentIndex = this.chain.indexOf(effectName);
        if (currentIndex === -1) return false;

        // Remove from current position
        this.chain.splice(currentIndex, 1);
        
        // Insert at new position
        this.chain.splice(newPosition, 0, effectName);
        
        this.rebuildChain();
        
        eventBus.emit('effectReordered', { 
            effectName, 
            oldPosition: currentIndex, 
            newPosition 
        });
        
        return true;
    }

    // Rebuild the entire effects chain
    rebuildChain() {
        if (!this.initialized) return;

        // Disconnect everything first
        this.disconnectAll();

        // If bypassed or no effects, connect input directly to output
        if (this.bypass || this.chain.length === 0) {
            this.inputNode.connect(this.outputNode);
            return;
        }

        let currentNode = this.inputNode;

        // Connect effects in chain order
        for (let i = 0; i < this.chain.length; i++) {
            const effectName = this.chain[i];
            const effect = this.effects.get(effectName);

            if (effect && effect.enabled && effect.instance) {
                const effectNode = effect.instance.getInputNode ? 
                    effect.instance.getInputNode() : effect.instance;

                if (effectNode) {
                    currentNode.connect(effectNode);
                    
                    // Get output node for next connection
                    currentNode = effect.instance.getOutputNode ? 
                        effect.instance.getOutputNode() : effect.instance;
                }
            }
        }

        // Connect final node to output
        if (currentNode) {
            currentNode.connect(this.outputNode);
        }

        console.log(`EffectsChain rebuilt with ${this.chain.length} effects`);
    }

    // Disconnect all nodes
    disconnectAll() {
        if (this.inputNode) {
            this.inputNode.disconnect();
        }

        for (const [, effect] of this.effects) {
            if (effect.instance && typeof effect.instance.disconnect === 'function') {
                effect.instance.disconnect();
            }
        }
    }

    // Set master bypass
    setBypass(bypass) {
        this.bypass = bypass;
        this.rebuildChain();
        
        eventBus.emit('effectsChainBypassed', { bypass });
    }

    // Get effect instance
    getEffect(effectName) {
        const effect = this.effects.get(effectName);
        return effect ? effect.instance : null;
    }

    // Get all effect names in order
    getChainOrder() {
        return [...this.chain];
    }

    // Get effect settings
    getEffectSettings(effectName) {
        const effect = this.effects.get(effectName);
        if (!effect || !effect.instance) return null;

        if (typeof effect.instance.getSettings === 'function') {
            return effect.instance.getSettings();
        }

        return null;
    }

    // Apply effect settings
    setEffectSettings(effectName, settings) {
        const effect = this.effects.get(effectName);
        if (!effect || !effect.instance) return false;

        if (typeof effect.instance.setSettings === 'function') {
            effect.instance.setSettings(settings);
            
            eventBus.emit('effectSettingsChanged', { 
                effectName, 
                settings 
            });
            
            return true;
        }

        return false;
    }

    // Get input node for connecting sources
    getInputNode() {
        return this.inputNode;
    }

    // Get output node for connecting to destination
    getOutputNode() {
        return this.outputNode;
    }

    // Get chain statistics
    getStats() {
        const enabledEffects = Array.from(this.effects.values())
            .filter(effect => effect.enabled).length;

        return {
            totalEffects: this.effects.size,
            enabledEffects: enabledEffects,
            chainOrder: this.chain,
            bypass: this.bypass,
            initialized: this.initialized
        };
    }

    // Save effects chain state
    saveState() {
        const state = {
            chain: [...this.chain],
            bypass: this.bypass,
            effects: {}
        };

        for (const [name, effect] of this.effects) {
            state.effects[name] = {
                enabled: effect.enabled,
                bypass: effect.bypass,
                settings: this.getEffectSettings(name)
            };
        }

        return state;
    }

    // Load effects chain state
    loadState(state) {
        if (!state) return false;

        this.bypass = state.bypass || false;
        this.chain = state.chain || [];

        // Apply effect states
        if (state.effects) {
            for (const [effectName, effectState] of Object.entries(state.effects)) {
                if (this.effects.has(effectName)) {
                    this.setEffectEnabled(effectName, effectState.enabled);
                    this.setEffectBypass(effectName, effectState.bypass);
                    
                    if (effectState.settings) {
                        this.setEffectSettings(effectName, effectState.settings);
                    }
                }
            }
        }

        this.rebuildChain();
        return true;
    }

    // Cleanup effects chain
    cleanup() {
        this.disconnectAll();

        // Cleanup individual effects
        for (const [, effect] of this.effects) {
            if (effect.instance && typeof effect.instance.cleanup === 'function') {
                effect.instance.cleanup();
            }
        }

        this.effects.clear();
        this.chain = [];
        this.initialized = false;
    }
}

// Create global instance
export const effectsChain = new EffectsChain();