// Diagnostic Panel Module - Add this as js/modules/diagnostic-panel.js

// Create diagnostic panel UI
function createDiagnosticPanel() {
    // Check if panel already exists
    if (document.getElementById('diagnosticPanel')) {
        return;
    }
    
    // Create panel HTML
    const panelHTML = `
        <div id="diagnosticPanel" class="diagnostic-panel">
            <div class="diagnostic-header">
                <h3>🔍 Key Detection Diagnostics</h3>
                <button class="diagnostic-toggle" onclick="toggleDiagnosticPanel()">−</button>
            </div>
            <div class="diagnostic-content">
                <div class="diagnostic-controls">
                    <button class="btn btn-primary" onclick="clearDiagnosticLog()">Clear Log</button>
                    <button class="btn btn-secondary" onclick="copyDiagnosticLog()">Copy to Clipboard</button>
                    <label>
                        <input type="checkbox" id="diagnosticAutoScroll" checked> Auto-scroll
                    </label>
                </div>
                <div id="diagnosticLog" class="diagnostic-log"></div>
            </div>
        </div>
    `;
    
    // Add panel to page
    document.body.insertAdjacentHTML('beforeend', panelHTML);
    
    // Add styles
    addDiagnosticStyles();
    
    // Override console.log to capture output
    interceptConsoleLogs();
}

// Add diagnostic panel styles
function addDiagnosticStyles() {
    if (document.getElementById('diagnosticStyles')) {
        return;
    }
    
    const styles = `
        <style id="diagnosticStyles">
            .diagnostic-panel {
                position: fixed;
                bottom: 0;
                right: 20px;
                width: 600px;
                max-height: 400px;
                background: #1a1a1a;
                border: 2px solid #00ff00;
                border-bottom: none;
                border-radius: 10px 10px 0 0;
                z-index: 10000;
                font-family: 'Courier New', monospace;
                box-shadow: 0 -5px 20px rgba(0, 255, 0, 0.3);
                transition: transform 0.3s ease;
            }
            
            .diagnostic-panel.collapsed {
                transform: translateY(calc(100% - 40px));
            }
            
            .diagnostic-header {
                background: #0a0a0a;
                color: #00ff00;
                padding: 10px 15px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-bottom: 1px solid #00ff00;
                cursor: move;
            }
            
            .diagnostic-header h3 {
                margin: 0;
                font-size: 14px;
                color: #00ff00;
            }
            
            .diagnostic-toggle {
                background: #00ff00;
                color: #000;
                border: none;
                width: 25px;
                height: 25px;
                border-radius: 3px;
                cursor: pointer;
                font-weight: bold;
                font-size: 18px;
                line-height: 1;
            }
            
            .diagnostic-toggle:hover {
                background: #00ffff;
            }
            
            .diagnostic-content {
                padding: 10px;
            }
            
            .diagnostic-controls {
                display: flex;
                gap: 10px;
                margin-bottom: 10px;
                align-items: center;
            }
            
            .diagnostic-controls button {
                padding: 5px 10px;
                font-size: 12px;
            }
            
            .diagnostic-controls label {
                color: #00ff00;
                font-size: 12px;
                display: flex;
                align-items: center;
                gap: 5px;
            }
            
            .diagnostic-log {
                height: 280px;
                overflow-y: auto;
                background: #0a0a0a;
                border: 1px solid #333;
                border-radius: 5px;
                padding: 10px;
                font-size: 11px;
                line-height: 1.4;
            }
            
            .log-entry {
                margin: 2px 0;
                padding: 3px 5px;
                border-left: 3px solid transparent;
            }
            
            .log-entry.info {
                color: #00ff00;
                border-left-color: #00ff00;
            }
            
            .log-entry.pattern {
                color: #00ffff;
                border-left-color: #00ffff;
                background: rgba(0, 255, 255, 0.1);
            }
            
            .log-entry.evidence {
                color: #ffff00;
                border-left-color: #ffff00;
                background: rgba(255, 255, 0, 0.1);
            }
            
            .log-entry.warning {
                color: #ff9900;
                border-left-color: #ff9900;
            }
            
            .log-entry.error {
                color: #ff0000;
                border-left-color: #ff0000;
                background: rgba(255, 0, 0, 0.1);
            }
            
            .log-entry.success {
                color: #00ff00;
                border-left-color: #00ff00;
                background: rgba(0, 255, 0, 0.1);
                font-weight: bold;
            }
            
            .log-key {
                color: #ff00ff;
                font-weight: bold;
            }
            
            .log-value {
                color: #00ffff;
            }
            
            .log-highlight {
                background: rgba(255, 255, 0, 0.2);
                padding: 0 2px;
            }
            
            .diagnostic-log::-webkit-scrollbar {
                width: 8px;
            }
            
            .diagnostic-log::-webkit-scrollbar-track {
                background: #0a0a0a;
            }
            
            .diagnostic-log::-webkit-scrollbar-thumb {
                background: #00ff00;
                border-radius: 4px;
            }
            
            .diagnostic-log::-webkit-scrollbar-thumb:hover {
                background: #00ffff;
            }
        </style>
    `;
    
    document.head.insertAdjacentHTML('beforeend', styles);
}

