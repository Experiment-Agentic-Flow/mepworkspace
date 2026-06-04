import { ViewRec } from './view-rec.interface';

export interface AddViewRecToService {
  addViewRec: (typeId: string, entity: ViewRec, addMethod: string) => void;
}
