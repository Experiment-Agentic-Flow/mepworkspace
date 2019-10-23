import { WbsTypeDto } from 'apps/twineui/src/app/dto/wbstype';

export class WbsHierarchyDto {
  static constraints = {
    code: {minLength: 3, maxLength: 30},
    name: {minLength: 3, maxLength: 35},
    wbsTypes: { maxNumberOf: 7},
  };

  id: string;
  code: string;
  name: string;
  order: number;

  wbsTypes: WbsTypeDto[];
}