import { WbsTypeDto } from 'libs/twine-persist/src/lib/wbses/models/dto/wbstype';

export class WbsHierarchyDto {
  static constraints = {
    code: {minLength: 0, maxLength: 35},
    name: {minLength: 0, maxLength: 35},
    wbsTypes: { maxNumberOf: 7},
  };

  id: string;
  code: string;
  name: string;
  order: number;

  wbsTypes: WbsTypeDto[];
}
