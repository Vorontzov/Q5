// Improved Harmonic Analysis Module

// Pattern-First Key Detection System with Enhanced Pattern Recognition
class KeyDetector {
    constructor() {
        this.parser = new ChordParser();
        
        // Enhanced pattern weights - prioritize complete progressions
        this.patternKeyImplications = {
            // Complete progressions weighted highest
            'ii7-V7-Imaj7': { 
                weight: 120, 
                getImpliedKey: (chords) => this.getKeyFromTwoFiveOne(chords, 'major')
            },
            'ii7b5-V7-i': { 
                weight: 120, 
                getImpliedKey: (chords) => this.getKeyFromTwoFiveOne(chords, 'minor')
            },
            'ii-V-I': { 
                weight: 110, 
                getImpliedKey: (chords) => this.getKeyFromTwoFiveOne(chords, 'major')
            },
            'ii°-V-i': { 
                weight: 110, 
                getImpliedKey: (chords) => this.getKeyFromTwoFiveOne(chords, 'minor')
            },
            'ii7b5-V7alt-i': { 
                weight: 115, 
                getImpliedKey: (chords) => this.getKeyFromTwoFiveOne(chords, 'minor')
            },
            // Rhythm Changes patterns - high weight
            'I-VI-ii-V': {
                weight: 100,
                getImpliedKey: (chords) => this.getKeyFromRhythmChanges(chords)
            },
            'I-VI-ii-V-iii-VI-ii-V': {
                weight: 130,
                getImpliedKey: (chords) => this.getKeyFromRhythmChanges(chords)
            },
            // Partial progressions weighted lower
            'ii-V': {
                weight: 60, // Reduced from original
                getImpliedKey: (chords) => this.getKeyFromTwoFive(chords)
            },
            'V-I': { 
                weight: 85,
                getImpliedKey: (chords) => this.getKeyFromCadence(chords, 'perfect', 'major')
            },
            'V-i': { 
                weight: 85,
                getImpliedKey: (chords) => this.getKeyFromCadence(chords, 'perfect', 'minor')
            },
            'V7-I': { 
                weight: 90,
                getImpliedKey: (chords) => this.getKeyFromCadence(chords, 'perfect', 'major')
            },
            'V7-i': { 
                weight: 90,
                getImpliedKey: (chords) => this.getKeyFromCadence(chords, 'perfect', 'minor')
            },
            'IV-I': { 
                weight: 60, 
                getImpliedKey: (chords) => this.getKeyFromCadence(chords, 'plagal', 'major')
            },
            'iv-i': { 
                weight: 60, 
                getImpliedKey: (chords) => this.getKeyFromCadence(chords, 'plagal', 'minor')
            },
            'V-vi': { 
                weight: 50,
                getImpliedKey: (chords) => this.getKeyFromDeceptiveCadence(chords)
            },
            'V-bVI': { 
                weight: 55,
                getImpliedKey: (chords) => this.getKeyFromDeceptiveCadenceMinor(chords)
            },
            'vi-ii-V-I': { 
                weight: 100, // Increased for complete cycle
                getImpliedKey: (chords) => this.getKeyFromCircle(chords, 4, 'major')
            },
            'iii-vi-ii-V-I': { 
                weight: 105, // Increased for complete cycle
                getImpliedKey: (chords) => this.getKeyFromCircle(chords, 5, 'major')
            },
            'I-V-vi-IV': { 
                weight: 40, 
                getImpliedKey: (chords) => this.getKeyFromPopProgression(chords, [0, 4, 5, 3])
            },
            'I-vi-IV-V': { 
                weight: 40, 
                getImpliedKey: (chords) => this.getKeyFromPopProgression(chords, [0, 5, 3, 4])
            },
            'vi-IV-I-V': { 
                weight: 35, 
                getImpliedKey: (chords) => this.getKeyFromPopProgression(chords, [5, 3, 0, 4])
            }
        };
    }

    detectKey(chordSequence) {
        // Find ALL patterns, prioritizing longer ones
        const foundPatterns = this.findAllPatterns(chordSequence);
        console.log('Found patterns:', JSON.stringify(foundPatterns, null, 2));
        
        // Collect key evidence from each pattern
        const keyEvidence = {};
        
        foundPatterns.forEach(pattern => {
            const implications = this.getPatternImplications(pattern, chordSequence);
            
            implications.forEach(implication => {
                let keyName = implication.key;
                if (implication.mode === 'minor' && !keyName.includes('m')) {
                    keyName = keyName + 'm';
                } else if (implication.mode === 'minor' && keyName.includes('m')) {
                    keyName = keyName.replace(/m+$/, '');
                }
                
                if (!keyEvidence[keyName]) {
                    keyEvidence[keyName] = {
                        key: keyName,
                        mode: implication.mode,
                        totalWeight: 0,
                        patterns: [],
                        hasCadence: false,
                        hasTonicStart: false,
                        hasTonicEnd: false
                    };
                }
                
                if (pattern.type.includes('V-i') || pattern.type.includes('V-I')) {
                    keyEvidence[keyName].hasCadence = true;
                }
                
                keyEvidence[keyName].totalWeight += implication.weight;
                keyEvidence[keyName].patterns.push({
                    type: pattern.type,
                    chords: pattern.chords,
                    position: pattern.position,
                    weight: implication.weight
                });
            });
        });
        
        this.addChordEvidence(chordSequence, keyEvidence);
        this.applyTonicReinforcement(chordSequence, keyEvidence);
        
        console.log('Key evidence:', JSON.stringify(keyEvidence, null, 2));
        
        const sortedKeys = Object.values(keyEvidence).sort((a, b) => b.totalWeight - a.totalWeight);
        
        if (sortedKeys.length === 0) {
            return this.fallbackKeyDetection(chordSequence);
        }
        
        const bestKey = sortedKeys[0];
        const totalWeight = sortedKeys.reduce((sum, k) => sum + k.totalWeight, 0);
        const confidence = totalWeight > 0 ? bestKey.totalWeight / totalWeight : 0;
        
        return {
            key: bestKey.key,
            mode: bestKey.mode,
            confidence: confidence,
            totalWeight: bestKey.totalWeight,
            patterns: bestKey.patterns,
            alternatives: sortedKeys.slice(1, 4).map(k => ({
                key: k.key,
                mode: k.mode,
                confidence: totalWeight > 0 ? k.totalWeight / totalWeight : 0,
                totalWeight: k.totalWeight,
                patterns: k.patterns
            })),
            detectedPatterns: foundPatterns  // Include the detected patterns for use in analysis
        };
    }

