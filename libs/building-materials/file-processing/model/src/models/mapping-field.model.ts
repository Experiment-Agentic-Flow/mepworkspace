import { MappingSource } from '../enums/mapping-source.enum';
import { SuggestedTargetField } from './suggested-target-field.model';

export interface MappingField {
  sourceField: string;
  sampleValues: string[];
  targetFields: string[];
  ignored: boolean;
  source: MappingSource | null;
  suggestedTargetFields: SuggestedTargetField[];
}
