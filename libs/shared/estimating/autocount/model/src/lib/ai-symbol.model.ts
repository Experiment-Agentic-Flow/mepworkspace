import { ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';
import { AutocountAICategory } from './autocount-ai-category';

export interface AISymbol {
  id: string;
  category: AutocountAICategory | ScheduleCategory;
  name: string;
  iconUrl: string;
}

export interface AISymbolClass {
  name: string;
  category: AutocountAICategory | ScheduleCategory;
  checked?: boolean;
  symbols: AISymbol[];
}

export interface AISymbolCategory {
  category: AutocountAICategory | ScheduleCategory;
  categoryLabel: string;
  classes: AISymbolClass[];
}
