import { Injectable } from '@angular/core';

/**
 * Injectable configuration for the Corsa AI Assistant.
 * Provided at the app root level with environment-specific values.
 */
@Injectable()
export class AiAssistantConfig {
  /** The Trimble Agentic Studio agent ID for the Corsa AI assistant. */
  agentId: string = '';

  /** The Trimble Agentic Platform environment. Controls the Chat UI iframe URL. */
  chatUiEnvironment: 'development' | 'stage' | 'prod' = 'development';

  /** Enables registration of local UI-side tools before each agent run. */
  enableLocalUiTools: boolean = false;
}
