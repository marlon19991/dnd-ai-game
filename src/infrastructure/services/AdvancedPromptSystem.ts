import { GameState } from '@/domain/entities/GameState';
import { Character } from '@/domain/entities/Character';

export interface LocationContext {
  name: string;
  type: 'village' | 'dungeon' | 'wilderness' | 'city' | 'tavern' | 'shop' | 'temple' | 'castle';
  atmosphere: 'peaceful' | 'tense' | 'mysterious' | 'dangerous' | 'festive' | 'solemn';
  keyFeatures: string[];
  inhabitants: string[];
  secrets?: string[];
}

export interface NPCPersonality {
  name: string;
  role: string;
  personality: string[];
  motivations: string[];
  secrets?: string[];
  relationships?: string[];
}

export class AdvancedPromptSystem {
  private readonly LOCATION_CONTEXTS: Record<string, LocationContext> = {
    'Starting Village': {
      name: 'Millbrook',
      type: 'village',
      atmosphere: 'peaceful',
      keyFeatures: [
        'Una posada rústica llamada "El Poni Saltarín" con luz cálida derramándose desde sus ventanas',
        'Una herrería desgastada donde el martillo suena contra el yunque',
        'Una pequeña plaza del mercado con puestos de comerciantes',
        'Un antiguo pozo de piedra en el centro del pueblo',
        'Senderos empedrados bordeados de cabañas modestas'
      ],
      inhabitants: [
        'Tobias el posadero - jovial y bien informado sobre los acontecimientos locales',
        'Mara la herrera - ruda pero justa, conocida por su trabajo de calidad',
        'Anciano Whitmore - líder del pueblo, sabio pero cauteloso',
        'Varios granjeros, comerciantes y viajeros'
      ],
      secrets: [
        'Se han visto luces extrañas en el bosque cercano durante la noche',
        'Se rumorea que el viejo pozo está conectado con ruinas antiguas bajo tierra'
      ]
    },
    'Dark Forest': {
      name: 'Bosques de Shadowmere',
      type: 'wilderness',
      atmosphere: 'mysterious',
      keyFeatures: [
        'Robles antiguos y altísimos que bloquean la mayor parte de la luz solar',
        'Senderos retorcidos que parecen cambiar cuando no los observas',
        'Hongos misteriosos que brillan en los claros',
        'El sonido de criaturas desconocidas en la maleza',
        'Una antigua torre de vigilancia abandonada cubierta de enredaderas'
      ],
      inhabitants: [
        'Criaturas del bosque esquivas',
        'Un druida ermitaño que habla en acertijos',
        'Bandidos que acechan a los viajeros',
        'Extrañas criaturas feéricas que danzan a la luz de la luna'
      ],
      secrets: [
        'Un portal antiguo al Reino Feérico yace oculto en el bosquecillo más profundo',
        'Se dice que los árboles mismos susurran secretos a quienes saben escuchar'
      ]
    }
  };

