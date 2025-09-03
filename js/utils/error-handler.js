// Centralized Error Handling System
// Provides unified error handling, reporting, and recovery mechanisms

import { logger } from './logger.js';

class ErrorHandler {
    constructor() {
        this.errorLog = [];
        this.maxLogSize = 100;
        this.setupGlobalHandlers();
    }

    // Set up global error handlers
    setupGlobalHandlers() {
        // Unhandled JavaScript errors
        window.addEventListener('error', (event) => {
            this.handleError({
                type: 'javascript',
                message: event.message,
                filename: event.filename,
                line: event.lineno,
                column: event.colno,
                error: event.error,
                timestamp: new Date().toISOString()
            });
        });

        // Unhandled promise rejections
        window.addEventListener('unhandledrejection', (event) => {
            this.handleError({
                type: 'promise',
                message: 'Unhandled Promise Rejection',
                reason: event.reason,
                timestamp: new Date().toISOString()
            });
        });

        // Resource loading errors
        window.addEventListener('error', (event) => {
            if (event.target !== window) {
                this.handleError({
                    type: 'resource',
                    message: `Failed to load resource: ${event.target.src || event.target.href}`,
                    element: event.target.tagName,
                    timestamp: new Date().toISOString()
                });
            }
        }, true);
    }

    // Handle different types of errors
    handleError(errorInfo) {
        // Add to error log
        this.addToLog(errorInfo);

        // Log to console with context
        logger.error('Error occurred:', errorInfo);

        // Determine if error is critical
        const isCritical = this.isCriticalError(errorInfo);

        // Take appropriate action
        if (isCritical) {
            this.handleCriticalError(errorInfo);
        } else {
            this.handleNonCriticalError(errorInfo);
        }

        // Emit error event for other systems to handle
        if (window.harmonicApp?.eventBus) {
            window.harmonicApp.eventBus.emit('error', errorInfo);
        }
    }

    // Add error to internal log
    addToLog(errorInfo) {
        this.errorLog.unshift(errorInfo);
        
        // Keep log size manageable
        if (this.errorLog.length > this.maxLogSize) {
            this.errorLog = this.errorLog.slice(0, this.maxLogSize);
        }
    }

    // Determine if error is critical
    isCriticalError(errorInfo) {
        const criticalPatterns = [
            'network error',
            'failed to fetch',
            'script error',
            'module not found',
            'syntax error'
        ];

        const message = (errorInfo.message || '').toLowerCase();
        return criticalPatterns.some(pattern => message.includes(pattern));
    }

    // Handle critical errors
    handleCriticalError(errorInfo) {
        logger.error('🚨 Critical error detected:', errorInfo);
        
        // Show user-friendly error message
        this.showUserError('A critical error occurred. Some features may not work properly.');

        // Attempt recovery if possible
        setTimeout(() => {
            this.attemptRecovery(errorInfo);
        }, 1000);
    }

    // Handle non-critical errors
    handleNonCriticalError(errorInfo) {
        logger.warn('⚠️ Non-critical error:', errorInfo);
        
        // Just log for now, don't disturb user experience
        // Could show subtle notification if needed
    }

    // Show user-friendly error message
    showUserError(message, duration = 5000) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-notification';
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #fee2e2;
            color: #dc2626;
            border: 1px solid #fca5a5;
            border-radius: 6px;
            padding: 12px 16px;
            max-width: 300px;
            z-index: 10000;
            font-size: 14px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        `;
        errorDiv.textContent = message;

        document.body.appendChild(errorDiv);

        // Auto-remove after duration
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.parentNode.removeChild(errorDiv);
            }
        }, duration);
    }

    // Attempt error recovery
    attemptRecovery(errorInfo) {
        logger.info('🔄 Attempting error recovery...');

        try {
            if (errorInfo.type === 'resource') {
                // Try to reload failed resources
                this.reloadFailedResource(errorInfo);
            } else if (errorInfo.type === 'javascript' || errorInfo.type === 'promise') {
                // Try to reinitialize failed modules
                this.reinitializeModules();
            }
        } catch (recoveryError) {
            logger.error('Recovery attempt failed:', recoveryError);
        }
    }

    // Reload failed resource
    reloadFailedResource(errorInfo) {
        // This is a placeholder - specific implementation would depend on resource type
        logger.debug('Attempting to reload resource:', errorInfo);
    }

    // Reinitialize modules
    reinitializeModules() {
        // Try to reinitialize the app if possible
        if (window.harmonicApp && typeof window.harmonicApp.initialize === 'function') {
            logger.debug('Attempting to reinitialize application...');
            setTimeout(() => {
                window.harmonicApp.initialize().catch(err => {
                    logger.error('Reinitialization failed:', err);
                });
            }, 500);
        }
    }

    // Get error statistics
    getErrorStats() {
        const stats = {
            total: this.errorLog.length,
            critical: this.errorLog.filter(e => this.isCriticalError(e)).length,
            byType: {},
            recent: this.errorLog.slice(0, 5)
        };

        this.errorLog.forEach(error => {
            stats.byType[error.type] = (stats.byType[error.type] || 0) + 1;
        });

        return stats;
    }

    // Clear error log
    clearLog() {
        this.errorLog = [];
        logger.info('Error log cleared');
    }

    // Manually report error
    reportError(error, context = {}) {
        const errorInfo = {
            type: 'manual',
            message: error.message || String(error),
            stack: error.stack,
            context: context,
            timestamp: new Date().toISOString()
        };

        this.handleError(errorInfo);
    }
}

// Create global error handler
const errorHandler = new ErrorHandler();

// Export for ES6 modules
export { ErrorHandler, errorHandler };

// Backward compatibility
window.errorHandler = errorHandler;