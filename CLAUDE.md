# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

```bash
# Start development server with Turbopack
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint

# Environment setup
cp .env.example .env.local
# Add GEMINI_API_KEY to .env.local
```

## Architecture Overview

This is a D&D 5e AI-powered game built with **Clean Architecture** principles:

### Layer Structure
- **Domain**: Core business logic with immutable entities (`Character`, `GameState`) and value objects (`Ability`, `HitPoints`, `DiceRoll`)
- **Application**: Use cases orchestrating domain logic (`ProcessPlayerActionUseCase`, `CreateCharacterUseCase`)
- **Infrastructure**: External integrations (`GeminiNarrativeService`, `GeminiImageService`, `LocalStorageGameRepository`)
- **Presentation**: Next.js App Router with React components and Zustand state management

### Key Architectural Patterns

**Dependency Injection**: Use cases receive dependencies through constructor injection. Services implement interfaces defined in the application layer.

**Domain-Driven Design**: Rich domain models with encapsulated behavior. Character entity handles D&D 5e rules (ability modifiers, skill bonuses, combat calculations).

**Command Query Separation**: Use cases accept request objects and return response objects. State mutations flow through the domain layer.

### Critical Data Flow

1. **Player Action Flow**: `GameInterface` → `gameStore.executePlayerAction()` → `/api/game/action` → `ProcessPlayerActionUseCase` → `GeminiNarrativeService` → Domain entities updated → Response back to UI

2. **Character Creation**: Point-buy system validates ability scores, class-specific starting equipment automatically assigned, skill proficiencies calculated with D&D 5e formulas

3. **AI Integration**: Gemini receives structured prompts with character context, game history, and D&D 5e rules. Responses parsed for narrative, dice roll requirements, and state changes.

## D&D 5e Rule Implementation

The system strictly follows D&D 5e SRD rules:
- **Ability Scores**: 8-15 range with point-buy system (27 points total)
- **Skill Modifiers**: Ability modifier + proficiency bonus (calculated by level)
- **Combat**: Initiative, AC calculations, hit point management
- **Dice System**: Proper d20 mechanics with all standard dice types

## State Management Architecture

**Zustand Store**: Centralized game state with persistence to localStorage. Separates UI state (loading, errors) from domain state (character, game phase).

**GameState Entity**: Immutable with copy-with-change pattern. Maintains narrative history, memory system for important events, and combat state tracking.

**Repository Pattern**: `LocalStorageGameRepository` handles persistence, with interface allowing easy swapping to database storage.

## AI Narrative System

**Structured Prompts**: Gemini receives character stats, recent history, important memories, and current context. System prompt enforces D&D 5e rules and player agency.

**Response Parsing**: AI responses expected as JSON with narrative content, suggested actions, dice roll requirements, and state changes.

**Image Generation**: Gemini generates immersive fantasy artwork for game scenes, with enhanced prompts for D&D-appropriate visuals.

**Fallback Mechanisms**: Graceful degradation when AI service fails, with pre-defined responses and placeholder images.

## Component Architecture

**Composition over Inheritance**: React components built with hooks and composition. `GameInterface` orchestrates child components (`DiceRoller`, `CharacterCreation`).

**Error Boundaries**: Global error handling with `ErrorBoundary` component providing recovery options.

**TypeScript Integration**: Strict typing throughout, with domain types exported for use across layers.