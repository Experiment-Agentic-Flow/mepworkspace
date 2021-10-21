import { Injectable } from '@angular/core';
import { Drawing, DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import {
  EstimateTakeoffFacade,
} from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { Observable } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { StateService } from '@hcworkspace/hcui/graphical-takeoff/feature';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';

@Injectable({ providedIn: 'root' })
export class GraphicalTakeoffStateService extends StateService {
  currentAnnotation$ = this.annotationsFacade.currentAnnotation$;
  currentLineItemQuantity$ = this.annotationsFacade.currentLineItemQuantity$;
  featureNewApplicationNavigation$: Observable<boolean>;
  selectedDrawing$: Observable<Drawing>;
  selectedEstimateId$: Observable<string>;

  cancelCurrentTakeoff = () => this.annotationsFacade.cancelTakeoff();
  clearSelectedLineItem = () => this.estimateTakeoffFacade.clearSelectedLineItem();
  createAnnotationGroup = (payload: any) => this.annotationsFacade.createAnnotationGroup(payload);
  resetCurrentTakeoff = () => this.annotationsFacade.resetCurrentTakeoff();
  updateSelectedLineItemQuantity = (quantity: number) =>
    this.estimateTakeoffFacade.updateSelectedLineItemQuantity(quantity);
  toggleAddTakeoffItemSlider = (value: boolean) => this.estimateTakeoffFacade.toggleAddTakeoffItemSlider(value);

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private licenseFacade: LicenseFacade  ) {
    super();

    this.selectedDrawing$ = this.drawingsFacade.selectedDrawing$;
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.featureNewApplicationNavigation$ = this.licenseFacade.featureNewApplicationNavigation$;
  }
}
