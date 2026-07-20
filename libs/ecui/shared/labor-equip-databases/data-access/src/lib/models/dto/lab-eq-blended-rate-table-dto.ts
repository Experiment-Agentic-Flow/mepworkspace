import { RateTableBlend } from './rate-table-blend';

export class LabEqBlendedRateTableDto {
  static constraints = { name: { minLength: 1, maxLength: 80 } };
  id: string;
  databaseId: string;
  name: string;
  rateTableBlends: RateTableBlend[];
  isDeleted: boolean;
  lastModified: Date;
}
