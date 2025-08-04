import { NextRequest, NextResponse } from 'next/server';
import { CreateCharacterUseCase } from '@/application/use-cases/CreateCharacterUseCase';
import { getGameRepository } from '@/infrastructure/repositories/GameRepositorySingleton';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      gameId, 
      name, 
      race, 
      characterClass, 
      abilities, 
      selectedSkills 
    } = body;
    
    if (!gameId || !name || !race || !characterClass || !abilities) {
      return NextResponse.json(
        { success: false, error: 'Missing required character creation fields' },
        { status: 400 }
      );
    }
    
    const gameRepository = getGameRepository();
    const createCharacterUseCase = new CreateCharacterUseCase(gameRepository);
    
    const result = await createCharacterUseCase.execute({
      gameId,
      name,
      race,
      characterClass,
      abilities,
      selectedSkills: selectedSkills || []
    });
    
    return NextResponse.json({
      success: true,
      data: {
        character: {
          id: result.character.characterId,
          name: result.character.characterName,
          race: result.character.characterRace,
          class: result.character.characterClass,
          level: result.character.characterLevel,
          hitPoints: result.character.characterHitPoints.toString(),
          armorClass: result.character.armorClass,
          abilities: {
            strength: result.character.characterAbilities.strength.toString(),
            dexterity: result.character.characterAbilities.dexterity.toString(),
            constitution: result.character.characterAbilities.constitution.toString(),
            intelligence: result.character.characterAbilities.intelligence.toString(),
            wisdom: result.character.characterAbilities.wisdom.toString(),
            charisma: result.character.characterAbilities.charisma.toString()
          },
          inventory: result.character.characterInventory
        },
        gameState: {
          phase: result.gameState.phase,
          location: result.gameState.location
        }
      }
    });
  } catch (error) {
    console.error('Error creating character:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}