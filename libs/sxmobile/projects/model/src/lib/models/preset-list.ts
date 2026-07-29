import { IndustryType } from './industry-type.enum';

export interface PresetList {
  id: string;
  name: string;
  updatedAt: string;
  itemCount: number;
  ownerName?: string;
  description?: string;
  industryType?: IndustryType;
}