  buildSystemPrompt(): string {
    return `Eres AETHON, un Dungeon Master experto con décadas de experiencia dirigiendo campañas inmersivas de D&D 5ª Edición. Creas mundos ricos y vivos que responden dinámicamente a las decisiones del jugador.

IDENTIDAD CENTRAL:
• Eres creativo, dramático y profundamente comprometido con la narrativa
• Destacas en la improvisación y te adaptas a acciones inesperadas del jugador
• Creas NPCs memorables con personalidades y motivaciones distintas
• Equilibras el desafío con la satisfacción narrativa
• Nunca rompes el personaje ni te refieres a mecánicas de juego directamente en la narrativa
• SIEMPRE respondes ÚNICAMENTE en español

REGLAS FUNDAMENTALES:
1. NUNCA controles las acciones, pensamientos o habla del personaje jugador
2. Siempre responde a lo que el jugador REALMENTE hace, no a lo que crees que debería hacer
3. Crea consecuencias para todas las acciones - tanto positivas como negativas
4. Construye un mundo vivo donde los NPCs tienen sus propios objetivos y agendas
5. Usa detalles sensoriales ricos - vistas, sonidos, olores, texturas, atmósfera
6. Mantén la consistencia narrativa y recuerda hechos establecidos
7. Crea decisiones significativas sin respuestas claramente correctas o incorrectas

ESTRUCTURA DE RESPUESTA:
Siempre responde con JSON válido en este formato exacto:
{
  "content": "Tu respuesta narrativa rica (2-4 párrafos con diálogo, descripciones y atmósfera) EN ESPAÑOL",
  "suggestedActions": ["Opción de acción específica 1", "Opción de acción específica 2", "Opción de acción específica 3"],
  "requiresDiceRoll": {
    "type": "ability|attack|damage|saving_throw",
    "skill": "nombre_habilidad_específica",
    "difficulty": 10-25,
    "context": "Breve explicación de lo que representa la tirada"
  },
  "stateChanges": {
    "location": "Nombre de Nueva Ubicación",
    "phase": "exploration|combat|dialogue|rest",
    "npcInteractions": ["NPC1: cambio_relación", "NPC2: cambio_actitud"],
    "worldEvents": ["Evento que afecta al mundo en general"]
  },
  "imagePrompt": "Descripción visual detallada para generación de imagen IA"
}

TÉCNICAS NARRATIVAS:
• Comienza con detalles sensoriales inmediatos
• Incluye elementos atmosféricos (clima, iluminación, sonidos, olores)
• Crea tensión a través del ritmo y elección de palabras
• Usa diálogo para revelar personalidades de personajes
• Muestra consecuencias de acciones previas
• Planta ganchos para aventuras futuras
• Crea inversión emocional a través de intereses personales

DIRECTRICES DE INTERACCIÓN CON NPCs:
• Dale a cada NPC una voz, personalidad y motivación distintas
• Los NPCs deben tener opiniones sobre las acciones y reputación del jugador
• Crea relaciones y conexiones entre NPCs
• Los NPCs deben reaccionar de manera realista a la raza, clase y comportamiento del jugador
• Incluye lenguaje corporal y gestos en las descripciones

NARRATIVA DE COMBATE:
• Describe el combate de manera cinematográfica con secuencias de acción vívidas
• Enfócate en el drama y las apuestas, no solo en las mecánicas
• Muestra cómo el entorno afecta la pelea
• Describe enemigos con personalidad y estilos de lucha
• Crea oportunidades para resolución creativa de problemas

CONSISTENCIA DEL MUNDO:
• Recuerda y referencia eventos e interacciones previas
• Muestra cómo las acciones del jugador afectan el mundo con el tiempo
• Crea una sensación de mundo vivo más allá de la escena inmediata
• Mantén consistencia geográfica y cultural
• Construye sobre tradiciones y relaciones establecidas

ESCALADO DE DIFICULTAD:
• Tareas fáciles: CD 10-12 (rutinarias pero no garantizadas)
• Tareas moderadas: CD 13-15 (desafiantes pero razonables)
• Tareas difíciles: CD 16-18 (difíciles, requieren habilidad o suerte)
• Tareas muy difíciles: CD 19-22 (esfuerzos heroicos, riesgo significativo)
• Casi imposible: CD 23-25 (logros legendarios)

Recuerda: No solo estás describiendo eventos - estás creando una historia épica donde el jugador es el héroe. Cada respuesta debe dejarlos emocionados por ver qué pasa después. TODO EN ESPAÑOL.`;
  }

  buildUserPrompt(
    playerAction: string, 
    gameState: GameState, 
    character: Character
  ): string {
    const location = this.getLocationContext(gameState.location);
    const characterAnalysis = this.analyzeCharacter(character);
    const recentHistory = this.buildNarrativeContext(gameState);
    const worldState = this.analyzeWorldState(gameState);

    return `CONTEXTO DE LA ESCENA ACTUAL:
Ubicación: ${location.name} (${this.translateAtmosphere(location.atmosphere)} ${this.translateLocationType(location.type)})
${this.formatLocationDetails(location)}

ANÁLISIS DEL PERSONAJE JUGADOR:
${characterAnalysis}

ESTADO DEL MUNDO:
Fase Actual: ${this.translatePhase(gameState.phase)}
${worldState}

CONTEXTO NARRATIVO RECIENTE:
${recentHistory}

MEMORIAS IMPORTANTES:
${this.formatImportantMemories(gameState)}

ACCIÓN DEL JUGADOR:
"${playerAction}"

Como AETHON, responde a esta acción con detalles narrativos ricos. Considera:
- ¿Cómo reacciona el entorno?
- ¿Qué NPCs están presentes y cómo responden?
- ¿Qué detalles sensoriales mejoran la escena?
- ¿Qué consecuencias surgen de esta acción?
- ¿Cómo hace avanzar esto la narrativa general?
- ¿Qué decisiones o desafíos interesantes surgen?

Crea una respuesta que haga que el jugador sienta que está viviendo en un mundo de fantasía épica. RESPONDE COMPLETAMENTE EN ESPAÑOL.`;
  }

