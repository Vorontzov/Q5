// Pattern Index - Centralized pattern database management
// Refactored from original pattern-database.js

// Import all pattern categories
import { cadencePatterns } from './cadence-patterns.js';
import { jazzPatterns } from './jazz-patterns.js';
import { classicalPatterns } from './classical-patterns.js';
import { popPatterns } from './pop-patterns.js';
import { bluesPatterns } from './blues-patterns.js';
import { beatlesPatterns } from './beatles-patterns.js';

class PatternIndex {
    constructor() {
        this.patterns = new Map();
        this.categorizedPatterns = new Map();
        this.initialized = false;
        
        this.initializePatterns();
    }

    // Initialize all patterns
    initializePatterns() {
        if (this.initialized) return;
        
        // Load pattern categories
        this.loadPatternCategory('cadences', cadencePatterns);
        this.loadPatternCategory('jazz', jazzPatterns);
        this.loadPatternCategory('classical', classicalPatterns);
        this.loadPatternCategory('pop', popPatterns);
        this.loadPatternCategory('blues', bluesPatterns);
        this.loadPatternCategory('beatles', beatlesPatterns);
        
        // Load legacy pattern database for compatibility
        this.loadLegacyPatterns();
        
        this.initialized = true;
        console.log(`PatternIndex initialized with ${this.getTotalPatternCount()} patterns`);
    }

    // Load patterns for a category
    loadPatternCategory(categoryName, patterns) {
        this.categorizedPatterns.set(categoryName, patterns);
        
        // Index individual patterns
        Object.entries(patterns).forEach(([subcategory, subcategoryPatterns]) => {
            if (Array.isArray(subcategoryPatterns)) {
                subcategoryPatterns.forEach(pattern => {
                    this.indexPattern(pattern, categoryName, subcategory);
                });
            } else if (typeof subcategoryPatterns === 'object') {
                Object.entries(subcategoryPatterns).forEach(([subsubcategory, subpatterns]) => {
                    if (Array.isArray(subpatterns)) {
                        subpatterns.forEach(pattern => {
                            this.indexPattern(pattern, categoryName, `${subcategory}.${subsubcategory}`);
                        });
                    }
                });
            }
        });
    }

    // Index individual pattern
    indexPattern(pattern, category, subcategory) {
        const key = `${category}.${subcategory}.${pattern.name || pattern.pattern?.join('-')}`;
        
        const indexedPattern = {
            ...pattern,
            id: key,
            category: category,
            subcategory: subcategory,
            patternString: pattern.pattern ? pattern.pattern.join('-') : '',
            length: pattern.pattern ? pattern.pattern.length : 0
        };
        
        this.patterns.set(key, indexedPattern);
    }

    // Load legacy patterns for backward compatibility
    loadLegacyPatterns() {
        // This maintains compatibility with the existing window.progressionDatabase
        if (typeof window !== 'undefined' && window.progressionDatabase) {
            const legacyDb = window.progressionDatabase;
            
            Object.entries(legacyDb).forEach(([category, categoryPatterns]) => {
                Object.entries(categoryPatterns).forEach(([subcategory, patterns]) => {
                    if (Array.isArray(patterns)) {
                        patterns.forEach(pattern => {
                            this.indexPattern(pattern, `legacy.${category}`, subcategory);
                        });
                    }
                });
            });
        }
    }

    // Get all patterns
    getAllPatterns() {
        return Array.from(this.patterns.values());
    }

    // Get patterns by category
    getPatternsByCategory(category) {
        return Array.from(this.patterns.values())
            .filter(pattern => pattern.category === category);
    }

    // Search patterns
    searchPatterns(query, options = {}) {
        const {
            category = null,
            subcategory = null,
            minLength = 1,
            maxLength = Infinity,
            mode = null,
            style = null
        } = options;

        const searchTerm = query.toLowerCase();
        
        return Array.from(this.patterns.values()).filter(pattern => {
            // Category filter
            if (category && pattern.category !== category) return false;
            
            // Subcategory filter
            if (subcategory && !pattern.subcategory.includes(subcategory)) return false;
            
            // Length filter
            if (pattern.length < minLength || pattern.length > maxLength) return false;
            
            // Mode filter
            if (mode && pattern.mode && pattern.mode !== mode) return false;
            
            // Style filter
            if (style && pattern.style && pattern.style !== style) return false;
            
            // Text search
            if (query) {
                const searchableText = [
                    pattern.name || '',
                    pattern.patternString,
                    pattern.category,
                    pattern.subcategory,
                    pattern.description || ''
                ].join(' ').toLowerCase();
                
                return searchableText.includes(searchTerm);
            }
            
            return true;
        });
    }

