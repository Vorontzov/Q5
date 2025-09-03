// Event Bus for Decoupled Communication
// Implements pub/sub pattern for module communication

class EventBus {
    constructor() {
        this.events = new Map();
        this.debugMode = false;
    }

    // Subscribe to an event
    on(eventName, callback, context = null) {
        if (!this.events.has(eventName)) {
            this.events.set(eventName, []);
        }
        
        const subscription = {
            callback,
            context,
            id: this.generateId()
        };
        
        this.events.get(eventName).push(subscription);
        
        if (this.debugMode) {
            console.log(`EventBus: Subscribed to '${eventName}'`);
        }
        
        // Return unsubscribe function
        return () => this.off(eventName, subscription.id);
    }

    // Unsubscribe from an event
    off(eventName, subscriptionId) {
        if (!this.events.has(eventName)) return;
        
        const subscribers = this.events.get(eventName);
        const index = subscribers.findIndex(sub => sub.id === subscriptionId);
        
        if (index !== -1) {
            subscribers.splice(index, 1);
            if (this.debugMode) {
                console.log(`EventBus: Unsubscribed from '${eventName}'`);
            }
        }
        
        // Clean up empty event arrays
        if (subscribers.length === 0) {
            this.events.delete(eventName);
        }
    }

    // Emit an event
    emit(eventName, data = null) {
        if (this.debugMode) {
            console.log(`EventBus: Emitting '${eventName}'`, data);
        }
        
        if (!this.events.has(eventName)) return;
        
        const subscribers = this.events.get(eventName);
        
        // Create a copy to avoid issues if subscribers modify the array
        [...subscribers].forEach(subscription => {
            try {
                if (subscription.context) {
                    subscription.callback.call(subscription.context, data);
                } else {
                    subscription.callback(data);
                }
            } catch (error) {
                console.error(`EventBus: Error in event handler for '${eventName}':`, error);
            }
        });
    }

    // One-time subscription
    once(eventName, callback, context = null) {
        const unsubscribe = this.on(eventName, (data) => {
            unsubscribe();
            if (context) {
                callback.call(context, data);
            } else {
                callback(data);
            }
        });
        
        return unsubscribe;
    }

    // Remove all subscribers for an event
    removeAllListeners(eventName) {
        if (eventName) {
            this.events.delete(eventName);
        } else {
            this.events.clear();
        }
    }

    // Get list of all events with subscriber counts
    getEventStats() {
        const stats = {};
        for (const [eventName, subscribers] of this.events) {
            stats[eventName] = subscribers.length;
        }
        return stats;
    }

    // Enable/disable debug mode
    setDebugMode(enabled) {
        this.debugMode = enabled;
        console.log(`EventBus: Debug mode ${enabled ? 'enabled' : 'disabled'}`);
    }

    // Generate unique ID for subscriptions
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
}

// Create global instance
export const eventBus = new EventBus();

// Export class for testing/multiple instances
export { EventBus };