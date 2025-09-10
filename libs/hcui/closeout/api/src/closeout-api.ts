import { Observable } from 'rxjs';
import {
  CloseoutState
} from '@hcworkspace/hcui/closeout/data-access';

export abstract class HcuiCloseoutApi {
  abstract closeoutState$: Observable<CloseoutState>;
  abstract loadedSub$: Observable<boolean>;
  abstract loadedEquipment$: Observable<boolean>;
  abstract loadedGeneralExpense$: Observable<boolean>;

  abstract loadSubcontractors(estimateId: string): void;

  abstract loadEquipment(estimateId: string): void;
  
  abstract loadGeneralExpense(estimateId: string): void;
}