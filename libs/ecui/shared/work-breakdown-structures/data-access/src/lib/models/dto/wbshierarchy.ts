import { WbsTypeClients, WbsTypeDto } from '../dto/wbstype';
import { WbsItemDto } from './wbsitem';

export class WbsHierarchyDto {
  static constraints = {
    code: {minLength: 1, maxLength: 35},
    name: {minLength: 1, maxLength: 35},
    wbsTypes: { maxNumberOf: 7},
  };

  id: string;
  code: string;
  name: string;
  order: number;

  isJobCostCategory: boolean;
  isOnline: boolean;
  isDefault: boolean;

  createdBy: string;
  createdById: string;
  created: Date;
  lastModifiedBy: string;
  lastModifiedById: string;
  lastModified: Date;
  
  wbsTypeClient: WbsTypeClients;
  clientId: string;  

  wbsTypes: {    
    id: string;
    code: string;
    name: string;
    wbsItems?: WbsItemDto[];
  }[];
}
