import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

interface Character {
  id: string;
  name: string;
  race: string;
  class: string;
  level: number;
  hitPoints: string;
  armorClass: number;
  abilities: {
    strength: string;
    dexterity: string;
    constitution: string;
    intelligence: string;
    wisdom: string;
    charisma: string;
  };
  inventory: string[];
}

interface GameState {
  phase: 'creation' | 'exploration' | 'combat' | 'dialogue' | 'rest';
  location: string;
  character?: Character;
}

interface DiceRoll {
  diceType: 'd4' | 'd6' | 'd8' | 'd10' | 'd12' | 'd20' | 'd100';
  count: number;
  modifier: number;
  result?: {
    total: number;
    rolls: number[];
    notation: string;
  };
}

interface GameStore {
  // Game State
  gameId: string | null;
  gameState: GameState | null;
  isLoading: boolean;
  error: string | null;
  
  // Narrative
  narrativeHistory: string[];
  currentNarrative: string | null;
  suggestedActions: string[];
  
  // Dice Rolling
  pendingDiceRoll: {
    type: 'ability' | 'attack' | 'damage' | 'saving_throw';
    skill?: string;
    difficulty?: number;
  } | null;
  lastDiceRoll: DiceRoll | null;
  
  // Actions
  createGame: () => Promise<void>;
  createCharacter: (characterData: {
    name: string;
    race: string;
    characterClass: string;
    abilities: Record<string, number>;
    selectedSkills: string[];
  }) => Promise<void>;
  generateInitialStory: () => Promise<void>;
  executePlayerAction: (action: string, diceRoll?: DiceRoll) => Promise<void>;
  rollDice: (diceRoll: DiceRoll) => void;
  clearError: () => void;
  reset: () => void;
}

export const useGameStore = create<GameStore>()(
  subscribeWithSelector((set, get) => ({
    // Initial State
    gameId: null,
    gameState: null,
    isLoading: false,
    error: null,
    narrativeHistory: [],
    currentNarrative: null,
    suggestedActions: [],
    pendingDiceRoll: null,
    lastDiceRoll: null,

    // Actions
    createGame: async () => {
      set({ isLoading: true, error: null });
      
      try {
        const response = await fetch('/api/game/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({})
        });
        
        const result = await response.json();
        
        if (!result.success) {
          throw new Error(result.error);
        }
        
        set({ 
          gameId: result.data.gameId,
          gameState: {
            phase: result.data.phase,
            location: result.data.location
          },
          isLoading: false 
        });
      } catch (error) {
        set({ 
          error: error instanceof Error ? error.message : 'Failed to create game',
          isLoading: false 
        });
      }
    },

    createCharacter: async (characterData) => {
      const { gameId } = get();
      if (!gameId) {
        set({ error: 'No active game found' });
        return;
      }

      set({ isLoading: true, error: null });
      
      try {
        const response = await fetch('/api/character/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            gameId,
            ...characterData
          })
        });
        
        const result = await response.json();
        
        if (!result.success) {
          throw new Error(result.error);
        }
        
        set({ 
          gameState: {
            phase: result.data.gameState.phase,
            location: result.data.gameState.location,
            character: result.data.character
          },
          isLoading: false 
        });
        
        // Generar automáticamente la historia inicial
        get().generateInitialStory();
      } catch (error) {
        set({ 
          error: error instanceof Error ? error.message : 'Failed to create character',
          isLoading: false 
        });
      }
    },

    generateInitialStory: async () => {
      const { gameId } = get();
      if (!gameId) {
        set({ error: 'No active game found' });
        return;
      }

      set({ isLoading: true, error: null });
      
      try {
        const response = await fetch('/api/game/initial-story', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ gameId })
        });
        
        const result = await response.json();
        
        if (!result.success) {
          throw new Error(result.error);
        }
        
        set({ 
          gameState: {
            ...get().gameState!,
            phase: result.data.gameState.phase,
            location: result.data.gameState.location
          },
          currentNarrative: result.data.narrative,
          narrativeHistory: [result.data.narrative],
          suggestedActions: result.data.suggestedActions || [],
          isLoading: false 
        });
      } catch (error) {
        console.error('Error generating initial story:', error);
        set({ 
          error: error instanceof Error ? error.message : 'Failed to generate initial story',
          isLoading: false 
        });
      }
    },

    executePlayerAction: async (action, diceRoll) => {
      const { gameId } = get();
      if (!gameId) {
        set({ error: 'No active game found' });
        return;
      }

      set({ isLoading: true, error: null });
      
      try {
        const response = await fetch('/api/game/action', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            gameId,
            playerAction: action,
            diceRoll: diceRoll ? {
              diceType: diceRoll.diceType,
              count: diceRoll.count,
              modifier: diceRoll.modifier
            } : undefined
          })
        });
        
        const result = await response.json();
        
        if (!result.success) {
          throw new Error(result.error);
        }
        
        const { narrativeHistory } = get();
        
        set({ 
          gameState: {
            phase: result.data.gameState.phase,
            location: result.data.gameState.location,
            character: result.data.gameState.character
          },
          currentNarrative: result.data.narrative,
          narrativeHistory: [...narrativeHistory, `Player: ${action}`, result.data.narrative],
          suggestedActions: result.data.suggestedActions || [],
          pendingDiceRoll: result.data.requiresDiceRoll || null,
          lastDiceRoll: null,
          isLoading: false 
        });
      } catch (error) {
        set({ 
          error: error instanceof Error ? error.message : 'Failed to process action',
          isLoading: false 
        });
      }
    },

    rollDice: (diceRoll) => {
      // Simulate dice roll on frontend for immediate feedback
      const sides = {
        'd4': 4, 'd6': 6, 'd8': 8, 'd10': 10, 
        'd12': 12, 'd20': 20, 'd100': 100
      }[diceRoll.diceType];
      
      const rolls = Array.from({ length: diceRoll.count }, () => 
        Math.floor(Math.random() * sides) + 1
      );
      
      const total = rolls.reduce((sum, roll) => sum + roll, 0) + diceRoll.modifier;
      
      const result = {
        total,
        rolls,
        notation: `${diceRoll.count}${diceRoll.diceType}${diceRoll.modifier >= 0 ? '+' : ''}${diceRoll.modifier}`
      };
      
      set({ 
        lastDiceRoll: { 
          ...diceRoll, 
          result 
        }
      });
    },

    clearError: () => set({ error: null }),
    
    reset: () => set({
      gameId: null,
      gameState: null,
      isLoading: false,
      error: null,
      narrativeHistory: [],
      currentNarrative: null,
      suggestedActions: [],
      pendingDiceRoll: null,
      lastDiceRoll: null
    })
  }))
);