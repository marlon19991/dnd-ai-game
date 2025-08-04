import { ServerGameRepository } from './ServerGameRepository';

// Global singleton instance for server-side game repository
let gameRepositoryInstance: ServerGameRepository | null = null;

export function getGameRepository(): ServerGameRepository {
  if (!gameRepositoryInstance) {
    gameRepositoryInstance = new ServerGameRepository();
  }
  return gameRepositoryInstance;
}