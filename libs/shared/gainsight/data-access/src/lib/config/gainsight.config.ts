import { InjectionToken } from '@angular/core';

export interface GainsightConfig {
  productKey: string;

  // Bot IDs
  ID_KnowledgeBot: string;
}

export const GainsightConfigService = new InjectionToken<GainsightConfig>('GainsightConfig');
