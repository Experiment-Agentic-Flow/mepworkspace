import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/ecui/graphical-takeoff/feature';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';

@Injectable({ providedIn: 'root' })
export class EcuiGraphicalTakeoffStateService extends StateService {
  cancelCurrentTakeoff = () => this.annotationsFacade.cancelTakeoff();

  constructor(
    private annotationsFacade: AnnotationsFacade
  ) {
    super();
  }
}
