import { MappingOrigin } from '../enums/mapping-origin.enum';
import { SuggestedTargetField } from './suggested-target-field.model';

export interface MappingField {
  sourceField: string;
  sampleValues: string[];
  targetFields: string[];
  ignored: boolean;
  origin: MappingOrigin | null;
  suggestedTargetFields: SuggestedTargetField[];
}
