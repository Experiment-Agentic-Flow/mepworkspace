import { PassValueDto } from './pass-value-dto.model';

/**
 * Interface representing a pass, as received from the backend.
 */
export interface PassDto {
  passNumber: number;
  type: string;
  remark: string;
  formulaId: string;
  values: PassValueDto[];
  result: PassValueDto;
}
