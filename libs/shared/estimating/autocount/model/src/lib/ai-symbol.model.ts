import { ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';
import { AutocountAICategory } from './autocount-ai-category';

export interface AISymbol {
  id: string;
  category: AutocountAICategory | ScheduleCategory;
  name: string;
  iconUrl: string;
}

export interface AISymbolsByCategory {
  category: string;
  categoryLabel: string;
  symbolsByName: AISymbolByName[];
}

export interface AISymbolByName {
  name: string;
  checked?: boolean;
  symbols: AISymbol[];
}
