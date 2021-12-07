import { InjectionToken } from '@angular/core';

export interface GainsightConfig {
  apiUrl: string;
  productKey: string;
  // Bot IDs
  ID_KnowledgeBot: string;
}

export const GainsightConfigService = new InjectionToken<GainsightConfig>('GainsightConfig');