// Intercept console.log to capture diagnostic output
function interceptConsoleLogs() {
    const originalLog = console.log;
    const logContainer = document.getElementById('diagnosticLog');
    
    console.log = function(...args) {
        // Call original console.log
        originalLog.apply(console, args);
        
        // Format and display in diagnostic panel
        const message = args.map(arg => {
            if (typeof arg === 'object') {
                return JSON.stringify(arg, null, 2);
            }
            return String(arg);
        }).join(' ');
        
        // Parse message type and format accordingly
        let entryClass = 'info';
        let formattedMessage = message;
        
        if (message.includes('Found patterns:')) {
            entryClass = 'pattern';
            formattedMessage = formatPatternMessage(message);
        } else if (message.includes('Key evidence:')) {
            entryClass = 'evidence';
            formattedMessage = formatKeyEvidence(message);
        } else if (message.includes('ii°-V-i') || message.includes('ii-V-I')) {
            entryClass = 'pattern';
            formattedMessage = `<span class="log-highlight">${message}</span>`;
        } else if (message.includes('Skipping dominant')) {
            entryClass = 'warning';
        } else if (message.includes('Chord evidence')) {
            entryClass = 'evidence';
            formattedMessage = formatChordEvidence(message);
        } else if (message.includes('Key for Roman numerals:')) {
            entryClass = 'success';
            formattedMessage = `<span class="log-highlight">${message}</span>`;
        } else if (message.includes('Interval from')) {
            formattedMessage = formatInterval(message);
        }
        
        // Add timestamp
        const timestamp = new Date().toLocaleTimeString('en-US', { 
            hour12: false, 
            hour: '2-digit', 
            minute: '2-digit', 
            second: '2-digit',
            fractionalSecondDigits: 3 
        });
        
        // Create log entry
        const entry = document.createElement('div');
        entry.className = `log-entry ${entryClass}`;
        entry.innerHTML = `<span style="color: #666;">[${timestamp}]</span> ${formattedMessage}`;
        
        logContainer.appendChild(entry);
        
        // Auto-scroll if enabled
        if (document.getElementById('diagnosticAutoScroll').checked) {
            logContainer.scrollTop = logContainer.scrollHeight;
        }
    };
}

// Format pattern detection messages
function formatPatternMessage(message) {
    if (message.includes('Found patterns:')) {
        try {
            const jsonStart = message.indexOf('{');
            if (jsonStart !== -1) {
                const jsonStr = message.substring(jsonStart);
                const patterns = JSON.parse(jsonStr);
                
                let formatted = '<strong>Found patterns:</strong><br>';
                patterns.forEach(p => {
                    formatted += `  • <span class="log-key">${p.type}</span> at position ${p.position}`;
                    formatted += ` (confidence: <span class="log-value">${p.confidence}</span>)<br>`;
                    formatted += `    Chords: ${p.chords.join(' → ')}<br>`;
                });
                return formatted;
            }
        } catch (e) {
            // Fall back to original message if parsing fails
        }
    }
    return message;
}

