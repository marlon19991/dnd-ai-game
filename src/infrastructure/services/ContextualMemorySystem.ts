import { GameState, GameMemory } from '@/domain/entities/GameState';
import { Character } from '@/domain/entities/Character';

export interface ContextualEvent {
  id: string;
  type: 'action' | 'consequence' | 'npc_interaction' | 'discovery' | 'combat' | 'dialogue';
  content: string;
  location: string;
  participants: string[];
  outcomes: string[];
  emotionalTone: 'positive' | 'negative' | 'neutral' | 'tense' | 'mysterious';
  significance: 'low' | 'medium' | 'high' | 'critical';
  timestamp: Date;
  relatedEvents: string[];
}

export interface NPCRelationship {
  npcName: string;
  relationship: 'hostile' | 'unfriendly' | 'neutral' | 'friendly' | 'allied';
  trust: number; // -100 to 100
  respect: number; // -100 to 100
  fear: number; // 0 to 100
  lastInteraction: Date;
  sharedHistory: string[];
  knownSecrets: string[];
}

export interface WorldState {
  reputation: {
    overall: 'unknown' | 'infamous' | 'notorious' | 'respected' | 'heroic' | 'legendary';
    byLocation: Record<string, number>; // -100 to 100
    byFaction: Record<string, number>;
  };
  rumors: Array<{
    content: string;
    truth: boolean;
    source: string;
    spread: number;
  }>;
  questHooks: Array<{
    title: string;
    description: string;
    source: string;
    urgency: 'low' | 'medium' | 'high' | 'critical';
    type: 'main' | 'side' | 'personal' | 'faction';
  }>;
  environmentalChanges: Array<{
    location: string;
    change: string;
    cause: 'player' | 'time' | 'other';
  }>;
}

export class ContextualMemorySystem {
  private events: ContextualEvent[] = [];
  private npcRelationships: Map<string, NPCRelationship> = new Map();
  private worldState: WorldState = this.initializeWorldState();

  constructor() {
    this.initializeWorldState();
  }

  private initializeWorldState(): WorldState {
    return {
      reputation: {
        overall: 'unknown',
        byLocation: {},
        byFaction: {}
      },
      rumors: [],
      questHooks: [
        {
          title: 'Strange Lights in the Forest',
          description: 'Villagers report seeing mysterious lights in Shadowmere Woods at night',
          source: 'Village rumors',
          urgency: 'low',
          type: 'side'
        },
        {
          title: 'The Missing Merchant',
          description: 'A wealthy merchant has not returned from his journey to the neighboring town',
          source: 'Innkeeper Tobias',
          urgency: 'medium',
          type: 'main'
        }
      ],
      environmentalChanges: []
    };
  }

  addContextualEvent(
    type: ContextualEvent['type'],
    content: string,
    location: string,
    gameState: GameState,
    character: Character,
    outcomes: string[] = []
  ): ContextualEvent {
    const event: ContextualEvent = {
      id: crypto.randomUUID(),
      type,
      content,
      location,
      participants: [character.characterName],
      outcomes,
      emotionalTone: this.determineEmotionalTone(content, type),
      significance: this.determineSignificance(content, type, outcomes),
      timestamp: new Date(),
      relatedEvents: this.findRelatedEvents(content, location)
    };

    this.events.push(event);
    this.updateWorldStateFromEvent(event, character);
    
    // Keep only the last 50 events to manage memory
    if (this.events.length > 50) {
      this.events = this.events.slice(-50);
    }

    return event;
  }

  getEnhancedContext(gameState: GameState, character: Character): string {
    const recentEvents = this.getRecentEvents(5);
    const relevantRelationships = this.getRelevantNPCRelationships(gameState.location);
    const activeQuests = this.getActiveQuestHooks();
    const locationHistory = this.getLocationHistory(gameState.location);

    return `CONTEXTO MEJORADO:

EVENTOS SIGNIFICATIVOS RECIENTES:
${recentEvents.map(event => this.formatEventForContext(event)).join('\n')}

RELACIONES CON NPCs:
${relevantRelationships.map(rel => this.formatRelationshipForContext(rel)).join('\n')}

REPUTACIÓN DEL JUGADOR:
Posición General: ${this.translateReputationLevel(this.worldState.reputation.overall)}
${this.formatReputationByLocation()}

GANCHOS DE MISIÓN ACTIVOS:
${activeQuests.map(quest => this.formatQuestHook(quest)).join('\n')}

HISTORIAL DE UBICACIÓN:
${locationHistory.map(event => `• ${event.content} (${this.timeAgo(event.timestamp)})`).join('\n')}

RUMORES ACTUALES:
${this.worldState.rumors.slice(0, 3).map(rumor => `• "${rumor.content}" (de ${rumor.source})`).join('\n')}`;
  }

