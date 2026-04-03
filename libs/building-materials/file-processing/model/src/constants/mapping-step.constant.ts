import { MappingSource } from '../enums';

export const MAPPING_STEP_SOURCE_ICON: Record<MappingSource, string> = {
  [MappingSource.Ai]: 'ai_stars',
  [MappingSource.Dictionary]: 'user_guide',
  [MappingSource.Manual]: 'person',
};
