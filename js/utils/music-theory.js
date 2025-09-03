// Music Theory Utilities Module

// Complete note mappings including all enharmonic equivalents
const noteToNumber = {
    'C': 0, 'B#': 0,
    'C#': 1, 'Db': 1,
    'D': 2,
    'D#': 3, 'Eb': 3,
    'E': 4, 'Fb': 4,
    'E#': 5, 'F': 5,
    'F#': 6, 'Gb': 6,
    'G': 7,
    'G#': 8, 'Ab': 8,
    'A': 9,
    'A#': 10, 'Bb': 10,
    'B': 11, 'Cb': 11
};

const numberToNote = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

// Chord Parser Class
class ChordParser {
    constructor() {
        this.noteToNumber = noteToNumber;
    }

    parse(chordSymbol) {
        let root = '';
        let remaining = chordSymbol;
        
        const possibleRoots = ['C#', 'Db', 'D#', 'Eb', 'E#', 'Fb', 'F#', 'Gb', 'G#', 'Ab', 'A#', 'Bb', 'B#', 'Cb',
                              'C', 'D', 'E', 'F', 'G', 'A', 'B'];
        
        for (const possibleRoot of possibleRoots) {
            if (remaining.startsWith(possibleRoot)) {
                root = possibleRoot;
                remaining = remaining.substring(possibleRoot.length);
                break;
            }
        }
        
        let quality = 'major';
        let extensions = [];
        let alterations = [];
        let bass = null;
        
        if (remaining.includes('/')) {
            const parts = remaining.split('/');
            remaining = parts[0];
            bass = parts[1];
        }
        
        if (remaining.includes('m') && !remaining.includes('maj')) {
            quality = 'minor';
        } else if (remaining.includes('dim') || remaining.includes('°')) {
            quality = 'diminished';
        } else if (remaining.includes('aug') || remaining.includes('+')) {
            quality = 'augmented';
        } else if (remaining.includes('sus2')) {
            quality = 'sus2';
        } else if (remaining.includes('sus4') || remaining.includes('sus')) {
            quality = 'sus4';
        }
        
        const extensionPattern = /(\d+)/g;
        const matches = remaining.match(extensionPattern);
        if (matches) {
            extensions = matches.map(m => parseInt(m));
        }
        
        if (remaining.includes('b5')) alterations.push('b5');
        if (remaining.includes('#5')) alterations.push('#5');
        if (remaining.includes('b9')) alterations.push('b9');
        if (remaining.includes('#9')) alterations.push('#9');
        if (remaining.includes('#11')) alterations.push('#11');
        if (remaining.includes('b13')) alterations.push('b13');
        
        return {
            original: chordSymbol,
            root: root,
            quality: quality,
            extensions: extensions,
            alterations: alterations,
            bass: bass
        };
    }
}

// Get notes for a chord
function getChordNotes(chord) {
    if (chord.includes('|')) {
        return [chord];
    }
    
    if (chord.includes('(')) {
        return [chord];
    }
    
    let root = '';
    let remaining = chord;
    
    const possibleRoots = ['C#', 'Db', 'D#', 'Eb', 'E#', 'Fb', 'F#', 'Gb', 'G#', 'Ab', 'A#', 'Bb', 'B#', 'Cb',
                           'C', 'D', 'E', 'F', 'G', 'A', 'B'];
    
    for (const possibleRoot of possibleRoots) {
        if (remaining.startsWith(possibleRoot)) {
            root = possibleRoot;
            remaining = remaining.substring(possibleRoot.length);
            break;
        }
    }
    
    const rootNum = noteToNumber[root];
    if (rootNum === undefined) return [root];
    
    let intervals = [0];
    
    if (chord.includes('/')) {
        const parts = chord.split('/');
        const bassNote = parts[1];
        const bassNum = noteToNumber[bassNote];
        if (bassNum !== undefined) {
            intervals.unshift((bassNum - rootNum + 12) % 12);
        }
        remaining = parts[0].substring(root.length);
    }
    
    if (remaining.includes('m') && !remaining.includes('maj')) {
        intervals.push(3, 7);
    } else if (remaining.includes('dim')) {
        intervals.push(3, 6);
    } else if (remaining.includes('aug')) {
        intervals.push(4, 8);
    } else if (remaining.includes('sus2')) {
        intervals.push(2, 7);
    } else if (remaining.includes('sus4')) {
        intervals.push(5, 7);
    } else {
        intervals.push(4, 7);
    }
    
    if (remaining.includes('maj7')) intervals.push(11);
    else if (remaining.includes('7')) intervals.push(10);
    if (remaining.includes('9')) intervals.push(14);
    if (remaining.includes('11')) intervals.push(17);
    if (remaining.includes('13')) intervals.push(21);
    
    const notes = [...new Set(intervals)].map(i => numberToNote[(rootNum + i) % 12]);
    return notes;
}

// Identify chord from notes
function identifyChord(notes) {
    const noteNums = notes.map(n => noteToNumber[n]).sort((a, b) => a - b);
    const root = notes[0];
    const intervals = noteNums.slice(1).map(n => (n - noteNums[0] + 12) % 12);
    
    const chordPatterns = {
        '4,7': '',
        '3,7': 'm',
        '4,7,11': 'maj7',
        '3,7,10': 'm7',
        '4,7,10': '7',
        '3,6': 'dim',
        '4,8': 'aug',
        '3,6,9': 'dim7',
        '3,6,10': 'm7b5',
        '4,7,10,14': '9',
        '3,7,10,14': 'm9',
        '4,7,11,14': 'maj9',
        '2,7': 'sus2',
        '5,7': 'sus4',
        '4,7,9': '6',
        '3,7,9': 'm6'
    };
    
    const intervalStr = intervals.join(',');
    if (chordPatterns[intervalStr] !== undefined) {
        return root + chordPatterns[intervalStr];
    }
    
    return null;
}

// Export for use in other modules
window.noteToNumber = noteToNumber;
window.numberToNote = numberToNote;
window.ChordParser = ChordParser;
window.getChordNotes = getChordNotes;
window.identifyChord = identifyChord;