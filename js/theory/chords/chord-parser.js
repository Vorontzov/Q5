// Chord Symbol Parser
// Parses chord symbols into structured data

import { NoteMappings } from '../notes/note-mappings.js';

export class ChordParser {
    constructor() {
        this.noteToNumber = NoteMappings.noteToNumber;
    }

    // Parse chord symbol into components
    parse(chordSymbol) {
        if (!chordSymbol || typeof chordSymbol !== 'string') {
            return null;
        }

        let root = '';
        let remaining = chordSymbol.trim();
        
        // Extract root note
        const rootParse = NoteMappings.parseRootFromChordSymbol(remaining);
        root = rootParse.root;
        remaining = rootParse.remaining;
        
        if (!root) {
            return null;
        }
        
        let quality = 'major';
        let extensions = [];
        let alterations = [];
        let bass = null;
        let suspended = null;
        
        // Handle slash bass
        if (remaining.includes('/')) {
            const parts = remaining.split('/');
            remaining = parts[0];
            bass = parts[1];
        }
        
        // Parse quality
        quality = this.parseQuality(remaining);
        
        // Parse extensions
        extensions = this.parseExtensions(remaining);
        
        // Parse alterations
        alterations = this.parseAlterations(remaining);
        
        // Parse suspended chords
        suspended = this.parseSuspended(remaining);
        
        return {
            original: chordSymbol,
            root: root,
            quality: quality,
            extensions: extensions,
            alterations: alterations,
            suspended: suspended,
            bass: bass,
            
            // Additional analysis
            isSlashChord: bass !== null,
            hasExtensions: extensions.length > 0,
            hasAlterations: alterations.length > 0,
            isSuspended: suspended !== null
        };
    }

    // Parse chord quality (major, minor, diminished, augmented)
    parseQuality(remaining) {
        const lowerRemaining = remaining.toLowerCase();
        
        // Check for specific quality indicators
        if (lowerRemaining.includes('dim') || remaining.includes('°')) {
            return 'diminished';
        }
        if (lowerRemaining.includes('aug') || remaining.includes('+')) {
            return 'augmented';
        }
        if (lowerRemaining.includes('m') && !lowerRemaining.includes('maj')) {
            return 'minor';
        }
        
        return 'major';
    }

    // Parse chord extensions (7, 9, 11, 13)
    parseExtensions(remaining) {
        const extensions = [];
        
        // Look for numeric extensions
        const extensionPattern = /(\d+)/g;
        let match;
        
        while ((match = extensionPattern.exec(remaining)) !== null) {
            const num = parseInt(match[1]);
            
            // Common chord extensions
            if ([7, 9, 11, 13].includes(num)) {
                extensions.push(num);
            }
            
            // Special cases
            if (num === 6) {
                extensions.push(6);
            }
        }
        
        // Check for 'add' extensions
        const addPattern = /add(\d+)/g;
        while ((match = addPattern.exec(remaining)) !== null) {
            const num = parseInt(match[1]);
            extensions.push(`add${num}`);
        }
        
        return [...new Set(extensions)]; // Remove duplicates
    }

    // Parse chord alterations (b5, #5, b9, #9, #11, b13)
    parseAlterations(remaining) {
        const alterations = [];
        
        // Common alterations
        const alterationPatterns = [
            { pattern: /b5|♭5/, alteration: 'b5' },
            { pattern: /#5|♯5/, alteration: '#5' },
            { pattern: /b9|♭9/, alteration: 'b9' },
            { pattern: /#9|♯9/, alteration: '#9' },
            { pattern: /#11|♯11/, alteration: '#11' },
            { pattern: /b13|♭13/, alteration: 'b13' }
        ];
        
        for (const { pattern, alteration } of alterationPatterns) {
            if (pattern.test(remaining)) {
                alterations.push(alteration);
            }
        }
        
        return alterations;
    }

    // Parse suspended chords
    parseSuspended(remaining) {
        if (remaining.includes('sus2')) {
            return 'sus2';
        }
        if (remaining.includes('sus4') || remaining.includes('sus')) {
            return 'sus4';
        }
        return null;
    }

    // Get seventh type for seventh chords
    parseSeventhType(remaining) {
        if (remaining.includes('maj7') || remaining.includes('M7') || remaining.includes('△7')) {
            return 'major';
        }
        if (remaining.includes('m7') || remaining.includes('-7')) {
            return 'minor';
        }
        if (remaining.includes('7') && !remaining.includes('maj')) {
            return 'dominant';
        }
        if (remaining.includes('dim7') || remaining.includes('°7')) {
            return 'diminished';
        }
        if (remaining.includes('ø7') || remaining.includes('m7b5')) {
            return 'half-diminished';
        }
        
        return 'dominant'; // Default
    }

    // Validate parsed chord
    isValidParse(parseResult) {
        if (!parseResult) return false;
        
        return (
            parseResult.root && 
            NoteMappings.isValidNoteName(parseResult.root) &&
            parseResult.quality &&
            Array.isArray(parseResult.extensions) &&
            Array.isArray(parseResult.alterations)
        );
    }

    // Parse multiple chord symbols
    parseProgression(chordString, separator = ',') {
        if (!chordString) return [];
        
        return chordString
            .split(separator)
            .map(chord => chord.trim())
            .filter(chord => chord.length > 0)
            .map(chord => this.parse(chord))
            .filter(parsed => this.isValidParse(parsed));
    }

    // Get chord complexity score
    getComplexityScore(parseResult) {
        if (!parseResult) return 0;
        
        let score = 1; // Base score for any chord
        
        // Add for extensions
        score += parseResult.extensions.length;
        
        // Add for alterations
        score += parseResult.alterations.length * 1.5;
        
        // Add for slash bass
        if (parseResult.isSlashChord) score += 2;
        
        // Add for suspended chords
        if (parseResult.isSuspended) score += 1;
        
        // Add for diminished/augmented
        if (['diminished', 'augmented'].includes(parseResult.quality)) {
            score += 1.5;
        }
        
        return Math.round(score * 10) / 10;
    }
}

// Export singleton instance for convenience
export const chordParser = new ChordParser();