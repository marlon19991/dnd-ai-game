export const API_CONFIG = {
  GEMINI: {
    TEXT_MODEL: 'gemini-1.5-flash', // Modelo más económico para evitar límites de cuota
    IMAGE_MODEL: 'gemini-1.5-flash',
    MAX_TOKENS: 1500, // Reducir tokens para conservar cuota
    TEMPERATURE: 0.8
  }
} as const;

export const GAME_CONFIG = {
  MAX_NARRATIVE_HISTORY: 20,
  MAX_MEMORIES: 50,
  IMPORTANT_MEMORY_THRESHOLD: 10,
  SESSION_TIMEOUT: 1000 * 60 * 60 * 2, // 2 hours
  AUTO_SAVE_INTERVAL: 1000 * 30 // 30 seconds
} as const;