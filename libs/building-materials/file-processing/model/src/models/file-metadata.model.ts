import { FileJobPriority } from '../enums';

export interface FileMetadata {
  manufacturerId: string;
  priceEffectiveAt?: string;
  countries: string[];
  currency?: string;
  priority?: FileJobPriority;
  assignedToUserId?: string | null;
}