    findAllPatterns(chordSequence) {
        const patterns = [];
        const foundPatternRanges = new Set();
        
        // Check for Rhythm Changes A section first (8 bars)
        if (chordSequence.length >= 8) {
            const eightBarSegment = chordSequence.slice(0, 8);
            if (this.isRhythmChangesA(eightBarSegment)) {
                patterns.push({
                    type: 'I-VI-ii-V-iii-VI-ii-V',
                    chords: eightBarSegment,
                    position: 0,
                    startIndex: 0,
                    endIndex: 7,
                    length: 8,
                    confidence: 1.0,
                    category: 'jazz',
                    name: 'Rhythm Changes A Section'
                });
                // Mark these positions as used
                for (let i = 0; i < 8; i++) {
                    foundPatternRanges.add(i);
                }
            }
        }
        
        // Check for I-VI-ii-V pattern (4 chords)
        for (let i = 0; i <= chordSequence.length - 4; i++) {
            // Skip if already part of a larger pattern
            let skip = false;
            for (let j = i; j < i + 4; j++) {
                if (foundPatternRanges.has(j)) {
                    skip = true;
                    break;
                }
            }
            
            if (!skip) {
                const fourBarSegment = chordSequence.slice(i, i + 4);
                if (this.isOneVITwoFive(fourBarSegment)) {
                    patterns.push({
                        type: 'I-VI-ii-V',
                        chords: fourBarSegment,
                        position: i,
                        startIndex: i,
                        endIndex: i + 3,
                        length: 4,
                        confidence: 1.0,
                        category: 'jazz',
                        name: 'I-VI-ii-V Turnaround'
                    });
                    // Don't mark as used - allow overlap with other patterns
                }
            }
        }
        
        // Check longer patterns first (prioritize complete progressions)
        for (let length = Math.min(5, chordSequence.length); length >= 2; length--) {
            for (let i = 0; i <= chordSequence.length - length; i++) {
                // Skip if this range overlaps with a longer pattern already found
                let overlaps = false;
                for (let j = i; j < i + length; j++) {
                    if (foundPatternRanges.has(j)) {
                        overlaps = true;
                        break;
                    }
                }
                
                if (!overlaps) {
                    const segment = chordSequence.slice(i, i + length);
                    const identifiedPatterns = this.identifyPattern(segment);
                    
                    identifiedPatterns.forEach(pattern => {
                        // Only add if it's a high-confidence pattern
                        if (pattern.confidence >= 0.9) {
                            patterns.push({
                                type: pattern.type,
                                chords: segment,
                                position: i,
                                startIndex: i,
                                endIndex: i + length - 1,
                                length: length,
                                confidence: pattern.confidence,
                                category: pattern.category || 'cadence',
                                name: pattern.name || pattern.type
                            });
                            
                            // Mark these positions as used for complete patterns
                            if (pattern.type.includes('ii') && pattern.type.includes('V') && pattern.type.includes('I')) {
                                for (let j = i; j < i + length; j++) {
                                    foundPatternRanges.add(j);
                                }
                            }
                        }
                    });
                }
            }
        }
        
        // Check for circle progressions that may have been found in logs
        for (let length = 5; length >= 4; length--) {
            for (let i = 0; i <= chordSequence.length - length; i++) {
                const segment = chordSequence.slice(i, i + length);
                const circleType = this.identifyCircleProgression(segment);
                if (circleType && !this.patternAlreadyFound(patterns, i, i + length - 1)) {
                    patterns.push({
                        type: circleType,
                        chords: segment,
                        position: i,
                        startIndex: i,
                        endIndex: i + length - 1,
                        length: length,
                        confidence: 0.95,
                        category: 'circle',
                        name: circleType
                    });
                }
            }
        }
        
        // Then check for non-consecutive ii-V-I patterns
        for (let i = 0; i < chordSequence.length - 2; i++) {
            for (let j = i + 1; j < chordSequence.length - 1; j++) {
                for (let k = j + 1; k < chordSequence.length; k++) {
                    if (k - i > 6) continue;
                    
                    const chord1 = chordSequence[i];
                    const chord2 = chordSequence[j];
                    const chord3 = chordSequence[k];
                    const testSegment = [chord1, chord2, chord3];
                    
                    if (this.isTwoFiveOneMinor(testSegment)) {
                        console.log(`Found non-consecutive ii°-V-i: ${testSegment.join(' - ')} at positions ${i}, ${j}, ${k}`);
                        patterns.push({
                            type: 'ii°-V-i',
                            chords: testSegment,
                            position: i,
                            startIndex: i,
                            endIndex: k,
                            actualPositions: [i, j, k],
                            length: k - i + 1,
                            confidence: 0.95,
                            nonConsecutive: true,
                            category: 'jazz',
                            name: 'Minor ii-V-i'
                        });
                    }
                    
                    if (this.isTwoFiveOne(testSegment)) {
                        console.log(`Found non-consecutive ii-V-I: ${testSegment.join(' - ')} at positions ${i}, ${j}, ${k}`);
                        patterns.push({
                            type: 'ii-V-I',
                            chords: testSegment,
                            position: i,
                            startIndex: i,
                            endIndex: k,
                            actualPositions: [i, j, k],
                            length: k - i + 1,
                            confidence: 0.95,
                            nonConsecutive: true,
                            category: 'jazz',
                            name: 'ii-V-I'
                        });
                    }
                }
            }
        }
        
        return patterns;
    }

    patternAlreadyFound(patterns, startIndex, endIndex) {
        return patterns.some(p => 
            p.startIndex === startIndex && p.endIndex === endIndex
        );
    }

    isRhythmChangesA(chords) {
        if (chords.length !== 8) return false;
        
        // Check for I-VI-ii-V-iii-VI-ii-V pattern
        const roots = chords.map(c => this.getChordRoot(c));
        const qualities = chords.map(c => this.getChordQuality(c));
        
        // Get the key from the first chord (should be I)
        const keyRoot = roots[0];
        
        // Check intervals from the key
        const expectedIntervals = [0, 9, 2, 7, 4, 9, 2, 7]; // I, VI, ii, V, iii, VI, ii, V
        const expectedQualities = ['major', 'dominant', 'minor', 'dominant', 'minor', 'dominant', 'minor', 'dominant'];
        
        for (let i = 0; i < 8; i++) {
            const interval = this.getSemitoneInterval(keyRoot, roots[i]);
            if (interval !== expectedIntervals[i]) return false;
            if (qualities[i] !== expectedQualities[i]) return false;
        }
        
        return true;
    }

