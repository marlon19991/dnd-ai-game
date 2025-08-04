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

interface PendingDiceRoll {
  type: 'ability' | 'attack' | 'damage' | 'saving_throw';
  skill?: string;
  difficulty?: number;
  forAction: string; // The action that triggered this roll
}

type GameScreen = 'story' | 'dice' | 'result';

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
  pendingDiceRoll: PendingDiceRoll | null;
  lastDiceRoll: DiceRoll | null;
  
  // UI Flow
  currentScreen: GameScreen;
  pendingAction: string | null;
  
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
  setScreen: (screen: GameScreen) => void;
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
    currentScreen: 'story' as GameScreen,
    pendingAction: null,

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
          }
          // Mantener isLoading: true mientras se genera la historia inicial
        });
        
        // Generar historia inicial sin cambiar isLoading
        await get().generateInitialStory();
      } catch (error) {
        set({ 
          error: error instanceof Error ? error.message : 'Failed to create character',
          isLoading: false 
        });
      }
    },

    generateInitialStory: async () => {
      const { gameId, isLoading } = get();
      if (!gameId) {
        set({ error: 'No active game found' });
        return;
      }

      // Solo cambiar isLoading si no está ya en true
      if (!isLoading) {
        set({ isLoading: true, error: null });
      } else {
        set({ error: null });
      }
      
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
        
        // Ensure character has all required fields
        const currentCharacter = get().gameState?.character;
        const responseCharacter = result.data.gameState.character;
        
        // Create a properly structured character object
        const updatedCharacter = {
          ...currentCharacter,
          ...responseCharacter,
          abilities: responseCharacter?.abilities || currentCharacter?.abilities || {
            strength: '10',
            dexterity: '10',
            constitution: '10',
            intelligence: '10',
            wisdom: '10',
            charisma: '10'
          }
        };
        
        set({ 
          gameState: {
            ...get().gameState!,
            phase: result.data.gameState.phase,
            location: result.data.gameState.location,
            character: updatedCharacter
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
      const { gameId, narrativeHistory } = get();
      if (!gameId) {
        set({ error: 'No active game found' });
        return;
      }

      set({ isLoading: true, error: null, lastDiceRoll: diceRoll || null });
      
      try {
        const response = await fetch('/api/game/action', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            gameId,
            playerAction: action,
            diceRoll: diceRoll ? {
              ...diceRoll,
              result: diceRoll.result?.total
            } : undefined
          })
        });
        
        const result = await response.json();
        
        if (!result.success) {
          throw new Error(result.error);
        }
        
        const newHistory = [...narrativeHistory];
        
        // Handle different flow based on dice requirement
        if (result.data.requiresDiceRoll) {
          // Switch to dice screen without updating narrative
          set({
            pendingDiceRoll: { ...result.data.requiresDiceRoll, forAction: action },
            pendingAction: action,
            currentScreen: 'dice',
            isLoading: false
          });
        } else {
          // Normal flow - update narrative and stay on story screen
          if (result.data.narrative) {
            if (!diceRoll) {
              newHistory.push(`\n*Player:* ${action}`);
            }
            if (diceRoll && diceRoll.result) {
              newHistory.push(`*Roll:* ${diceRoll.result.total} (${diceRoll.result.notation})`);
            }
            newHistory.push(result.data.narrative);
          }

          set({ 
            gameState: {
              phase: result.data.gameState.phase,
              location: result.data.gameState.location,
              character: result.data.gameState.character
            },
            currentNarrative: result.data.narrative || get().currentNarrative,
            narrativeHistory: newHistory,
            suggestedActions: result.data.suggestedActions && result.data.suggestedActions.length > 0 
              ? result.data.suggestedActions 
              : [
                  '💬 Continuar conversación',
                  '🔍 Examinar detenidamente el medallón', 
                  '❓ Preguntar sobre las ruinas',
                  '🎯 Intentar convencer al herrero',
                  '👀 Observar el taller cuidadosamente'
                ],
            pendingDiceRoll: null,
            pendingAction: null,
            currentScreen: 'story',
            lastDiceRoll: diceRoll || null,
            isLoading: false 
          });
        }
      } catch (error) {
        set({ 
          error: error instanceof Error ? error.message : 'Failed to process action',
          isLoading: false 
        });
      }
    },

    setScreen: (screen: GameScreen) => set({ currentScreen: screen }),
    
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
      lastDiceRoll: null,
      currentScreen: 'story',
      pendingAction: null
    })
  }))
);