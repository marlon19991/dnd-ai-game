import { GoogleGenerativeAI } from '@google/generative-ai';
import { INarrativeService, NarrativeRequest, NarrativeResponse } from '@/application/interfaces/INarrativeService';
import { API_CONFIG } from '../config/api';
import { AdvancedPromptSystem } from './AdvancedPromptSystem';
import { ContextualMemorySystem } from './ContextualMemorySystem';

export class GeminiNarrativeService implements INarrativeService {
  private readonly client: GoogleGenerativeAI;
  private readonly promptSystem: AdvancedPromptSystem;
  private readonly memorySystem: ContextualMemorySystem;

  constructor(apiKey: string) {
    this.client = new GoogleGenerativeAI(apiKey);
    this.promptSystem = new AdvancedPromptSystem();
    this.memorySystem = new ContextualMemorySystem();
  }

  async generateInitialStory(character: Character): Promise<NarrativeResponse> {
    console.log('🎭 Generating initial story for character:', character.characterName);
    
    const storyPrompt = this.promptSystem.buildInitialStoryPrompt(character);
    
    try {
      const model = this.client.getGenerativeModel({ 
        model: API_CONFIG.GEMINI.TEXT_MODEL,
        generationConfig: {
          maxOutputTokens: API_CONFIG.GEMINI.MAX_TOKENS,
          temperature: API_CONFIG.GEMINI.TEMPERATURE,
          topP: 0.9,
          topK: 40
        },
        systemInstruction: this.promptSystem.buildSystemPrompt()
      });

      console.log('🔄 Generating initial story with Gemini...');
      const result = await model.generateContent(storyPrompt);
      const response = await result.response;
      const text = response.text();

      console.log('✅ Initial story generated, length:', text.length);
      return this.parseNarrativeResponse(text);
      
    } catch (error) {
      console.error('❌ Error generating initial story:', error);
      
      // Fallback con historia inicial contextual
      return {
        content: `El sol se pone lentamente sobre Millbrook, un pintoresco pueblo donde ${character.characterName} ha llegado en busca de aventuras. Como ${this.translateClass(character.characterClass)} ${this.translateRace(character.characterRace)}, tu presencia no pasa desapercibida entre los lugareños. 

La posada "El Poni Saltarín" brilla con luz cálida, y el sonido del martillo del herrero Mara resuena por las calles empedradas. El anciano Whitmore observa desde su porche, sus ojos sabios sugiriendo que conoce secretos que podrían cambiar tu destino.

Una brisa nocturna trae susurros de aventuras por venir. Las estrellas comienzan a aparecer, y sientes que tu verdadero viaje está a punto de comenzar.`,
        suggestedActions: [
          "Dirigirse a la posada para buscar información",
          "Hablar con el anciano Whitmore",
          "Explorar la plaza del pueblo"
        ],
        imagePrompt: `${character.characterName}, un ${this.translateRace(character.characterRace)} ${this.translateClass(character.characterClass)}, llega al pintoresco pueblo de Millbrook al atardecer`
      };
    }
  }

