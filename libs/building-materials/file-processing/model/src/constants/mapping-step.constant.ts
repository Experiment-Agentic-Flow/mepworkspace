import { MappingOrigin } from '../enums';

export const MAPPING_STEP_ORIGIN_ICON: Record<MappingOrigin, string> = {
  [MappingOrigin.Ai]: 'ai_stars',
  [MappingOrigin.Dictionary]: 'user_guide',
  [MappingOrigin.Manual]: 'person',
};

export const CONFIDENCE_THRESHOLDS = {
  HIGH: 75,
  MEDIUM: 20,
} as const;