    isOneVITwoFive(chords) {
        if (chords.length !== 4) return false;
        
        const roots = chords.map(c => this.getChordRoot(c));
        const qualities = chords.map(c => this.getChordQuality(c));
        
        // Get the key from the first chord (should be I)
        const keyRoot = roots[0];
        
        // Check intervals: I (0), VI (9), ii (2), V (7)
        const expectedIntervals = [0, 9, 2, 7];
        const expectedQualities = ['major', 'dominant', 'minor', 'dominant'];
        
        for (let i = 0; i < 4; i++) {
            const interval = this.getSemitoneInterval(keyRoot, roots[i]);
            if (interval !== expectedIntervals[i]) return false;
            if (qualities[i] !== expectedQualities[i]) return false;
        }
        
        return true;
    }

    getKeyFromRhythmChanges(chords) {
        const tonic = this.getChordRoot(chords[0]);
        return { key: tonic, mode: 'major' };
    }

    identifyPattern(chordSegment) {
        const patterns = [];
        
        // Check for ii-V-I patterns first (3 chords) - highest priority
        if (chordSegment.length === 3) {
            console.log('Checking 3-chord segment:', chordSegment);
            
            // Check for standard ii-V-I with seventh chords
            if (this.isTwoFiveOneWithSevenths(chordSegment)) {
                console.log('Found ii7-V7-Imaj7 pattern!');
                patterns.push({ 
                    type: 'ii7-V7-Imaj7', 
                    confidence: 1.0,
                    category: 'jazz',
                    name: 'ii7-V7-Imaj7'
                });
                return patterns; // Return immediately to prevent partial pattern detection
            }
            
            if (this.isTwoFiveOne(chordSegment)) {
                console.log('Found ii-V-I pattern!');
                patterns.push({ 
                    type: 'ii-V-I', 
                    confidence: 1.0,
                    category: 'jazz',
                    name: 'ii-V-I'
                });
                return patterns;
            }
            
            if (this.isTwoFiveOneMinor(chordSegment)) {
                console.log('Found ii°-V-i pattern!');
                patterns.push({ 
                    type: 'ii°-V-i', 
                    confidence: 1.0,
                    category: 'jazz',
                    name: 'Minor ii-V-i'
                });
                return patterns;
            }
        }
        
        // Only check for partial patterns if no complete pattern was found
        if (patterns.length === 0 && chordSegment.length === 2) {
            // Check for ii-V without the I
            if (this.isTwoFive(chordSegment)) {
                patterns.push({ 
                    type: 'ii-V', 
                    confidence: 0.8,
                    category: 'cadence',
                    name: 'ii-V Half Cadence'
                });
            } else {
                const cadenceType = this.identifyCadence(chordSegment);
                if (cadenceType) {
                    console.log('Found cadence:', cadenceType);
                    patterns.push({ 
                        type: cadenceType, 
                        confidence: 0.9,
                        category: 'cadence',
                        name: this.getCadenceName(cadenceType)
                    });
                }
            }
        }
        
        // Check for circle progressions (4-5 chords)
        if (chordSegment.length >= 4) {
            const circleType = this.identifyCircleProgression(chordSegment);
            if (circleType) {
                console.log('Found circle progression:', circleType);
                patterns.push({ 
                    type: circleType, 
                    confidence: 0.85,
                    category: 'circle',
                    name: circleType
                });
            }
        }
        
        // Check for pop progressions (4 chords)
        if (chordSegment.length === 4) {
            const popType = this.identifyPopProgression(chordSegment);
            if (popType) {
                console.log('Found pop progression:', popType);
                patterns.push({ 
                    type: popType, 
                    confidence: 0.7,
                    category: 'pop',
                    name: popType
                });
            }
        }
        
        return patterns;
    }

    getCadenceName(cadenceType) {
        const cadenceNames = {
            'V-I': 'Perfect Authentic Cadence',
            'V-i': 'Perfect Authentic Cadence (minor)',
            'V7-I': 'Dominant 7th Cadence',
            'V7-i': 'Dominant 7th Cadence (minor)',
            'IV-I': 'Plagal Cadence',
            'iv-i': 'Plagal Cadence (minor)',
            'V-vi': 'Deceptive Cadence',
            'V-bVI': 'Deceptive Cadence (minor)',
            'ii-V': 'ii-V Half Cadence'
        };
        return cadenceNames[cadenceType] || cadenceType;
    }

    // New method to specifically check for ii7-V7-Imaj7 with proper seventh qualities
    isTwoFiveOneWithSevenths(chords) {
        if (chords.length !== 3) return false;
        
        const roots = chords.map(c => this.getChordRoot(c));
        const qualities = chords.map(c => this.getDetailedChordQuality(c));
        
        const interval1to2 = this.getSemitoneInterval(roots[0], roots[1]);
        const interval2to3 = this.getSemitoneInterval(roots[1], roots[2]);
        
        const validFirstInterval = (interval1to2 === 5);
        const validSecondInterval = (interval2to3 === 5 || interval2to3 === 7);
        
        // Check for specific seventh chord qualities
        const isMinor7 = qualities[0].base === 'minor' && qualities[0].seventh === '7';
        const isDominant7 = qualities[1].base === 'major' && qualities[1].seventh === '7' && !qualities[1].isMajor7;
        const isMajor7 = qualities[2].base === 'major' && qualities[2].isMajor7;
        
        return validFirstInterval && validSecondInterval && isMinor7 && isDominant7 && isMajor7;
    }

    // New method to check for ii-V without the I
    isTwoFive(chords) {
        if (chords.length !== 2) return false;
        
        const roots = chords.map(c => this.getChordRoot(c));
        const qualities = chords.map(c => this.getChordQuality(c));
        
        const interval = this.getSemitoneInterval(roots[0], roots[1]);
        
        return interval === 5 && qualities[0] === 'minor' && qualities[1] === 'dominant';
    }

