# D&D AI Adventure

A single-player D&D 5e experience powered by AI, built with Next.js and Claude API.

## Features

- **AI Dungeon Master**: Claude acts as your personal DM, creating dynamic narratives
- **Full D&D 5e Rules**: Character creation, dice rolling, combat, and skill checks
- **Clean Architecture**: SOLID principles, domain-driven design, and separation of concerns
- **Interactive Interface**: Real-time dice rolling, character management, and narrative flow
- **Persistent Game State**: Your adventures are saved and can be continued later

## Quick Start

1. **Clone and Install**
   ```bash
   cd dnd-ai-game
   npm install
   ```

2. **Set up Environment Variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Add your Anthropic API key to `.env.local`:
   ```
   ANTHROPIC_API_KEY=your_api_key_here
   ```

3. **Run the Development Server**
   ```bash
   npm run dev
   ```

4. **Open Your Browser**
   Navigate to `http://localhost:3000` and start your adventure!

## Project Structure

```
src/
├── domain/              # Business logic and entities
│   ├── entities/        # Character, GameState, etc.
│   ├── value-objects/   # Ability, HitPoints, DiceRoll
│   └── services/        # DiceService
├── application/         # Use cases and interfaces
│   ├── use-cases/       # CreateGame, ProcessPlayerAction
│   └── interfaces/      # Repository and service contracts
├── infrastructure/      # External services and data
│   ├── repositories/    # LocalStorage implementation
│   ├── services/        # Claude API integration
│   └── config/          # API configuration
└── presentation/        # UI components and state management
    ├── components/      # React components
    ├── stores/          # Zustand state management
    └── hooks/           # Custom React hooks
```

## Architecture Principles

- **Clean Architecture**: Clear separation between domain, application, infrastructure, and presentation layers
- **SOLID Principles**: Single responsibility, dependency inversion, and interface segregation
- **Domain-Driven Design**: Rich domain models with business logic encapsulation
- **Dependency Injection**: Loose coupling through interfaces and dependency injection

## D&D 5e Integration

- **Character Creation**: Point-buy ability scores, race/class selection, skill proficiencies
- **Dice Mechanics**: Proper d20 system with modifiers and advantage/disadvantage
- **Combat System**: Initiative, attack rolls, damage calculations
- **Narrative Flow**: AI-driven storytelling that respects player agency

## Technology Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **State Management**: Zustand with persistence
- **AI Integration**: Anthropic Claude API
- **Architecture**: Clean Architecture with SOLID principles
- **Development**: ESLint, TypeScript strict mode

## Development Guidelines

See `CLAUDE.md` for detailed development guidelines and architectural decisions.

## Getting Started with Character Creation

1. Create a new game (automatic on first visit)
2. Design your character using the point-buy system
3. Select race, class, and skill proficiencies
4. Start your adventure with AI-generated narrative
5. Use dice rolling system for skill checks and combat
6. Make choices that shape your unique story

## API Integration

The game integrates with Claude AI for narrative generation. The AI:
- Acts as your Dungeon Master
- Follows D&D 5e rules strictly
- Never controls your character's actions
- Generates immersive, contextual narratives
- Handles complex game state and memory

## Contributing

This project follows Clean Architecture principles. When contributing:
1. Keep domain logic pure and testable
2. Use dependency injection for external services
3. Follow SOLID principles
4. Maintain clear separation of concerns
5. Write comprehensive tests for business logic

## License

This project is for educational and personal use. D&D 5e content is used under the System Reference Document (SRD) 5.1 license.
