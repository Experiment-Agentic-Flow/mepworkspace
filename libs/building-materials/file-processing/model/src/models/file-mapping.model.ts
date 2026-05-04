import { MappingField } from './mapping-field.model';

export interface FileMapping {
  fileId: string;
  mappings: MappingField[];
}