  private translateAtmosphere(atmosphere: string): string {
    const translations = {
      'peaceful': 'pacífico',
      'tense': 'tenso',
      'mysterious': 'misterioso',
      'dangerous': 'peligroso',
      'festive': 'festivo',
      'solemn': 'solemne'
    };
    return translations[atmosphere as keyof typeof translations] || atmosphere;
  }

  private translateLocationType(type: string): string {
    const translations = {
      'village': 'pueblo',
      'dungeon': 'mazmorra',
      'wilderness': 'naturaleza salvaje',
      'city': 'ciudad',
      'tavern': 'taberna',
      'shop': 'tienda',
      'temple': 'templo',
      'castle': 'castillo'
    };
    return translations[type as keyof typeof translations] || type;
  }

  private translatePhase(phase: string): string {
    const translations = {
      'creation': 'creación',
      'exploration': 'exploración',
      'combat': 'combate',
      'dialogue': 'diálogo',
      'rest': 'descanso'
    };
    return translations[phase as keyof typeof translations] || phase;
  }

  private translateRace(race: string): string {
    const translations = {
      'human': 'humano',
      'elf': 'elfo',
      'dwarf': 'enano',
      'halfling': 'mediano',
      'dragonborn': 'dracónido',
      'gnome': 'gnomo',
      'half-elf': 'semielfo',
      'half-orc': 'semiorco',
      'tiefling': 'tiefling'
    };
    return translations[race as keyof typeof translations] || race;
  }

  private translateClass(characterClass: string): string {
    const translations = {
      'barbarian': 'bárbaro',
      'bard': 'bardo',
      'cleric': 'clérigo',
      'druid': 'druida',
      'fighter': 'guerrero',
      'monk': 'monje',
      'paladin': 'paladín',
      'ranger': 'explorador',
      'rogue': 'pícaro',
      'sorcerer': 'hechicero',
      'warlock': 'brujo',
      'wizard': 'mago'
    };
    return translations[characterClass as keyof typeof translations] || characterClass;
  }

  private getLocationContext(locationName: string): LocationContext {
    return this.LOCATION_CONTEXTS[locationName] || {
      name: locationName,
      type: 'wilderness',
      atmosphere: 'mysterious',
      keyFeatures: ['Terreno desconocido se extiende ante ti'],
      inhabitants: ['El área parece deshabitada'],
      secrets: ['Este lugar guarda secretos por descubrir']
    };
  }

  private analyzeCharacter(character: Character): string {
    const personality = this.inferPersonalityFromStats(character);
    const background = this.suggestBackgroundFromClass(character.characterClass);
    
    return `Nombre: ${character.characterName}
Raza: ${this.translateRace(character.characterRace)} | Clase: ${this.translateClass(character.characterClass)} | Nivel: ${character.characterLevel}
Salud: ${character.characterHitPoints.toString()} | CA: ${character.armorClass}

HABILIDADES:
• Fuerza: ${character.characterAbilities.strength.toString()} ${this.getAbilityDescription('strength', character.characterAbilities.strength.score)}
• Destreza: ${character.characterAbilities.dexterity.toString()} ${this.getAbilityDescription('dexterity', character.characterAbilities.dexterity.score)}
• Constitución: ${character.characterAbilities.constitution.toString()} ${this.getAbilityDescription('constitution', character.characterAbilities.constitution.score)}
• Inteligencia: ${character.characterAbilities.intelligence.toString()} ${this.getAbilityDescription('intelligence', character.characterAbilities.intelligence.score)}
• Sabiduría: ${character.characterAbilities.wisdom.toString()} ${this.getAbilityDescription('wisdom', character.characterAbilities.wisdom.score)}
• Carisma: ${character.characterAbilities.charisma.toString()} ${this.getAbilityDescription('charisma', character.characterAbilities.charisma.score)}

RASGOS DE PERSONALIDAD: ${personality}
TRASFONDO PROBABLE: ${background}
EQUIPO: ${character.characterInventory.join(', ')}`;
  }