  updateNPCRelationship(
    npcName: string,
    relationshipChange: Partial<NPCRelationship>,
    interaction: string
  ): void {
    const existing = this.npcRelationships.get(npcName) || this.createDefaultNPCRelationship(npcName);
    
    const updated: NPCRelationship = {
      ...existing,
      ...relationshipChange,
      lastInteraction: new Date(),
      sharedHistory: [...existing.sharedHistory, interaction]
    };

    // Update relationship status based on trust/respect levels
    if (updated.trust > 60 && updated.respect > 40) {
      updated.relationship = 'allied';
    } else if (updated.trust > 20 && updated.respect > 0) {
      updated.relationship = 'friendly';
    } else if (updated.trust < -20 || updated.respect < -40) {
      updated.relationship = 'unfriendly';
    } else if (updated.trust < -60 || updated.respect < -60) {
      updated.relationship = 'hostile';
    } else {
      updated.relationship = 'neutral';
    }

    this.npcRelationships.set(npcName, updated);
  }

  addRumor(content: string, truth: boolean, source: string): void {
    this.worldState.rumors.push({
      content,
      truth,
      source,
      spread: 1
    });

    // Keep only the most recent/relevant rumors
    if (this.worldState.rumors.length > 10) {
      this.worldState.rumors = this.worldState.rumors
        .sort((a, b) => b.spread - a.spread)
        .slice(0, 10);
    }
  }

  addQuestHook(title: string, description: string, source: string, urgency: WorldState['questHooks'][0]['urgency'], type: WorldState['questHooks'][0]['type']): void {
    this.worldState.questHooks.push({
      title,
      description,
      source,
      urgency,
      type
    });
  }

  getConsequenceSuggestions(action: string, location: string, character: Character): string[] {
    const suggestions = [];
    const locationEvents = this.getLocationHistory(location);
    const relevantNPCs = this.getRelevantNPCRelationships(location);

    // Analyze previous actions for patterns
    const similarActions = locationEvents.filter(event => 
      this.actionSimilarity(action, event.content) > 0.5
    );

    if (similarActions.length > 0) {
      suggestions.push('Consider how similar past actions affected this location');
    }

    // Check NPC relationships
    const hostileNPCs = relevantNPCs.filter(npc => npc.relationship === 'hostile');
    const friendlyNPCs = relevantNPCs.filter(npc => npc.relationship === 'friendly');

    if (hostileNPCs.length > 0) {
      suggestions.push(`Be wary of ${hostileNPCs.map(npc => npc.npcName).join(', ')} who may react negatively`);
    }

    if (friendlyNPCs.length > 0) {
      suggestions.push(`${friendlyNPCs.map(npc => npc.npcName).join(', ')} may be more receptive to your actions`);
    }

    return suggestions;
  }

  private determineEmotionalTone(content: string, type: ContextualEvent['type']): ContextualEvent['emotionalTone'] {
    const lowerContent = content.toLowerCase();
    
    if (type === 'combat' || lowerContent.includes('attack') || lowerContent.includes('fight')) {
      return 'tense';
    }
    
    if (lowerContent.includes('mystery') || lowerContent.includes('strange') || lowerContent.includes('unknown')) {
      return 'mysterious';
    }
    
    if (lowerContent.includes('success') || lowerContent.includes('victory') || lowerContent.includes('reward')) {
      return 'positive';
    }
    
    if (lowerContent.includes('failure') || lowerContent.includes('death') || lowerContent.includes('loss')) {
      return 'negative';
    }
    
    return 'neutral';
  }

  private determineSignificance(content: string, type: ContextualEvent['type'], outcomes: string[]): ContextualEvent['significance'] {
    if (type === 'combat' || outcomes.length > 2) {
      return 'high';
    }
    
    if (type === 'discovery' || type === 'npc_interaction') {
      return 'medium';
    }
    
    return 'low';
  }

  private findRelatedEvents(content: string, location: string): string[] {
    return this.events
      .filter(event => 
        event.location === location || 
        this.actionSimilarity(content, event.content) > 0.3
      )
      .slice(-3)
      .map(event => event.id);
  }

  private actionSimilarity(action1: string, action2: string): number {
    const words1 = action1.toLowerCase().split(' ');
    const words2 = action2.toLowerCase().split(' ');
    const commonWords = words1.filter(word => words2.includes(word));
    return commonWords.length / Math.max(words1.length, words2.length);
  }