  async generateNarrative(request: NarrativeRequest): Promise<NarrativeResponse> {
    console.log('🤖 Generating narrative with Gemini AI...');
    const systemPrompt = this.promptSystem.buildSystemPrompt();
    const userPrompt = this.promptSystem.buildUserPrompt(
      request.playerAction, 
      request.gameState, 
      request.character
    );

    // Add contextual memory to the prompt
    const enhancedPrompt = userPrompt + '\n\n' + 
      this.memorySystem.getEnhancedContext(request.gameState, request.character);

    console.log('📝 System prompt length:', systemPrompt.length);
    console.log('📝 User prompt preview:', userPrompt.substring(0, 200) + '...');

    try {
      const model = this.client.getGenerativeModel({ 
        model: API_CONFIG.GEMINI.TEXT_MODEL,
        generationConfig: {
          maxOutputTokens: API_CONFIG.GEMINI.MAX_TOKENS,
          temperature: API_CONFIG.GEMINI.TEMPERATURE,
          topP: 0.9,
          topK: 40
        },
        systemInstruction: systemPrompt
      });

      console.log('🔄 Calling Gemini API...');
      console.log('🔧 Model:', API_CONFIG.GEMINI.TEXT_MODEL);
      console.log('🔧 Max tokens:', API_CONFIG.GEMINI.MAX_TOKENS);
      
      const result = await model.generateContent(enhancedPrompt);
      const response = await result.response;
      const text = response.text();

      console.log('✅ Gemini response received, length:', text.length);
      console.log('📝 Response preview:', text.substring(0, 200) + '...');

      const narrativeResponse = this.parseNarrativeResponse(text);
      
      // Record this interaction in the memory system
      this.recordInteraction(request, narrativeResponse);
      
      return narrativeResponse;
    } catch (error) {
      console.error('❌ Error generating narrative with Gemini:', error);
      console.error('Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      });

      // Manejo específico de errores de cuota
      if (error instanceof Error && error.message.includes('quota')) {
        console.error('🚫 Error de cuota de Gemini API - Límite excedido');
        console.error('💡 Sugerencia: Espera unos minutos o actualiza a un plan de pago');
        return this.getQuotaExceededResponse(request);
      }

      // Manejo específico de errores de rate limiting
      if (error instanceof Error && error.message.includes('429')) {
        console.error('⏰ Rate limit excedido - Demasiadas solicitudes');
        return this.getRateLimitResponse(request);
      }

      return this.getFallbackResponse(request);
    }
  }

  private recordInteraction(request: NarrativeRequest, response: NarrativeResponse): void {
    // Determine the type of interaction
    const actionType = this.categorizePlayerAction(request.playerAction);
    
    // Record the event in the memory system
    this.memorySystem.addContextualEvent(
      actionType,
      request.playerAction,
      request.gameState.location,
      request.gameState,
      request.character,
      response.stateChanges ? Object.values(response.stateChanges).filter(Boolean) as string[] : []
    );

    // Update NPC relationships if mentioned in the response
    this.updateNPCRelationshipsFromResponse(response, request.playerAction);

    // Add rumors or quest hooks if discovered
    this.extractRumorsAndQuests(response);
  }

  private categorizePlayerAction(action: string): 'action' | 'consequence' | 'npc_interaction' | 'discovery' | 'combat' | 'dialogue' {
    const lowerAction = action.toLowerCase();
    
    if (lowerAction.includes('attack') || lowerAction.includes('fight') || lowerAction.includes('combat')) {
      return 'combat';
    }
    if (lowerAction.includes('talk') || lowerAction.includes('speak') || lowerAction.includes('say') || lowerAction.includes('ask')) {
      return 'dialogue';
    }
    if (lowerAction.includes('search') || lowerAction.includes('examine') || lowerAction.includes('investigate') || lowerAction.includes('look')) {
      return 'discovery';
    }
    if (lowerAction.includes('npc') || lowerAction.includes('character') || lowerAction.includes('person')) {
      return 'npc_interaction';
    }
    
    return 'action';
  }

  private updateNPCRelationshipsFromResponse(response: NarrativeResponse, action: string): void {
    // Extract NPC names from the response content
    const npcMentions = this.extractNPCMentions(response.content || '');
    
    npcMentions.forEach(npcName => {
      const relationshipChange = this.determineRelationshipChange(response.content || '', action);
      
      if (relationshipChange.trust !== 0 || relationshipChange.respect !== 0) {
        this.memorySystem.updateNPCRelationship(
          npcName,
          relationshipChange,
          `Player action: ${action}`
        );
      }
    });
  }

  private extractNPCMentions(content: string): string[] {
    // Simple NPC name extraction - could be enhanced with more sophisticated NLP
    const commonNPCNames = ['Tobias', 'Mara', 'Elder Whitmore', 'innkeeper', 'blacksmith', 'merchant', 'guard'];
    const mentions: string[] = [];
    
    commonNPCNames.forEach(name => {
      if (content.toLowerCase().includes(name.toLowerCase())) {
        mentions.push(name);
      }
    });
    
    return mentions;
  }

  private determineRelationshipChange(content: string, action: string): { trust: number; respect: number; fear: number } {
    const lowerContent = content.toLowerCase();
    const lowerAction = action.toLowerCase();
    
    let trust = 0;
    let respect = 0;
    let fear = 0;
    
    // Positive interactions
    if (lowerContent.includes('pleased') || lowerContent.includes('grateful') || lowerContent.includes('impressed')) {
      trust += 10;
      respect += 5;
    }
    
    // Negative interactions
    if (lowerContent.includes('angry') || lowerContent.includes('offended') || lowerContent.includes('suspicious')) {
      trust -= 10;
      respect -= 5;
    }
    
    // Intimidating actions
    if (lowerAction.includes('threaten') || lowerAction.includes('intimidate')) {
      fear += 15;
      respect -= 10;
    }
    
    // Helpful actions
    if (lowerAction.includes('help') || lowerAction.includes('assist') || lowerAction.includes('aid')) {
      trust += 15;
      respect += 10;
    }
    
    return { trust, respect, fear };
  }

  private extractRumorsAndQuests(response: NarrativeResponse): void {
    const content = response.content || '';
    
    // Extract potential rumors (sentences mentioning "rumor", "heard", "whisper", etc.)
    const rumorIndicators = ['rumor', 'heard', 'whisper', 'talk', 'gossip', 'mention'];
    const sentences = content.split(/[.!?]+/);
    
    sentences.forEach(sentence => {
      const lowerSentence = sentence.toLowerCase();
      if (rumorIndicators.some(indicator => lowerSentence.includes(indicator))) {
        this.memorySystem.addRumor(
          sentence.trim(),
          Math.random() > 0.3, // 70% chance it's true
          'Overheard conversation'
        );
      }
    });
    
    // Extract potential quest hooks (sentences with urgent or quest-like language)
    const questIndicators = ['need', 'help', 'problem', 'danger', 'missing', 'lost', 'reward', 'gold'];
    sentences.forEach(sentence => {
      const lowerSentence = sentence.toLowerCase();
      if (questIndicators.some(indicator => lowerSentence.includes(indicator)) && sentence.length > 30) {
        this.memorySystem.addQuestHook(
          'New Opportunity',
          sentence.trim(),
          'Local information',
          'medium',
          'side'
        );
      }
    });
  }


  private parseNarrativeResponse(responseText: string): NarrativeResponse {
    try {
      // Try to extract JSON from the response
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          content: parsed.content || responseText,
          suggestedActions: parsed.suggestedActions,
          requiresDiceRoll: parsed.requiresDiceRoll,
          stateChanges: parsed.stateChanges,
          imagePrompt: parsed.imagePrompt
        };
      }
      
      // Fallback if no JSON found
      return {
        content: responseText
      };
    } catch (error) {
      console.warn('Failed to parse JSON response, using raw text:', error);
      return {
        content: responseText
      };
    }
  }

  private getQuotaExceededResponse(request: NarrativeRequest): NarrativeResponse {
    const contextualResponses = this.generateContextualResponse(request, 'quota');
    return {
      content: contextualResponses.content,
      suggestedActions: contextualResponses.actions
    };
  }

  private getRateLimitResponse(request: NarrativeRequest): NarrativeResponse {
    const contextualResponses = this.generateContextualResponse(request, 'rate_limit');
    return {
      content: contextualResponses.content,
      suggestedActions: contextualResponses.actions
    };
  }

  private generateContextualResponse(request: NarrativeRequest, errorType: 'quota' | 'rate_limit' | 'fallback' = 'fallback'): { content: string, actions: string[] } {
    const { playerAction, character, gameState } = request;
    const characterName = character.characterName;
    const location = gameState.location;
    
    // Generar respuesta contextual basada en la acción del jugador
    let content = '';
    let actions: string[] = [];

    const lowerAction = playerAction.toLowerCase();
    
    // Respuestas específicas según la acción
    if (lowerAction.includes('canto') || lowerAction.includes('cantar')) {
      content = `${characterName} comienza a entonar una melodía. Tu voz resuena por ${location}, atrayendo la atención de quienes están cerca. Las notas parecen tener un efecto mágico en el ambiente, creando una atmósfera especial que invita tanto a la contemplación como a la acción.`;
      actions = [
        "Continuar cantando con más fuerza",
        "Observar las reacciones de los presentes",
        "Cambiar a una canción diferente"
      ];
    } else if (lowerAction.includes('mirar') || lowerAction.includes('observar')) {
      content = `${characterName} examina cuidadosamente los alrededores de ${location}. Tus ojos entrenados captan detalles que otros pasarían por alto. El ambiente está lleno de historias por descubrir y secretos por revelar.`;
      actions = [
        "Examinar algo específico más de cerca",
        "Buscar pistas ocultas",
        "Preguntar a alguien sobre lo que ves"
      ];
    } else if (lowerAction.includes('hablar') || lowerAction.includes('preguntar')) {
      content = `${characterName} se prepara para entablar conversación en ${location}. Las palabras que elijas ahora podrían abrir nuevas oportunidades o revelar información crucial para tu aventura.`;
      actions = [
        "Hacer una pregunta específica",
        "Presentarte cordialmente",
        "Ofrecer ayuda"
      ];
    } else {
      // Respuesta genérica pero contextual
      content = `${characterName} actúa con determinación en ${location}. Tu ${playerAction} resuena en el ambiente, y sientes que tu presencia comienza a tener un impacto en el mundo que te rodea. Los eventos que siguen dependerán de tus próximas decisiones.`;
      actions = [
        "Continuar con tu plan",
        "Evaluar la situación",
        "Buscar una alternativa"
      ];
    }

    if (errorType === 'quota') {
      content += "\n\n*[Nota técnica: El sistema de IA está temporalmente limitado por cuotas. La experiencia continuará normalmente pronto.]*";
    }

    return { content, actions };
  }

  private getFallbackResponse(request: NarrativeRequest): NarrativeResponse {
    const contextualResponse = this.generateContextualResponse(request, 'fallback');
    return {
      content: contextualResponse.content,
      suggestedActions: contextualResponse.actions
    };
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
}