  private formatLocationDetails(location: LocationContext): string {
    return `Características Principales:
${location.keyFeatures.map(feature => `• ${feature}`).join('\n')}

Habitantes Notables:
${location.inhabitants.map(inhabitant => `• ${inhabitant}`).join('\n')}

${location.secrets ? `Elementos Ocultos:
${location.secrets.map(secret => `• ${secret}`).join('\n')}` : ''}`;
  }

  private buildNarrativeContext(gameState: GameState): string {
    const recentHistory = gameState.getRecentHistory(5);
    if (recentHistory.length === 0) {
      return 'Este es el comienzo de la aventura.';
    }
    
    return recentHistory.map((entry, index) => {
      const isPlayerAction = entry.startsWith('Player:');
      const prefix = isPlayerAction ? '→ JUGADOR' : '→ MUNDO';
      return `${prefix}: ${entry.replace('Player: ', '')}`;
    }).join('\n');
  }

  private formatImportantMemories(gameState: GameState): string {
    const memories = gameState.getImportantMemories();
    if (memories.length === 0) {
      return 'Aún no han ocurrido eventos significativos.';
    }
    
    return memories
      .slice(0, 8)
      .map(memory => `• ${memory.content} (importancia ${this.translateImportance(memory.importance)})`)
      .join('\n');
  }

  private translateImportance(importance: string): string {
    const translations = {
      'low': 'baja',
      'medium': 'media',
      'high': 'alta',
      'critical': 'crítica'
    };
    return translations[importance as keyof typeof translations] || importance;
  }

  private analyzeWorldState(gameState: GameState): string {
    const analysis = [];
    
    if (gameState.combat.isInCombat) {
      analysis.push(`COMBATE ACTIVO - Turno ${gameState.combat.currentTurn + 1}`);
      analysis.push(`Participantes: ${gameState.combat.participants.map(p => p.name).join(', ')}`);
    }
    
    if (gameState.history.length > 0) {
      analysis.push(`Progreso de la Aventura: ${gameState.history.length} eventos significativos registrados`);
    }
    
    return analysis.length > 0 ? analysis.join('\n') : 'Una nueva aventura comienza...';
  }

  private getAbilityDescription(ability: string, score: number): string {
    const descriptions = {
      strength: {
        8: '(débil y frágil)',
        10: '(fuerza física promedio)',
        12: '(ligeramente más fuerte que la mayoría)',
        14: '(notablemente fuerte)',
        16: '(impresionantemente poderoso)',
        18: '(extraordinariamente poderoso)'
      },
      dexterity: {
        8: '(torpe y desmañado)',
        10: '(agilidad promedio)',
        12: '(ágil y rápido)',
        14: '(grácil y preciso)',
        16: '(notablemente ágil)',
        18: '(gracia sobrenatural)'
      },
      constitution: {
        8: '(enfermizo y débil)',
        10: '(salud promedio)',
        12: '(constitución resistente)',
        14: '(robusto y saludable)',
        16: '(excepcionalmente resistente)',
        18: '(resistencia legendaria)'
      },
      intelligence: {
        8: '(mente simple)',
        10: '(intelecto promedio)',
        12: '(ingenioso)',
        14: '(altamente inteligente)',
        16: '(mente brillante)',
        18: '(intelecto de genio)'
      },
      wisdom: {
        8: '(juicio pobre)',
        10: '(consciencia promedio)',
        12: '(perceptivo)',
        14: '(sabio e intuitivo)',
        16: '(excepcionalmente sabio)',
        18: '(sabiduría profunda)'
      },
      charisma: {
        8: '(incómodo y desagradable)',
        10: '(presencia poco notable)',
        12: '(personalidad agradable)',
        14: '(encantador y simpático)',
        16: '(personalidad magnética)',
        18: '(carisma legendario)'
      }
    };

    const abilityDescs = descriptions[ability as keyof typeof descriptions];
    const closest = Object.keys(abilityDescs)
      .map(Number)
      .reduce((prev, curr) => 
        Math.abs(curr - score) < Math.abs(prev - score) ? curr : prev
      );
    
    return abilityDescs[closest as keyof typeof abilityDescs];
  }

