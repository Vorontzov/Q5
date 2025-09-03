// Dynamic Module Loader
// Handles loading and initialization of application modules

import { eventBus } from './event-bus.js';
import { featureFlags, isFeatureEnabled } from '../config/feature-flags.js';

class ModuleLoader {
    constructor() {
        this.modules = new Map();
        this.loadingQueue = [];
        this.isLoading = false;
        this.baseUrl = '';
        this.debugMode = false;
    }

    // Register a module for loading
    register(moduleName, config) {
        const moduleConfig = {
            name: moduleName,
            path: config.path,
            dependencies: config.dependencies || [],
            requiredFeatures: config.requiredFeatures || [],
            init: config.init || null,
            cleanup: config.cleanup || null,
            loaded: false,
            instance: null,
            error: null,
            ...config
        };
        
        this.modules.set(moduleName, moduleConfig);
        
        if (this.debugMode) {
            console.log(`ModuleLoader: Registered module '${moduleName}'`);
        }
        
        return this;
    }

    // Load a single module
    async loadModule(moduleName) {
        const config = this.modules.get(moduleName);
        if (!config) {
            throw new Error(`Module '${moduleName}' not registered`);
        }

        // Check if module is already loaded
        if (config.loaded) {
            return config.instance;
        }

        // Check feature flags
        if (config.requiredFeatures.length > 0) {
            const missingFeatures = config.requiredFeatures.filter(
                feature => !isFeatureEnabled(feature)
            );
            if (missingFeatures.length > 0) {
                console.warn(`Module '${moduleName}' requires disabled features:`, missingFeatures);
                return null;
            }
        }

        try {
            if (this.debugMode) {
                console.log(`ModuleLoader: Loading module '${moduleName}'`);
            }

            // Load dependencies first
            for (const dependency of config.dependencies) {
                await this.loadModule(dependency);
            }

            // Emit loading start event
            eventBus.emit('moduleLoadStart', { name: moduleName });

            // Load the module
            let moduleInstance;
            if (config.type === 'script') {
                // Load as script
                await this.loadScript(config.path);
                moduleInstance = window[config.globalName] || {};
            } else {
                // Load as ES module
                const module = await import(`${this.baseUrl}${config.path}`);
                moduleInstance = config.exportName ? module[config.exportName] : module;
            }

            // Initialize if init function provided
            if (config.init && typeof config.init === 'function') {
                const initResult = await config.init(moduleInstance);
                if (initResult) {
                    moduleInstance = initResult;
                }
            }

            // Mark as loaded
            config.loaded = true;
            config.instance = moduleInstance;

            // Emit loading complete event
            eventBus.emit('moduleLoadComplete', { 
                name: moduleName, 
                instance: moduleInstance 
            });

            if (this.debugMode) {
                console.log(`ModuleLoader: Successfully loaded module '${moduleName}'`);
            }

            return moduleInstance;

        } catch (error) {
            config.error = error;
            eventBus.emit('moduleLoadError', { 
                name: moduleName, 
                error: error 
            });
            
            console.error(`ModuleLoader: Failed to load module '${moduleName}':`, error);
            throw error;
        }
    }

    // Load multiple modules
    async loadModules(moduleNames) {
        const results = {};
        const errors = {};

        for (const moduleName of moduleNames) {
            try {
                results[moduleName] = await this.loadModule(moduleName);
            } catch (error) {
                errors[moduleName] = error;
            }
        }

        return { results, errors };
    }

    // Load all registered modules
    async loadAll() {
        const moduleNames = Array.from(this.modules.keys());
        return this.loadModules(moduleNames);
    }

    // Load script dynamically
    loadScript(src) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = `${this.baseUrl}${src}`;
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    // Unload a module
    async unloadModule(moduleName) {
        const config = this.modules.get(moduleName);
        if (!config || !config.loaded) {
            return;
        }

        try {
            // Run cleanup if provided
            if (config.cleanup && typeof config.cleanup === 'function') {
                await config.cleanup(config.instance);
            }

            // Mark as unloaded
            config.loaded = false;
            config.instance = null;
            config.error = null;

            eventBus.emit('moduleUnloaded', { name: moduleName });
            
            if (this.debugMode) {
                console.log(`ModuleLoader: Unloaded module '${moduleName}'`);
            }
        } catch (error) {
            console.error(`ModuleLoader: Error unloading module '${moduleName}':`, error);
        }
    }

    // Get loaded module instance
    getModule(moduleName) {
        const config = this.modules.get(moduleName);
        return config && config.loaded ? config.instance : null;
    }

    // Check if module is loaded
    isLoaded(moduleName) {
        const config = this.modules.get(moduleName);
        return config ? config.loaded : false;
    }

    // Get loading stats
    getLoadingStats() {
        const stats = {
            total: this.modules.size,
            loaded: 0,
            failed: 0,
            pending: 0
        };

        for (const config of this.modules.values()) {
            if (config.loaded) {
                stats.loaded++;
            } else if (config.error) {
                stats.failed++;
            } else {
                stats.pending++;
            }
        }

        return stats;
    }

    // Set base URL for module loading
    setBaseUrl(baseUrl) {
        this.baseUrl = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
    }

    // Enable/disable debug mode
    setDebugMode(enabled) {
        this.debugMode = enabled;
    }

    // Clean up all modules
    async cleanup() {
        for (const moduleName of this.modules.keys()) {
            await this.unloadModule(moduleName);
        }
    }
}

// Create global instance
export const moduleLoader = new ModuleLoader();

// Export class for testing
export { ModuleLoader };