import { WbsTypeDto } from '../dto/wbstype';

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

  wbsTypes: WbsTypeDto[];
}
