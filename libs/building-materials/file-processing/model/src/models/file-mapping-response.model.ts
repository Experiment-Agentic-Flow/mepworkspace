import { MappingField } from './mapping-field.model';

export interface FileMappingResponse {
  fieldId: string;
  fieldMappings: MappingField[];
}
