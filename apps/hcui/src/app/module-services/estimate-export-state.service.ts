import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Injectable } from '@angular/core';
import { CloseoutFacade, CloseoutState } from '@hcworkspace/hcui/closeout/data-access';
import { StateService } from '@hcworkspace/hcui/estimate-export/data-access';
import { Observable } from 'rxjs';
import { EstimateLineItemSummaryService } from '@hcworkspace/hcui/takeoff/summary/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';

@Injectable({ providedIn: 'root' })
export class EstimateExportStateService extends StateService {
  allActiveDrawings$: Observable<Drawing[]>;
  closeoutState$: Observable<CloseoutState>;
  loadedSub$: Observable<boolean>;
  loadedEquipment$: Observable<boolean>;
  loadedGeneralExpense$: Observable<boolean>;
  selectedProject$: Observable<ProjectResponse>;

  constructor(
    private closeoutFacade: CloseoutFacade,
    private drawingsFacade: DrawingsFacade,
    private estimateLineItemSummaryService: EstimateLineItemSummaryService,
    private projectsFacade: ProjectsFacade
  ) {
    super();
    this.allActiveDrawings$ = this.drawingsFacade.allActiveDrawings$;
    this.closeoutState$ = this.closeoutFacade.closeoutState$;
    this.loadedSub$ = this.closeoutFacade.loadedSub$;
    this.loadedEquipment$ = this.closeoutFacade.loadedEquipment$;
    this.loadedGeneralExpense$ = this.closeoutFacade.loadedGeneralExpense$;
    this.selectedProject$ = this.projectsFacade.selectedProject$;
  }

  getSummary(estimateId: string) {
    return this.estimateLineItemSummaryService.getSummary(estimateId);
  }

  loadSubcontractors() {
    this.closeoutFacade.loadSubcontractors();
  }

  loadEquipment() {
    this.closeoutFacade.loadEquipment();
  }

  loadGeneralExpense() {
    this.closeoutFacade.loadGeneralExpense();
  }
}
