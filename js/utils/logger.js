// Professional Logging Utility
// Provides structured logging with different levels and formatting

class Logger {
    constructor(name = 'App', level = 'info') {
        this.name = name;
        this.setLevel(level);
        this.startTime = Date.now();
    }

    // Set logging level
    setLevel(level) {
        const levels = {
            'error': 0,
            'warn': 1, 
            'info': 2,
            'debug': 3,
            'trace': 4
        };
        this.level = levels[level] !== undefined ? levels[level] : 2;
    }

    // Create formatted timestamp
    timestamp() {
        const now = new Date();
        const elapsed = now.getTime() - this.startTime;
        return `[${now.toISOString().substr(11, 12)}+${elapsed}ms]`;
    }

    // Format message with context
    formatMessage(level, message, data = null) {
        const prefix = `${this.timestamp()} ${level.toUpperCase()} [${this.name}]`;
        if (data) {
            return [prefix, message, data];
        }
        return [prefix, message];
    }

    // Error logging
    error(message, data = null) {
        if (this.level >= 0) {
            console.error(...this.formatMessage('error', message, data));
        }
    }

    // Warning logging  
    warn(message, data = null) {
        if (this.level >= 1) {
            console.warn(...this.formatMessage('warn', message, data));
        }
    }

    // Info logging
    info(message, data = null) {
        if (this.level >= 2) {
            console.log(...this.formatMessage('info', message, data));
        }
    }

    // Debug logging
    debug(message, data = null) {
        if (this.level >= 3) {
            console.debug(...this.formatMessage('debug', message, data));
        }
    }

    // Trace logging
    trace(message, data = null) {
        if (this.level >= 4) {
            console.trace(...this.formatMessage('trace', message, data));
        }
    }

    // Performance timing
    time(label) {
        console.time(`${this.name}-${label}`);
    }

    timeEnd(label) {
        console.timeEnd(`${this.name}-${label}`);
    }

    // Group logging
    group(label) {
        console.group(`${this.timestamp()} [${this.name}] ${label}`);
    }

    groupEnd() {
        console.groupEnd();
    }

    // Create child logger
    child(name) {
        return new Logger(`${this.name}:${name}`, this.level);
    }
}

// Create default loggers
export const logger = new Logger('HarmonicAnalyzer');
export const audioLogger = logger.child('Audio');
export const analysisLogger = logger.child('Analysis');
export const uiLogger = logger.child('UI');

// Export Logger class
export { Logger };

// Backward compatibility - global logger
window.logger = logger;