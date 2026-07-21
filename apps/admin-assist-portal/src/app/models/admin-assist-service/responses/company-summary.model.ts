import { CompanyBase } from './company-base.model';
import { User } from './user.model';

export interface CompanySummary extends CompanyBase {
  users: Array<User>;
}