  private updateWorldStateFromEvent(event: ContextualEvent, character: Character): void {
    // Update reputation based on event type and outcomes
    if (event.type === 'combat' && event.outcomes.includes('victory')) {
      this.adjustReputation(event.location, 'combat_victory', 10);
    }
    
    if (event.type === 'npc_interaction' && event.emotionalTone === 'positive') {
      this.adjustReputation(event.location, 'positive_interaction', 5);
    }
    
    // Add environmental changes based on significant events
    if (event.significance === 'high') {
      this.worldState.environmentalChanges.push({
        location: event.location,
        change: `Evidence of ${character.characterName}'s actions remains`,
        cause: 'player'
      });
    }
  }

  private adjustReputation(location: string, reason: string, amount: number): void {
    const current = this.worldState.reputation.byLocation[location] || 0;
    this.worldState.reputation.byLocation[location] = Math.max(-100, Math.min(100, current + amount));
    
    // Update overall reputation
    const avgReputation = Object.values(this.worldState.reputation.byLocation).reduce((a, b) => a + b, 0) / 
                          Object.values(this.worldState.reputation.byLocation).length;
    
    if (avgReputation > 60) this.worldState.reputation.overall = 'heroic';
    else if (avgReputation > 30) this.worldState.reputation.overall = 'respected';
    else if (avgReputation < -60) this.worldState.reputation.overall = 'infamous';
    else if (avgReputation < -30) this.worldState.reputation.overall = 'notorious';
    else this.worldState.reputation.overall = 'unknown';
  }

  private getRecentEvents(count: number): ContextualEvent[] {
    return this.events
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, count);
  }

  private getRelevantNPCRelationships(location: string): NPCRelationship[] {
    return Array.from(this.npcRelationships.values())
      .filter(rel => {
        const recentInteraction = Date.now() - rel.lastInteraction.getTime() < 24 * 60 * 60 * 1000; // Last 24 hours
        const hasSharedHistory = rel.sharedHistory.some(history => history.includes(location));
        return recentInteraction || hasSharedHistory || rel.relationship !== 'neutral';
      });
  }

  private getActiveQuestHooks(): WorldState['questHooks'] {
    return this.worldState.questHooks.filter(quest => 
      quest.urgency === 'high' || quest.urgency === 'critical' || quest.type === 'main'
    );
  }

  private getLocationHistory(location: string): ContextualEvent[] {
    return this.events
      .filter(event => event.location === location)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, 5);
  }

  private createDefaultNPCRelationship(npcName: string): NPCRelationship {
    return {
      npcName,
      relationship: 'neutral',
      trust: 0,
      respect: 0,
      fear: 0,
      lastInteraction: new Date(),
      sharedHistory: [],
      knownSecrets: []
    };
  }

  private formatEventForContext(event: ContextualEvent): string {
    const timeAgo = this.timeAgo(event.timestamp);
    return `• [${event.type.toUpperCase()}] ${event.content} (${timeAgo}, ${event.significance} significance)`;
  }

  private formatRelationshipForContext(rel: NPCRelationship): string {
    return `• ${rel.npcName}: ${rel.relationship} (Trust: ${rel.trust}, Respect: ${rel.respect})`;
  }

  private translateReputationLevel(level: string): string {
    const translations = {
      'unknown': 'desconocido',
      'infamous': 'infame',
      'notorious': 'notorio',
      'respected': 'respetado',
      'heroic': 'heroico',
      'legendary': 'legendario'
    };
    return translations[level as keyof typeof translations] || level;
  }

  private formatReputationByLocation(): string {
    const entries = Object.entries(this.worldState.reputation.byLocation);
    if (entries.length === 0) return 'Aún no se ha establecido reputación';
    
    return entries
      .map(([location, rep]) => `${location}: ${this.getReputationLabel(rep)}`)
      .join(', ');
  }

  private getReputationLabel(reputation: number): string {
    if (reputation > 60) return 'Heroico';
    if (reputation > 30) return 'Bien considerado';
    if (reputation > 10) return 'Positivo';
    if (reputation > -10) return 'Neutral';
    if (reputation > -30) return 'Cuestionable';
    if (reputation > -60) return 'Mal visto';
    return 'Despreciado';
  }

  private formatQuestHook(quest: WorldState['questHooks'][0]): string {
    return `• [${quest.urgency.toUpperCase()}] ${quest.title}: ${quest.description} (Source: ${quest.source})`;
  }

  private timeAgo(timestamp: Date): string {
    const minutes = Math.floor((Date.now() - timestamp.getTime()) / (1000 * 60));
    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  }
}