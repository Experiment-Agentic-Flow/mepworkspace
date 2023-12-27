import { Injectable } from '@angular/core';
import { PrimaryDrawingStateService } from '@hcworkspace/hcui/split-primary-drawing/feature';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class HcuiSplitPrimaryDrawingFeatureStateService extends PrimaryDrawingStateService {
  selectedAnnotationGroup$: Observable<AnnotationGroup>;
  isPrimaryDrawingDetachable$ = this.licenseFacade.featureSplitPrimaryDrawing$;
  selectedDrawing$ = this.drawingsFacade.selectedDrawing$;

  constructor(
    private licenseFacade: LicenseFacade,
    private annotationsFacade: AnnotationsFacade,
    private drawingsFacade: DrawingsFacade
  ) {
    super();
    this.selectedAnnotationGroup$ = this.annotationsFacade.selectedAnnotationGroups$.pipe(
      map((selectedAnnotationGroups) => (selectedAnnotationGroups.length > 0 ? selectedAnnotationGroups[0] : undefined))
    );
  }
}