    // Enhanced method to get detailed chord quality including seventh type
    getDetailedChordQuality(chord) {
        const baseChord = chord.split('/')[0];
        
        let result = {
            base: 'major',
            seventh: null,
            isMajor7: false
        };
        
        // Check for half-diminished
        if (baseChord.includes('m7b5') || baseChord.includes('ø')) {
            result.base = 'diminished';
            result.seventh = '7';
            return result;
        }
        
        // Check for diminished
        if (baseChord.includes('dim') || baseChord.includes('°')) {
            result.base = 'diminished';
            if (baseChord.includes('7')) result.seventh = '7';
            return result;
        }
        
        // Check for augmented
        if (baseChord.includes('aug') || baseChord.includes('+')) {
            result.base = 'augmented';
            if (baseChord.includes('7')) result.seventh = '7';
            return result;
        }
        
        // Check for minor
        if (baseChord.includes('m') && !baseChord.includes('maj')) {
            result.base = 'minor';
        }
        
        // Check for seventh types
        if (baseChord.includes('maj7') || baseChord.includes('M7')) {
            result.seventh = '7';
            result.isMajor7 = true;
        } else if (baseChord.includes('7')) {
            result.seventh = '7';
            result.isMajor7 = false;
        }
        
        return result;
    }

    // New method to get key from ii-V progression
    getKeyFromTwoFive(chords) {
        // The key is a perfect fifth below the ii chord
        const iiRoot = this.getChordRoot(chords[0]);
        const tonicRoot = this.transposeNote(iiRoot, -2); // Down a whole step
        return { key: tonicRoot, mode: 'major' };
    }

    // Keep all other existing methods...
    isTwoFiveOne(chords) {
        if (chords.length !== 3) return false;
        
        const roots = chords.map(c => this.getChordRoot(c));
        const qualities = chords.map(c => this.getChordQuality(c));
        
        const interval1to2 = this.getSemitoneInterval(roots[0], roots[1]);
        const interval2to3 = this.getSemitoneInterval(roots[1], roots[2]);
        
        const validFirstInterval = (interval1to2 === 5);
        const validSecondInterval = (interval2to3 === 5 || interval2to3 === 7);
        
        return validFirstInterval && validSecondInterval && 
               qualities[0] === 'minor' && qualities[1] === 'dominant' && qualities[2] === 'major';
    }

    isTwoFiveOneMinor(chords) {
        if (chords.length !== 3) return false;
        
        const roots = chords.map(c => this.getChordRoot(c));
        
        const isHalfDim = chords[0].includes('m7b5') || 
                         chords[0].includes('dim') || 
                         chords[0].includes('°') ||
                         chords[0].includes('ø');
        
        const isDominant = chords[1].includes('7') && 
                          !chords[1].includes('m7') && 
                          !chords[1].includes('maj7');
        
        const isMinorTonic = chords[2].includes('m') && 
                            !chords[2].includes('dim') && 
                            !chords[2].includes('maj');
        
        if (!isHalfDim || !isDominant || !isMinorTonic) {
            return false;
        }
        
        const interval1to2 = this.getSemitoneInterval(roots[0], roots[1]);
        const interval2to3 = this.getSemitoneInterval(roots[1], roots[2]);
        
        const validFirstInterval = (interval1to2 === 5);
        const validSecondInterval = (interval2to3 === 5);
        
        console.log(`Testing ii°-V-i: ${roots.join('-')}, intervals: ${interval1to2}, ${interval2to3}, valid: ${validFirstInterval && validSecondInterval}`);
        
        return validFirstInterval && validSecondInterval;
    }

    // All other existing methods remain the same...
    identifyCadence(chords) {
        if (chords.length !== 2) return null;
        
        const roots = chords.map(c => this.getChordRoot(c));
        const qualities = chords.map(c => this.getChordQuality(c));
        
        const interval = this.getSemitoneInterval(roots[0], roots[1]);
        
        if ((interval === 5 || interval === 7) && qualities[0] === 'dominant') {
            return qualities[1] === 'major' ? 'V-I' : 'V-i';
        }
        
        if ((interval === 7 || interval === 5) && qualities[0] !== 'dominant' && qualities[0] !== 'diminished') {
            if (qualities[0] === 'major' && qualities[1] === 'major') {
                return 'IV-I';
            }
            if (qualities[0] === 'minor' && qualities[1] === 'minor') {
                return 'iv-i';
            }
        }
        
        if (qualities[0] === 'dominant') {
            if (qualities[1] === 'minor' && interval === 9) {
                return 'V-vi';
            }
            if (qualities[1] === 'major' && interval === 8) {
                return 'V-bVI';
            }
        }
        
        return null;
    }

    // Include all other existing methods from the original...
    identifyCircleProgression(chords) {
        const roots = chords.map(c => this.getChordRoot(c));
        let isCircle = true;
        
        for (let i = 0; i < roots.length - 1; i++) {
            const interval = this.getSemitoneInterval(roots[i], roots[i + 1]);
            if (interval !== 5 && interval !== 7) {
                isCircle = false;
                break;
            }
        }
        
        if (isCircle) {
            if (chords.length === 4) return 'vi-ii-V-I';
            if (chords.length === 5) return 'iii-vi-ii-V-I';
        }
        
        return null;
    }

    identifyPopProgression(chords) {
        if (chords.length !== 4) return null;
        
        const roots = chords.map(c => this.getChordRoot(c));
        
        const firstRoot = roots[0];
        const pattern = roots.map(root => {
            return this.getSemitoneInterval(firstRoot, root);
        });
        
        const popPatterns = {
            '0,7,9,5': 'I-V-vi-IV',
            '0,9,5,7': 'I-vi-IV-V',
            '0,5,0,7': 'vi-IV-I-V'
        };
        
        const patternStr = pattern.join(',');
        return popPatterns[patternStr] || null;
    }

    getPatternImplications(pattern, fullSequence) {
        const implications = [];
        const handler = this.patternKeyImplications[pattern.type];
        
        if (handler) {
            const impliedKeys = handler.getImpliedKey.call(this, pattern.chords);
            
            let positionMultiplier = this.getPositionMultiplier(pattern.position, fullSequence.length);
            
            if (pattern.isFinalCadence) {
                positionMultiplier *= 1.5;
            }
            
            if (Array.isArray(impliedKeys)) {
                impliedKeys.forEach(key => {
                    implications.push({
                        key: key.key,
                        mode: key.mode,
                        weight: handler.weight * pattern.confidence * positionMultiplier
                    });
                });
            } else if (impliedKeys) {
                implications.push({
                    key: impliedKeys.key,
                    mode: impliedKeys.mode,
                    weight: handler.weight * pattern.confidence * positionMultiplier
                });
            }
        }
        
        return implications;
    }