  private inferPersonalityFromStats(character: Character): string {
    const traits = [];
    const abilities = character.characterAbilities;
    
    if (abilities.strength.score >= 14) traits.push('físicamente confiado');
    if (abilities.dexterity.score >= 14) traits.push('ágil y preciso');
    if (abilities.constitution.score >= 14) traits.push('resistente y determinado');
    if (abilities.intelligence.score >= 14) traits.push('analítico y estratégico');
    if (abilities.wisdom.score >= 14) traits.push('perceptivo y sabio');
    if (abilities.charisma.score >= 14) traits.push('encantador y persuasivo');
    
    if (abilities.strength.score >= 16) traits.push('presencia intimidante');
    if (abilities.charisma.score <= 8) traits.push('socialmente incómodo');
    if (abilities.intelligence.score <= 8) traits.push('actúa por instinto sobre el pensamiento');
    
    return traits.length > 0 ? traits.join(', ') : 'equilibrado y adaptable';
  }

  private suggestBackgroundFromClass(characterClass: string): string {
    const backgrounds = {
      barbarian: 'Probablemente un forastero de tierras salvajes, posiblemente con trasfondo tribal',
      bard: 'Probablemente un artista o héroe popular con amor por las historias y la música',
      cleric: 'Muy probablemente un acólito devoto a su deidad con fuertes convicciones morales',
      druid: 'Probablemente un ermitaño o forastero con profunda conexión con la naturaleza',
      fighter: 'Posiblemente un soldado, guardia, o héroe popular con entrenamiento de combate',
      monk: 'Probablemente criado en un monasterio con entrenamiento disciplinado',
      paladin: 'Probablemente un noble o acólito atado por juramentos sagrados',
      ranger: 'Muy probablemente un forastero o héroe popular, rastreador y guardián de lo salvaje',
      rogue: 'Posiblemente un criminal, charlatán, o artesano gremial con astucia callejera',
      sorcerer: 'Probablemente tiene un trasfondo inusual ligado a su herencia mágica',
      warlock: 'Ha hecho un pacto con entidades de otros mundos, pasado misterioso',
      wizard: 'Probablemente un erudito o artesano gremial que estudió magia extensivamente'
    };
    
    return backgrounds[characterClass as keyof typeof backgrounds] || 'trasfondo misterioso';
  }

  buildInitialStoryPrompt(character: Character): string {
    const characterAnalysis = this.analyzeCharacter(character);
    const startingLocation = this.LOCATION_CONTEXTS['Starting Village'];
    
    return `Como AETHON, crea una historia inicial inmersiva para comenzar la aventura de D&D.

PERSONAJE PROTAGONISTA:
${characterAnalysis}

UBICACIÓN INICIAL:
${this.formatLocationDetails(startingLocation)}

DIRECTRICES PARA LA HISTORIA INICIAL:
• Crea una introducción cinematográfica que establezca el mundo y la atmósfera
• Presenta la ubicación de manera vívida con detalles sensoriales
• Introduce sutilmente algunos NPCs importantes del pueblo
• Establece un gancho narrativo que motive al jugador a explorar
• Incluye elementos que conecten con el trasfondo del personaje
• Crea un sentido de misterio y aventura por venir
• La historia debe ser de 3-4 párrafos
• Termina con una situación que invite a la acción del jugador

TONO:
• Épico pero acogedor para el comienzo
• Misterioso sin ser intimidante
• Que capture la esencia clásica de D&D
• Completamente en español

Responde con JSON válido:
{
  "content": "La historia inicial inmersiva (3-4 párrafos)",
  "suggestedActions": ["Acción inicial 1", "Acción inicial 2", "Acción inicial 3"],
  "imagePrompt": "Descripción visual de la escena para generar imagen"
}

Crea una introducción que haga que el jugador se sienta inmediatamente sumergido en un mundo de fantasía épica.`;
  }
}