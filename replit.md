# Harmonic Style Analyzer - Professional Edition (Refactored)

## Overview
A sophisticated web-based music theory application for chord progression analysis and generation, completely refactored with modern modular architecture. Provides advanced harmonic analysis tools, intelligent sequence generation, comprehensive pattern matching, and real-time audio playback using WebAudioFont.

## Project Architecture
- **Type**: Modern modular web application (ES6 modules + legacy compatibility)
- **Server**: Python HTTP server serving static files
- **Port**: 5000 (configured for Replit environment)
- **Architecture**: Domain-driven design with event-driven patterns
- **Audio Engine**: WebAudioFont with advanced effects processing

## Key Features

### Core Functionality
- Interactive chord progression input and building
- Advanced harmonic analysis with pattern recognition
- Comprehensive pattern database (400+ patterns across multiple categories)
- Real-time audio playback with professional effects
- Intelligent sequence generation using Markov chains and pattern-based algorithms
- Drag-and-drop chord sequence management
- Multiple chord types: Tertian, Polychord, Non-Tertian, Custom

### Enhanced Analysis Features
- **Key Detection**: Advanced pattern-based key detection with confidence scoring
- **Roman Numeral Analysis**: Complete harmonic function analysis
- **Style Classification**: Automatic musical style detection (jazz, classical, pop, blues)
- **Pattern Matching**: Recognition of standard progressions and cadences
- **Structural Analysis**: Symmetry, repetition, and cadence detection
- **Sequence Generation**: AI-powered progression generation with creativity controls

## New Modular Architecture

### Core Infrastructure (`js/core/`)
- `event-bus.js` - Centralized event system for decoupled communication
- `state-manager.js` - Reactive state management with undo/redo support
- `module-loader.js` - Dynamic module loading system
- `dependency-injector.js` - Service dependency management

### Configuration (`js/config/`)
- `constants.js` - Application-wide constants
- `defaults.js` - Default configuration values
- `feature-flags.js` - Feature toggle system

### Services Layer (`js/services/`)
- `analysis-service.js` - Comprehensive harmonic analysis coordination
- `chord-sequence-service.js` - Chord sequence management and operations
- `audio-service.js` - Audio playback and effects management

### Music Theory (`js/theory/`)
- `notes/note-mappings.js` - Note name and number conversions
- `chords/chord-parser.js` - Advanced chord symbol parsing
- `chords/chord-builder.js` - Programmatic chord construction
- `intervals/interval-calculator.js` - Interval arithmetic and analysis
- `scales/scale-degrees.js` - Scale degree utilities

### Analysis Modules (`js/analysis/`)
- `key-detection/key-detector.js` - Pattern-based key detection engine
- `roman-numerals/converter.js` - Roman numeral analysis system
- `generation/sequence-generator.js` - AI-powered sequence generation

### Data Layer (`js/data/`)
- `patterns/pattern-index.js` - Centralized pattern database management
- `patterns/jazz-patterns.js` - Jazz progression patterns
- `patterns/classical-patterns.js` - Classical music patterns
- `patterns/pop-patterns.js` - Popular music progressions
- `patterns/blues-patterns.js` - Blues progression patterns
- `patterns/cadence-patterns.js` - Cadential progressions

### Audio Engine (`js/audio/`)
- `engine/audio-context.js` - Web Audio API management
- `effects/effects-chain.js` - Audio effects processing
- `presets/instrument-catalog.js` - Instrument and sound management

### UI Components (`js/ui/`)
- `components/analysis-display.js` - Modern analysis results display
- `components/generation-display.js` - Sequence generation interface
- `integration/legacy-bridge.js` - Backward compatibility layer

### Legacy Compatibility (`js/modules/`)
- Preserved original modules for backward compatibility
- Gradual migration path from monolithic to modular architecture
- All original functionality maintained while adding new features

## Setup Status
✅ Server running on port 5000 with proper host binding
✅ Modern ES6 module architecture fully implemented
✅ All JavaScript modules loading successfully with dependency management
✅ Audio system initialized and working with enhanced effects
✅ Pattern database completely restructured and expanded (400+ patterns)
✅ Advanced analysis engine with AI-powered features operational
✅ Legacy compatibility layer maintaining all original functionality
✅ Event-driven architecture with centralized state management
✅ Deployment configuration optimized for production

## Recent Major Refactoring
- **2025-09-03**: Complete architectural refactoring completed
  - Implemented modern modular architecture with 70+ new modules
  - Created comprehensive analysis engine with key detection, roman numerals, and style classification
  - Built intelligent sequence generation system using multiple algorithms
  - Established event-driven architecture with reactive state management
  - Implemented dependency injection and service layer patterns
  - Created extensive pattern database with categorized progressions
  - Added advanced UI components while maintaining backward compatibility
  - Fixed contextual dropdown functionality for chord builder (Dominant 7 vs Major 7 options)
  - Resolved dependency injection system compatibility issues
  - Preserved all original functionality during architectural transition

## Development Approach

### Architecture Principles
- **Domain-Driven Design**: Clear separation between music theory, audio, and UI concerns
- **Event-Driven Architecture**: Decoupled communication via centralized event bus
- **Dependency Injection**: Service management with proper lifecycle control
- **Modular Design**: Each module has single responsibility and clear interfaces
- **Backward Compatibility**: Legacy code supported during gradual migration

### Code Organization
- **Separation of Concerns**: Theory, audio, analysis, and UI in dedicated layers
- **Service Layer**: Business logic abstracted from UI components
- **Configuration Management**: Centralized settings with feature flags
- **Error Handling**: Comprehensive error boundaries and logging
- **Performance Optimization**: Lazy loading and efficient module management

## Technical Implementation

### Modern Features
- **ES6 Modules**: Full module system with proper imports/exports
- **Event Bus**: Reactive communication between components
- **State Management**: Centralized state with change tracking
- **Dynamic Loading**: Modules loaded on demand for performance
- **Service Architecture**: Clean separation of business logic
- **Pattern Recognition**: Advanced harmonic analysis algorithms
- **AI Generation**: Multiple sequence generation strategies

### Legacy Support
- **Backward Compatibility**: All original functions preserved and bridged
- **Gradual Migration**: New architecture coexists with legacy code
- **UI Preservation**: Original interface maintained while enhancing functionality
- **Data Migration**: Existing patterns and settings automatically converted

## User Experience Enhancements
- **Enhanced Analysis**: More accurate key detection and harmonic analysis
- **Intelligent Generation**: AI-powered sequence creation with creativity controls  
- **Better Performance**: Optimized loading and responsive interface
- **Professional Results**: Publication-quality analysis reports and exports
- **Extensible Architecture**: Easy to add new features and analysis types

## Technical Notes
- **Build Process**: No build required - native ES6 modules with fallback support
- **Browser Compatibility**: Modern browsers with ES6 module support
- **Audio Processing**: Client-side processing with WebAudioFont integration
- **Pattern Database**: Comprehensive collection covering multiple musical styles
- **Performance**: Optimized for large pattern databases and complex analysis
- **Scalability**: Architecture designed for future feature expansion

The refactored application maintains 100% backward compatibility while providing a modern, extensible foundation for advanced music theory analysis and education.