    getKeyFromTwoFiveOne(chords, mode) {
        const tonic = this.getChordRoot(chords[2]);
        return { key: tonic, mode: mode };
    }

    getKeyFromCadence(chords, cadenceType, mode) {
        const tonic = this.getChordRoot(chords[1]);
        return { key: tonic, mode: mode };
    }

    getKeyFromDeceptiveCadence(chords) {
        const viRoot = this.getChordRoot(chords[1]);
        const tonicRoot = this.transposeNote(viRoot, 3);
        return { key: tonicRoot, mode: 'major' };
    }

    getKeyFromDeceptiveCadenceMinor(chords) {
        const bVIRoot = this.getChordRoot(chords[1]);
        const tonicRoot = this.transposeNote(bVIRoot, -8);
        return { key: tonicRoot, mode: 'minor' };
    }

    getKeyFromCircle(chords, length, mode) {
        const tonic = this.getChordRoot(chords[length - 1]);
        return { key: tonic, mode: mode };
    }

    getKeyFromPopProgression(chords, intervalPattern) {
        const tonicIndex = intervalPattern.indexOf(0);
        if (tonicIndex >= 0) {
            const tonic = this.getChordRoot(chords[tonicIndex]);
            return { key: tonic, mode: 'major' };
        }
        return null;
    }

    applyTonicReinforcement(chordSequence, keyEvidence) {
        const firstRoot = this.getChordRoot(chordSequence[0]);
        const lastRoot = this.getChordRoot(chordSequence[chordSequence.length - 1]);
        
        Object.entries(keyEvidence).forEach(([keyName, evidence]) => {
            const keyRoot = keyName.replace(/m$/, '');
            let reinforcementBonus = 0;
            
            if (keyRoot === firstRoot) {
                evidence.hasTonicStart = true;
                reinforcementBonus += 30;
            }
            
            if (keyRoot === lastRoot) {
                evidence.hasTonicEnd = true;
                reinforcementBonus += 30;
            }
            
            if (evidence.hasTonicStart && evidence.hasTonicEnd) {
                reinforcementBonus += 50;
                console.log(`Strong tonic reinforcement for ${keyName}: starts and ends on tonic`);
            }
            
            if (evidence.hasCadence && (evidence.hasTonicEnd || evidence.hasTonicStart)) {
                reinforcementBonus += 40;
                console.log(`Cadence reinforcement for ${keyName}: has V-i/V-I cadence`);
            }
            
            if (reinforcementBonus > 0) {
                evidence.totalWeight += reinforcementBonus;
                evidence.patterns.push({
                    type: 'tonic-reinforcement',
                    weight: reinforcementBonus
                });
            }
        });
    }

    addChordEvidence(chordSequence, keyEvidence) {
        const chordCounts = {};
        
        chordSequence.forEach((chord, index) => {
            const root = this.getChordRoot(chord);
            const quality = this.getChordQuality(chord);
            
            if (quality === 'dominant') {
                console.log(`Skipping dominant chord ${chord} from tonic evidence`);
                return;
            }
            
            if (!chordCounts[root]) {
                chordCounts[root] = { 
                    count: 0, 
                    positions: [],
                    qualities: []
                };
            }
            chordCounts[root].count++;
            chordCounts[root].positions.push(index);
            chordCounts[root].qualities.push(quality);
        });
        
        Object.entries(chordCounts).forEach(([root, data]) => {
            const minorCount = data.qualities.filter(q => q === 'minor').length;
            const majorCount = data.qualities.filter(q => q === 'major').length;
            
            let keyName = root;
            let mode = 'major';
            
            if (minorCount > majorCount) {
                mode = 'minor';
            }
            
            let weight = data.count * 15;
            
            if (data.positions.includes(0)) weight += 50;
            if (data.positions.includes(chordSequence.length - 1)) weight += 50;
            
            if (data.count >= 3) weight += 30;
            
            console.log(`Chord evidence for ${keyName}: count=${data.count}, positions=${data.positions}, weight=${weight}`);
            
            if (!keyEvidence[keyName]) {
                keyEvidence[keyName] = {
                    key: keyName,
                    mode: mode,
                    totalWeight: 0,
                    patterns: [],
                    hasCadence: false,
                    hasTonicStart: false,
                    hasTonicEnd: false
                };
            }
            
            keyEvidence[keyName].totalWeight += weight;
            keyEvidence[keyName].patterns.push({
                type: 'tonic-frequency',
                weight: weight
            });
        });
    }

    getPositionMultiplier(position, totalLength) {
        if (position === 0) return 1.3;
        if (position >= totalLength - 3) return 1.4;
        return 1.0;
    }

    fallbackKeyDetection(chordSequence) {
        const firstChord = chordSequence[0];
        const lastChord = chordSequence[chordSequence.length - 1];
        const root = this.getChordRoot(lastChord);
        const quality = this.getChordQuality(lastChord);
        
        return {
            key: root,
            mode: quality === 'minor' ? 'minor' : 'major',
            confidence: 0.3,
            totalWeight: 10,
            patterns: [],
            alternatives: [],
            detectedPatterns: []
        };
    }

    getChordRoot(chord) {
        const possibleRoots = ['C#', 'Db', 'D#', 'Eb', 'E#', 'Fb', 'F#', 'Gb', 'G#', 'Ab', 'A#', 'Bb', 'B#', 'Cb',
                               'C', 'D', 'E', 'F', 'G', 'A', 'B'];
        
        const baseChord = chord.split('/')[0];
        
        for (const root of possibleRoots) {
            if (baseChord.startsWith(root)) {
                return root;
            }
        }
        return baseChord;
    }