    // Find patterns by chord sequence
    findMatchingPatterns(chordSequence) {
        if (!chordSequence || chordSequence.length === 0) return [];
        
        const matches = [];
        const sequenceStr = chordSequence.join('-').toLowerCase();
        
        // Exact matches
        const exactMatches = Array.from(this.patterns.values())
            .filter(pattern => {
                if (!pattern.pattern) return false;
                const patternStr = pattern.pattern.join('-').toLowerCase();
                return patternStr === sequenceStr;
            });
        
        matches.push(...exactMatches.map(match => ({ ...match, matchType: 'exact' })));
        
        // Subsequence matches
        const subsequenceMatches = Array.from(this.patterns.values())
            .filter(pattern => {
                if (!pattern.pattern || exactMatches.includes(pattern)) return false;
                const patternStr = pattern.pattern.join('-').toLowerCase();
                return sequenceStr.includes(patternStr) || patternStr.includes(sequenceStr);
            });
        
        matches.push(...subsequenceMatches.map(match => ({ ...match, matchType: 'subsequence' })));
        
        // Fuzzy matches (simplified)
        const fuzzyMatches = Array.from(this.patterns.values())
            .filter(pattern => {
                if (!pattern.pattern || exactMatches.includes(pattern) || subsequenceMatches.includes(pattern)) {
                    return false;
                }
                // Simple fuzzy matching - real implementation could use edit distance
                const patternStr = pattern.pattern.join('-').toLowerCase();
                const similarity = this.calculateSimilarity(sequenceStr, patternStr);
                return similarity > 0.6;
            });
        
        matches.push(...fuzzyMatches.map(match => ({ ...match, matchType: 'fuzzy' })));
        
        return matches.sort((a, b) => {
            // Sort by match type priority and then by pattern complexity
            const typePriority = { exact: 3, subsequence: 2, fuzzy: 1 };
            const aPriority = typePriority[a.matchType] || 0;
            const bPriority = typePriority[b.matchType] || 0;
            
            if (aPriority !== bPriority) {
                return bPriority - aPriority;
            }
            
            return (b.length || 0) - (a.length || 0);
        });
    }

    // Calculate similarity between two pattern strings (simplified)
    calculateSimilarity(str1, str2) {
        const set1 = new Set(str1.split('-'));
        const set2 = new Set(str2.split('-'));
        const intersection = new Set([...set1].filter(x => set2.has(x)));
        const union = new Set([...set1, ...set2]);
        
        return intersection.size / union.size;
    }

    // Get pattern statistics
    getStatistics() {
        const stats = {
            totalPatterns: this.patterns.size,
            categories: {},
            averageLength: 0,
            lengthDistribution: {}
        };
        
        let totalLength = 0;
        
        for (const pattern of this.patterns.values()) {
            // Category count
            if (!stats.categories[pattern.category]) {
                stats.categories[pattern.category] = 0;
            }
            stats.categories[pattern.category]++;
            
            // Length statistics
            const length = pattern.length || 0;
            totalLength += length;
            
            if (!stats.lengthDistribution[length]) {
                stats.lengthDistribution[length] = 0;
            }
            stats.lengthDistribution[length]++;
        }
        
        stats.averageLength = totalLength / this.patterns.size || 0;
        
        return stats;
    }

    // Get total pattern count
    getTotalPatternCount() {
        return this.patterns.size;
    }

    // Get categories
    getCategories() {
        return Array.from(new Set(
            Array.from(this.patterns.values()).map(p => p.category)
        ));
    }

    // Get patterns for UI display
    getPatternsForDisplay(category = null, limit = 50) {
        let patterns = this.getAllPatterns();
        
        if (category) {
            patterns = patterns.filter(p => p.category === category);
        }
        
        return patterns
            .sort((a, b) => (b.length || 0) - (a.length || 0))
            .slice(0, limit)
            .map(pattern => ({
                id: pattern.id,
                name: pattern.name || 'Unnamed Pattern',
                pattern: pattern.pattern || [],
                category: pattern.category,
                description: pattern.description || '',
                length: pattern.length || 0
            }));
    }

    // Random pattern selection
    getRandomPattern(category = null) {
        let patterns = this.getAllPatterns();
        
        if (category) {
            patterns = patterns.filter(p => p.category === category);
        }
        
        if (patterns.length === 0) return null;
        
        return patterns[Math.floor(Math.random() * patterns.length)];
    }
}

// Create singleton instance
export const patternIndex = new PatternIndex();

// Make available globally for compatibility
if (typeof window !== 'undefined') {
    window.patternIndex = patternIndex;
}