// Format key evidence messages
function formatKeyEvidence(message) {
    if (message.includes('Key evidence:')) {
        try {
            const jsonStart = message.indexOf('{');
            if (jsonStart !== -1) {
                const jsonStr = message.substring(jsonStart);
                const evidence = JSON.parse(jsonStr);
                
                let formatted = '<strong>Key evidence:</strong><br>';
                
                // Sort by weight
                const sorted = Object.entries(evidence)
                    .sort(([,a], [,b]) => b.totalWeight - a.totalWeight);
                
                sorted.forEach(([key, data]) => {
                    const isTop = data === sorted[0][1];
                    formatted += `  • <span class="log-key" style="${isTop ? 'color: #00ff00;' : ''}">${key}</span>: `;
                    formatted += `weight=<span class="log-value">${data.totalWeight}</span>, `;
                    formatted += `mode=${data.mode}<br>`;
                    
                    if (data.patterns && data.patterns.length > 0) {
                        data.patterns.forEach(p => {
                            formatted += `    - ${p.type} (weight: ${p.weight})<br>`;
                        });
                    }
                });
                
                return formatted;
            }
        } catch (e) {
            // Fall back to original message if parsing fails
        }
    }
    return message;
}

// Format chord evidence messages
function formatChordEvidence(message) {
    const regex = /Chord evidence for ([^:]+): count=(\d+), positions=\[([^\]]*)\], weight=(\d+)/;
    const match = message.match(regex);
    
    if (match) {
        const [, chord, count, positions, weight] = match;
        return `Chord evidence: <span class="log-key">${chord}</span> → ` +
               `count=<span class="log-value">${count}</span>, ` +
               `positions=[${positions}], ` +
               `weight=<span class="log-value" style="font-weight: bold;">${weight}</span>`;
    }
    return message;
}

// Format interval messages
function formatInterval(message) {
    const regex = /Interval from ([^ ]+) to ([^:]+): (\d+) semitones/;
    const match = message.match(regex);
    
    if (match) {
        const [, from, to, semitones] = match;
        return `Interval: <span class="log-key">${from}</span> → <span class="log-key">${to}</span> = ` +
               `<span class="log-value">${semitones}</span> semitones`;
    }
    return message;
}

// Toggle panel visibility
function toggleDiagnosticPanel() {
    const panel = document.getElementById('diagnosticPanel');
    const button = document.querySelector('.diagnostic-toggle');
    
    if (panel.classList.contains('collapsed')) {
        panel.classList.remove('collapsed');
        button.textContent = '−';
    } else {
        panel.classList.add('collapsed');
        button.textContent = '+';
    }
}

// Clear diagnostic log
function clearDiagnosticLog() {
    const logContainer = document.getElementById('diagnosticLog');
    logContainer.innerHTML = '';
    
    // Add cleared message
    const entry = document.createElement('div');
    entry.className = 'log-entry info';
    entry.innerHTML = '<em>Log cleared</em>';
    logContainer.appendChild(entry);
}

// Copy log to clipboard
function copyDiagnosticLog() {
    const logContainer = document.getElementById('diagnosticLog');
    const entries = logContainer.querySelectorAll('.log-entry');
    
    let text = 'Key Detection Diagnostic Log\n';
    text += '============================\n\n';
    
    entries.forEach(entry => {
        // Strip HTML tags for plain text copy
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = entry.innerHTML;
        text += tempDiv.textContent + '\n';
    });
    
    navigator.clipboard.writeText(text).then(() => {
        // Show confirmation
        const confirmEntry = document.createElement('div');
        confirmEntry.className = 'log-entry success';
        confirmEntry.innerHTML = '<em>Log copied to clipboard!</em>';
        logContainer.appendChild(confirmEntry);
        
        if (document.getElementById('diagnosticAutoScroll').checked) {
            logContainer.scrollTop = logContainer.scrollHeight;
        }
    });
}

// Initialize diagnostic panel when module loads
window.createDiagnosticPanel = createDiagnosticPanel;
window.toggleDiagnosticPanel = toggleDiagnosticPanel;
window.clearDiagnosticLog = clearDiagnosticLog;
window.copyDiagnosticLog = copyDiagnosticLog;

// Auto-initialize if DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createDiagnosticPanel);
} else {
    createDiagnosticPanel();
}