    getChordQuality(chord) {
        const baseChord = chord.split('/')[0];
        
        if (baseChord.includes('m7b5') || baseChord.includes('ø')) {
            return 'diminished';
        }
        
        if (baseChord.includes('dim') || baseChord.includes('°')) {
            return 'diminished';
        }
        
        if (baseChord.includes('aug') || baseChord.includes('+')) {
            return 'augmented';
        }
        
        if (baseChord.includes('7') && !baseChord.includes('maj') && !baseChord.includes('m')) {
            return 'dominant';
        }
        
        if (baseChord.includes('m') && !baseChord.includes('maj')) {
            return 'minor';
        }
        
        return 'major';
    }

    getSemitoneInterval(note1, note2) {
        const noteToNumber = {
            'C': 0, 'B#': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3,
            'E': 4, 'Fb': 4, 'E#': 5, 'F': 5, 'F#': 6, 'Gb': 6,
            'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10,
            'B': 11, 'Cb': 11
        };
        
        const num1 = noteToNumber[note1];
        const num2 = noteToNumber[note2];
        
        if (num1 === undefined || num2 === undefined) {
            console.log('Invalid notes for interval:', note1, note2);
            return 0;
        }
        
        const interval = (num2 - num1 + 12) % 12;
        console.log(`Interval from ${note1} to ${note2}: ${interval} semitones`);
        return interval;
    }

    transposeNote(note, semitones) {
        const noteToNumber = {
            'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5,
            'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11
        };
        const numberToNote = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
        
        const sharpMap = { 'Db': 'C#', 'Eb': 'D#', 'Gb': 'F#', 'Ab': 'G#', 'Bb': 'A#' };
        const mappedNote = sharpMap[note] || note;
        
        const num = noteToNumber[mappedNote];
        if (num === undefined) return note;
        
        const newNum = (num + semitones + 12) % 12;
        return numberToNote[newNum];
    }

    getRelativeMinor(majorKey) {
        const relativeMinors = {
            'C': 'Am', 'G': 'Em', 'D': 'Bm', 'A': 'F#m', 'E': 'C#m', 'B': 'G#m',
            'F#': 'D#m', 'Gb': 'Ebm', 'Db': 'Bbm', 'Ab': 'Fm', 'Eb': 'Cm', 'Bb': 'Gm', 'F': 'Dm'
        };
        return relativeMinors[majorKey] || majorKey + 'm';
    }
}

// Enhanced Roman numeral converter with proper seventh chord notation and chromatic chord handling
class RomanNumeralConverter {
    constructor() {
        this.parser = new ChordParser();
        
        this.majorScaleDegrees = {
            0: 'I', 1: 'bII', 2: 'II', 3: 'bIII', 4: 'III', 5: 'IV',
            6: '#IV', 7: 'V', 8: 'bVI', 9: 'VI', 10: 'bVII', 11: 'VII'
        };
        
        this.minorScaleDegrees = {
            0: 'i', 1: 'bii', 2: 'ii', 3: 'bIII', 4: 'III', 5: 'iv',
            6: '#iv', 7: 'V', 8: 'bVI', 9: 'VI', 10: 'bVII', 11: 'vii'
        };
    }

    chordToRomanNumeral(chord, key) {
        const parsedChord = typeof chord === 'string' ? this.parser.parse(chord) : chord;
        
        let keyRoot = key;
        let isMinorKey = false;
        
        if (key.toLowerCase().includes('m')) {
            keyRoot = key.replace(/m/gi, '');
            isMinorKey = true;
        }
        
        const keyRootNum = this.getNoteNumber(keyRoot);
        const chordRootNum = this.getNoteNumber(parsedChord.root);
        
        if (keyRootNum === undefined || chordRootNum === undefined) {
            return chord;
        }
        
        const interval = (chordRootNum - keyRootNum + 12) % 12;
        
        // Special handling for chromatic chords
        // E diminished in Bb major is #iv° (E is the raised 4th degree)
        const scaleDegrees = isMinorKey ? this.minorScaleDegrees : this.majorScaleDegrees;
        let romanNumeral = scaleDegrees[interval];
        
        const chordQuality = this.getEnhancedChordQuality(parsedChord);
        
        // Apply proper case based on chord quality
        if (chordQuality.base === 'major' || chordQuality.base === 'dominant') {
            romanNumeral = romanNumeral.toUpperCase();
        } else if (chordQuality.base === 'minor') {
            romanNumeral = romanNumeral.toLowerCase();
        } else if (chordQuality.base === 'diminished') {
            romanNumeral = romanNumeral.toLowerCase().replace('#', '#').replace('b', 'b') + '°';
        } else if (chordQuality.base === 'augmented') {
            romanNumeral = romanNumeral.toUpperCase() + '+';
        }
        
        // Add proper seventh notation
        if (chordQuality.hasSeventh) {
            if (chordQuality.seventhType === 'major7') {
                romanNumeral += 'maj7';
            } else if (chordQuality.seventhType === 'dominant7') {
                romanNumeral += '7';
            } else if (chordQuality.seventhType === 'minor7') {
                // For minor chords with minor seventh, just add 7
                if (!romanNumeral.includes('°')) {
                    romanNumeral += '7';
                }
            } else if (chordQuality.seventhType === 'diminished7') {
                if (!romanNumeral.includes('7')) {
                    romanNumeral += '7';
                }
            } else if (chordQuality.seventhType === 'half-diminished7') {
                // Already handled with ° symbol
                if (!romanNumeral.includes('7')) {
                    romanNumeral += '7';
                }
            }
        }
        
        // Add extensions if not already included
        if (parsedChord.extensions.length > 0 && !romanNumeral.includes('7') && !romanNumeral.includes('9')) {
            const highestExtension = Math.max(...parsedChord.extensions);
            if (highestExtension > 7) {
                romanNumeral += highestExtension;
            }
        }
        
        // Handle slash chords
        if (parsedChord.bass) {
            const bassNum = this.getNoteNumber(parsedChord.bass);
            const bassInterval = (bassNum - keyRootNum + 12) % 12;
            const bassDegree = scaleDegrees[bassInterval];
            romanNumeral += '/' + bassDegree;
        }
        
        return romanNumeral;
    }

