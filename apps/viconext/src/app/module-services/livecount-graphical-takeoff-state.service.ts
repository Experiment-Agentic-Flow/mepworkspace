import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/livecount/graphical-takeoff/feature';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';

@Injectable({ providedIn: 'root' })
export class LiveCountGraphicalTakeoffStateService extends StateService {
  cancelCurrentTakeoff = () => this.annotationsFacade.cancelTakeoff();

  constructor(
    private annotationsFacade: AnnotationsFacade
  ) {
    super();
  }
}
