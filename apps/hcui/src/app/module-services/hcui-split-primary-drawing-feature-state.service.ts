import { Injectable } from '@angular/core';
import { PrimaryDrawingStateService } from '@hcworkspace/hcui/split-primary-drawing/feature';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class HcuiSplitPrimaryDrawingFeatureStateService extends PrimaryDrawingStateService {
  selectedAnnotationGroup$ = this.annotationsFacade.selectedAnnotationGroup$;
  isPrimaryDrawingDetachable$ = this.licenseFacade.featureSplitPrimaryDrawing$;
  activeDrawingId$: Observable<string>;

  constructor(
    private licenseFacade: LicenseFacade,
    private drawingsFacade: DrawingsFacade,
    private annotationsFacade: AnnotationsFacade
  ) {
    super();

    this.activeDrawingId$ = this.drawingsFacade.selectedDrawing$.pipe(map((drawing) => drawing?.id));
  }
}
