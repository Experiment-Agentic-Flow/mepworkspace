import { Injectable } from '@angular/core';
import { PrimaryDrawingButtonStateService } from '@hcworkspace/hcui/split-canvas/feature';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class HcuiSplitCanvasFeatureStateService extends PrimaryDrawingButtonStateService {
  isPrimaryDrawingWindowDetachable$ = this.licenseFacade.featurePrimaryDrawingWindow$;
  activeDrawingId$: Observable<string>;

  constructor(private licenseFacade: LicenseFacade, private drawingsFacade: DrawingsFacade) {
    super();

    this.activeDrawingId$ = this.drawingsFacade.selectedDrawing$.pipe(map((drawing) => drawing?.id));
  }
}