    getEnhancedChordQuality(parsedChord) {
        const result = {
            base: 'major',
            hasSeventh: false,
            seventhType: null
        };
        
        const orig = parsedChord.original;
        
        // Check for half-diminished
        if (orig.includes('m7b5') || orig.includes('ø')) {
            result.base = 'diminished';
            result.hasSeventh = true;
            result.seventhType = 'half-diminished7';
            return result;
        }
        
        // Check for full diminished
        if (parsedChord.quality === 'diminished') {
            result.base = 'diminished';
            if (orig.includes('7')) {
                result.hasSeventh = true;
                result.seventhType = 'diminished7';
            }
            return result;
        }
        
        // Check for augmented
        if (parsedChord.quality === 'augmented') {
            result.base = 'augmented';
            if (orig.includes('maj7')) {
                result.hasSeventh = true;
                result.seventhType = 'major7';
            } else if (orig.includes('7')) {
                result.hasSeventh = true;
                result.seventhType = 'dominant7';
            }
            return result;
        }
        
        // Check for minor
        if (parsedChord.quality === 'minor') {
            result.base = 'minor';
            if (orig.includes('maj7') || orig.includes('M7')) {
                result.hasSeventh = true;
                result.seventhType = 'major7';  // Minor-major seventh
            } else if (orig.includes('7')) {
                result.hasSeventh = true;
                result.seventhType = 'minor7';
            }
            return result;
        }
        
        // Major or dominant
        if (orig.includes('maj7') || orig.includes('M7')) {
            result.base = 'major';
            result.hasSeventh = true;
            result.seventhType = 'major7';
        } else if (orig.includes('7') && !orig.includes('m')) {
            result.base = 'dominant';
            result.hasSeventh = true;
            result.seventhType = 'dominant7';
        }
        
        return result;
    }

    getNoteNumber(note) {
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
        return noteToNumber[note];
    }
}

// Enhanced Pattern Analyzer that uses detected patterns from key detection
class PatternAnalyzer {
    constructor() {
        this.database = progressionDatabase;
        this.converter = new RomanNumeralConverter();
    }

    analyzePatterns(romanNumeralSequence, detectedPatterns = []) {
        // If we have detected patterns from key detection, use those first
        if (detectedPatterns && detectedPatterns.length > 0) {
            // Convert detected patterns to the format expected by the display
            const formattedPatterns = detectedPatterns.map(pattern => ({
                name: pattern.name || pattern.type,
                category: pattern.category || this.categorizePattern(pattern.type),
                style: pattern.style || this.getStyleFromPattern(pattern.type),
                startIndex: pattern.startIndex || pattern.position,
                endIndex: pattern.endIndex || (pattern.position + pattern.length - 1),
                similarity: pattern.confidence || 1.0,
                matched: romanNumeralSequence.slice(
                    pattern.startIndex || pattern.position, 
                    (pattern.endIndex || (pattern.position + pattern.length)) + 1
                ),
                pattern: pattern.chords || []
            }));
            
            return this.removeOverlapping(formattedPatterns);
        }
        
        // Fallback to database pattern matching if no patterns detected
        const allPatterns = this.flattenDatabase();
        const foundPatterns = [];
        
        allPatterns.forEach(patternObj => {
            const pattern = patternObj.pattern;
            
            for (let i = 0; i <= romanNumeralSequence.length - pattern.length; i++) {
                const window = romanNumeralSequence.slice(i, i + pattern.length);
                const similarity = this.calculateSimilarity(window, pattern);
                
                if (similarity >= 0.8) {
                    foundPatterns.push({
                        ...patternObj,
                        startIndex: i,
                        endIndex: i + pattern.length - 1,
                        similarity: similarity,
                        matched: window
                    });
                }
            }
        });
        
        foundPatterns.sort((a, b) => {
            if (b.similarity !== a.similarity) return b.similarity - a.similarity;
            return a.startIndex - b.startIndex;
        });
        
        return this.removeOverlapping(foundPatterns);
    }

    categorizePattern(patternType) {
        if (patternType.includes('ii') && patternType.includes('V')) return 'jazz';
        if (patternType.includes('I-VI-ii-V')) return 'jazz';
        if (patternType.includes('Rhythm Changes')) return 'jazz';
        if (patternType.includes('V-I') || patternType.includes('V-i')) return 'cadence';
        if (patternType.includes('IV-I') || patternType.includes('iv-i')) return 'cadence';
        if (patternType.includes('circle') || patternType.includes('vi-ii-V')) return 'circle';
        if (patternType.includes('iii-vi-ii-V')) return 'circle';
        if (patternType.includes('I-V-vi-IV') || patternType.includes('vi-IV-I-V')) return 'pop';
        return 'other';
    }

    getStyleFromPattern(patternType) {
        if (patternType.includes('ii7-V7-Imaj7')) return 'jazz';
        if (patternType.includes('ii-V-I')) return 'jazz';
        if (patternType.includes('ii°-V-i')) return 'jazz-minor';
        if (patternType.includes('I-VI-ii-V')) return 'jazz-rhythm-changes';
        if (patternType.includes('Rhythm Changes')) return 'jazz-rhythm-changes';
        if (patternType.includes('V-I')) return 'classical';
        if (patternType.includes('IV-I')) return 'classical';
        if (patternType.includes('I-V-vi-IV')) return 'pop';
        return null;
    }

    flattenDatabase() {
        const patterns = [];
        
        function extract(obj, path = []) {
            for (const key in obj) {
                if (Array.isArray(obj[key])) {
                    obj[key].forEach(pattern => {
                        patterns.push({
                            ...pattern,
                            path: [...path, key]
                        });
                    });
                } else if (typeof obj[key] === 'object') {
                    extract(obj[key], [...path, key]);
                }
            }
        }
        
        extract(this.database);
        return patterns;
    }

    calculateSimilarity(seq1, seq2) {
        if (seq1.length !== seq2.length) return 0;
        
        let matches = 0;
        for (let i = 0; i < seq1.length; i++) {
            if (this.chordsMatch(seq1[i], seq2[i])) {
                matches++;
            }
        }
        
        return matches / seq1.length;
    }

    chordsMatch(chord1, chord2) {
        const normalize = (chord) => {
            return chord.replace(/maj|Maj|M/g, '')
                        .replace(/min|Min|m/g, 'm')
                        .replace(/7|9|11|13/g, '')
                        .toUpperCase();
        };
        
        return normalize(chord1) === normalize(chord2);
    }

