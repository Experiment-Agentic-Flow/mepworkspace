import { BaseRateColumn } from "./base-rate-column";
import { UserRateColumn } from "./user-rate-column";

export class LabEqRateTableDto {
  static constraints = { name: { minLength: 0, maxLength: 80 }, notes: { minLength: 0, maxLength: 100 } };
  id: string;
  databaseId: string;
  name: string;
  currency: string;
  multiplier: number;
  notes: string;
  baseRateColumns: BaseRateColumn[];
  userRateColumns: UserRateColumn[];
  isDeleted: boolean;
  lastModified: Date;
}
