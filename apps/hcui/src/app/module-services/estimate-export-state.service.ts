import { Drawing, DrawingsFacade } from '@hcworkspace/hcui/drawings/data-access';
import { Injectable } from '@angular/core';
import { CloseoutFacade, CloseoutState } from '@hcworkspace/hcui/closeout/data-access';
import { StateService } from '@hcworkspace/hcui/estimate-export/data-access';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class EstimateExportStateService extends StateService {
  allDrawings$: Observable<Drawing[]>;
  closeoutState$: Observable<CloseoutState>;

  constructor(private closeoutFacade: CloseoutFacade, private drawingsFacade: DrawingsFacade) {
    super();
    this.allDrawings$ = this.drawingsFacade.allDrawings$;
    this.closeoutState$ = this.closeoutFacade.closeoutState$;
  }
}
