import { ViewRec } from './view-rec.interface';
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';

export interface UpdateViewRecToService {
  updateViewRec: (typeId: string, entity: ViewRec, fieldNames: string[], changeMethod: ChangeMethod) => void;
}
