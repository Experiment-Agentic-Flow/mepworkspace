export interface ComponentMeta {
  name: string;
  domain: string;
  pattern: string;
  intent: string;
  personas: string[];
  states: string[];
  primaryAction?: string;
  misuse?: string[];
  accessibility?: string[];
  analytics?: string[];
  relatedScenarios?: string[];
}
