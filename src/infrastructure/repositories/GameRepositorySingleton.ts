import { InMemoryGameRepository } from './InMemoryGameRepository';

// Global singleton instance for server-side game repository
let gameRepositoryInstance: InMemoryGameRepository | null = null;

export function getGameRepository(): InMemoryGameRepository {
  if (!gameRepositoryInstance) {
    gameRepositoryInstance = new InMemoryGameRepository();
  }
  return gameRepositoryInstance;
}