    removeOverlapping(patterns) {
        const result = [];
        const used = new Set();
        
        // Prioritize larger patterns and specific types
        patterns.sort((a, b) => {
            // Prioritize Rhythm Changes and I-VI-ii-V patterns
            if (a.name && a.name.includes('Rhythm Changes')) return -1;
            if (b.name && b.name.includes('Rhythm Changes')) return 1;
            if (a.name && a.name.includes('I-VI-ii-V')) return -1;
            if (b.name && b.name.includes('I-VI-ii-V')) return 1;
            
            // Then by length (longer patterns first)
            const lengthDiff = (b.endIndex - b.startIndex) - (a.endIndex - a.startIndex);
            if (lengthDiff !== 0) return lengthDiff;
            
            // Then by similarity
            return b.similarity - a.similarity;
        });
        
        patterns.forEach(pattern => {
            let overlap = false;
            for (let i = pattern.startIndex; i <= pattern.endIndex; i++) {
                if (used.has(i)) {
                    overlap = true;
                    break;
                }
            }
            
            if (!overlap) {
                result.push(pattern);
                for (let i = pattern.startIndex; i <= pattern.endIndex; i++) {
                    used.add(i);
                }
            }
        });
        
        return result;
    }
}

// Main Analysis Engine
class HarmonicAnalyzer {
    constructor() {
        this.parser = new ChordParser();
        this.keyDetector = new KeyDetector();
        this.converter = new RomanNumeralConverter();
        this.patternAnalyzer = new PatternAnalyzer();
    }

    analyze(chordSequence) {
        const keyAnalysis = this.keyDetector.detectKey(chordSequence);
        
        let keyForRomanNumerals = keyAnalysis.key;
        if (keyAnalysis.mode === 'minor' && !keyForRomanNumerals.includes('m')) {
            keyForRomanNumerals = keyForRomanNumerals + 'm';
        }
        
        console.log('Key for Roman numerals:', keyForRomanNumerals);
        
        const romanNumerals = chordSequence.map(chord => 
            this.converter.chordToRomanNumeral(chord, keyForRomanNumerals)
        );
        
        // Pass detected patterns from key analysis to pattern analyzer
        const patterns = this.patternAnalyzer.analyzePatterns(
            romanNumerals, 
            keyAnalysis.detectedPatterns
        );
        
        const styleProfile = this.calculateStyleProfile(patterns);
        
        const markovModel = this.buildMarkovModel(romanNumerals);
        
        const harmonicRhythm = this.analyzeHarmonicRhythm(chordSequence);
        
        return {
            key: keyAnalysis,
            romanNumerals: romanNumerals,
            patterns: patterns,
            styleProfile: styleProfile,
            markovModel: markovModel,
            harmonicRhythm: harmonicRhythm,
            statistics: this.calculateStatistics(chordSequence, romanNumerals)
        };
    }

    calculateStyleProfile(patterns) {
        const profile = {};
        const categories = {};
        
        patterns.forEach(pattern => {
            const category = pattern.category;
            categories[category] = (categories[category] || 0) + 1;
            
            if (pattern.style) {
                const styleKey = `${category}_${pattern.style}`;
                profile[styleKey] = (profile[styleKey] || 0) + 1;
            }
        });
        
        const total = patterns.length || 1;
        const stylePercentages = {};
        
        for (const key in categories) {
            stylePercentages[key] = (categories[key] / total) * 100;
        }
        
        return {
            raw: categories,
            percentages: stylePercentages,
            dominant: Object.keys(stylePercentages).reduce((a, b) => 
                stylePercentages[a] > stylePercentages[b] ? a : b, 'unknown'
            ),
            diversity: Object.keys(categories).length
        };
    }

    buildMarkovModel(romanNumerals) {
        const transitions = {};
        const secondOrder = {};
        
        for (let i = 0; i < romanNumerals.length - 1; i++) {
            const current = romanNumerals[i];
            const next = romanNumerals[i + 1];
            
            if (!transitions[current]) transitions[current] = {};
            transitions[current][next] = (transitions[current][next] || 0) + 1;
        }
        
        for (let i = 0; i < romanNumerals.length - 2; i++) {
            const pair = `${romanNumerals[i]}-${romanNumerals[i + 1]}`;
            const next = romanNumerals[i + 2];
            
            if (!secondOrder[pair]) secondOrder[pair] = {};
            secondOrder[pair][next] = (secondOrder[pair][next] || 0) + 1;
        }
        
        const normalizeCounts = (obj) => {
            for (const key in obj) {
                const total = Object.values(obj[key]).reduce((a, b) => a + b, 0);
                for (const subkey in obj[key]) {
                    obj[key][subkey] /= total;
                }
            }
        };
        
        normalizeCounts(transitions);
        normalizeCounts(secondOrder);
        
        return {
            firstOrder: transitions,
            secondOrder: secondOrder
        };
    }

    analyzeHarmonicRhythm(chordSequence) {
        const changes = chordSequence.length - 1;
        const uniqueChords = new Set(chordSequence).size;
        
        return {
            totalChanges: changes,
            averageChangeRate: changes / chordSequence.length,
            uniqueChords: uniqueChords,
            repetitionRate: 1 - (uniqueChords / chordSequence.length)
        };
    }

    calculateStatistics(chordSequence, romanNumerals) {
        const stats = {
            totalChords: chordSequence.length,
            uniqueChords: new Set(chordSequence).size,
            uniqueRomanNumerals: new Set(romanNumerals).size,
            mostCommonChord: this.findMostCommon(chordSequence),
            mostCommonNumeral: this.findMostCommon(romanNumerals),
            complexity: this.calculateComplexity(chordSequence)
        };
        
        return stats;
    }

    findMostCommon(array) {
        const counts = {};
        array.forEach(item => {
            counts[item] = (counts[item] || 0) + 1;
        });
        
        return Object.keys(counts).reduce((a, b) => 
            counts[a] > counts[b] ? a : b, ''
        );
    }

    calculateComplexity(chordSequence) {
        let complexity = 0;
        
        chordSequence.forEach(chord => {
            const parsed = this.parser.parse(chord);
            
            if (parsed.quality === 'major') complexity += 1;
            else if (parsed.quality === 'minor') complexity += 1;
            else if (parsed.quality === 'diminished') complexity += 2;
            else if (parsed.quality === 'augmented') complexity += 2;
            
            complexity += parsed.extensions.length * 0.5;
            complexity += parsed.alterations.length * 0.5;
            
            if (parsed.bass) complexity += 1;
        });
        
        return complexity / chordSequence.length;
    }
}

// Export for use in other modules
window.HarmonicAnalyzer = HarmonicAnalyzer;