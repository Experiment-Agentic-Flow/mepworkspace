import { WritableSignal } from '@angular/core';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { Observable } from "rxjs";

/**
 * `HcuiWbsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class HcuiWbsApi {
  wbsNodesList$: Observable<WbsNode[]>;
  allWbsNodesList$: Observable<WbsNode[]>;
  customerForestId$: Observable<string>;
  isCreateWbsTagPopupVisible: WritableSignal<boolean>;
}
