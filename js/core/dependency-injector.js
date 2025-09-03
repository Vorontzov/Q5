// Dependency Injection Container
// Manages service dependencies and lifecycle

import { eventBus } from './event-bus.js';

class DependencyInjector {
    constructor() {
        this.services = new Map();
        this.instances = new Map();
        this.resolving = new Set(); // Track circular dependencies
        this.debugMode = false;
    }

    // Register a service
    register(serviceName, serviceDefinition) {
        if (typeof serviceDefinition === 'function') {
            // Factory function
            this.services.set(serviceName, {
                type: 'factory',
                factory: serviceDefinition,
                singleton: true,
                dependencies: serviceDefinition.dependencies || []
            });
        } else if (typeof serviceDefinition === 'object') {
            // Service configuration
            this.services.set(serviceName, {
                type: 'class',
                serviceClass: serviceDefinition.class,
                singleton: serviceDefinition.singleton !== false,
                dependencies: serviceDefinition.dependencies || [],
                initMethod: serviceDefinition.initMethod || null,
                ...serviceDefinition
            });
        } else {
            // Instance
            this.services.set(serviceName, {
                type: 'instance',
                instance: serviceDefinition,
                singleton: true,
                dependencies: []
            });
            this.instances.set(serviceName, serviceDefinition);
        }

        if (this.debugMode) {
            console.log(`DI: Registered service '${serviceName}'`);
        }

        eventBus.emit('serviceRegistered', { name: serviceName });
        return this;
    }

    // Register a singleton
    singleton(serviceName, serviceDefinition) {
        if (typeof serviceDefinition === 'function') {
            return this.register(serviceName, serviceDefinition);
        }
        return this.register(serviceName, {
            ...serviceDefinition,
            singleton: true
        });
    }

    // Register a factory (new instance per request)
    factory(serviceName, factoryFunction) {
        return this.register(serviceName, {
            type: 'factory',
            factory: factoryFunction,
            singleton: false,
            dependencies: factoryFunction.dependencies || []
        });
    }

    // Register a transient (new instance each time)
    transient(serviceName, serviceDefinition) {
        return this.register(serviceName, {
            ...serviceDefinition,
            singleton: false
        });
    }

    // Resolve a service
    resolve(serviceName) {
        // Check for circular dependencies
        if (this.resolving.has(serviceName)) {
            throw new Error(`Circular dependency detected for service '${serviceName}'`);
        }

        const serviceConfig = this.services.get(serviceName);
        if (!serviceConfig) {
            throw new Error(`Service '${serviceName}' not registered`);
        }

        // Return existing singleton instance
        if (serviceConfig.singleton && this.instances.has(serviceName)) {
            return this.instances.get(serviceName);
        }

        // Start resolving
        this.resolving.add(serviceName);

        try {
            let instance;

            if (serviceConfig.type === 'instance') {
                instance = serviceConfig.instance;
            } else {
                // Resolve dependencies first
                const dependencies = {};
                for (const depName of serviceConfig.dependencies) {
                    dependencies[depName] = this.resolve(depName);
                }

                // Create instance
                if (serviceConfig.type === 'factory') {
                    instance = serviceConfig.factory(dependencies);
                } else if (serviceConfig.type === 'class') {
                    instance = new serviceConfig.serviceClass(dependencies);
                    
                    // Call init method if specified
                    if (serviceConfig.initMethod && 
                        typeof instance[serviceConfig.initMethod] === 'function') {
                        instance[serviceConfig.initMethod]();
                    }
                }
            }

            // Store singleton instance
            if (serviceConfig.singleton) {
                this.instances.set(serviceName, instance);
            }

            if (this.debugMode) {
                console.log(`DI: Resolved service '${serviceName}'`);
            }

            eventBus.emit('serviceResolved', { 
                name: serviceName, 
                instance: instance 
            });

            return instance;

        } finally {
            // Clean up resolving set
            this.resolving.delete(serviceName);
        }
    }

    // Resolve multiple services
    resolveAll(serviceNames) {
        const results = {};
        for (const serviceName of serviceNames) {
            results[serviceName] = this.resolve(serviceName);
        }
        return results;
    }

    // Check if service is registered
    has(serviceName) {
        return this.services.has(serviceName);
    }

    // Get service configuration
    getConfig(serviceName) {
        return this.services.get(serviceName);
    }

    // Remove a service
    unregister(serviceName) {
        this.services.delete(serviceName);
        this.instances.delete(serviceName);
        
        if (this.debugMode) {
            console.log(`DI: Unregistered service '${serviceName}'`);
        }
        
        eventBus.emit('serviceUnregistered', { name: serviceName });
    }

    // Clear all services
    clear() {
        this.services.clear();
        this.instances.clear();
        this.resolving.clear();
        
        eventBus.emit('servicesCleared');
    }

    // Get all registered service names
    getServiceNames() {
        return Array.from(this.services.keys());
    }

    // Get service statistics
    getStats() {
        return {
            registered: this.services.size,
            instantiated: this.instances.size,
            resolving: this.resolving.size
        };
    }

    // Create child container
    createChild() {
        const child = new DependencyInjector();
        child.parent = this;
        child.debugMode = this.debugMode;
        
        // Override resolve to check parent if not found
        const originalResolve = child.resolve.bind(child);
        child.resolve = (serviceName) => {
            try {
                return originalResolve(serviceName);
            } catch (error) {
                if (this.has(serviceName)) {
                    return this.resolve(serviceName);
                }
                throw error;
            }
        };
        
        return child;
    }

    // Enable/disable debug mode
    setDebugMode(enabled) {
        this.debugMode = enabled;
    }

    // Auto-wire dependencies for an object
    autoWire(target) {
        if (target.constructor.dependencies) {
            const dependencies = this.resolveAll(target.constructor.dependencies);
            Object.assign(target, dependencies);
        }
        return target;
    }
}

// Create global instance
export const di = new DependencyInjector();

// Export class for testing
export { DependencyInjector };