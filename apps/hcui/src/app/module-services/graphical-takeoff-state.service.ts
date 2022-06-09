import { Injectable } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { combineLatest, Observable } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { StateService } from '@hcworkspace/hcui/graphical-takeoff/feature';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { map, takeWhile } from 'rxjs/operators';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

@Injectable({ providedIn: 'root' })
export class GraphicalTakeoffStateService extends StateService {
  alive = true;
  currentAnnotation$ = this.annotationsFacade.currentAnnotation$;
  isAnnotationGroupUpdated$ = this.annotationsFacade.isAnnotationGroupUpdated$;
  isAnnotationGroupDeleted$ = this.annotationsFacade.isAnnotationGroupDeleted$;
  currentLineItemQuantity$ = this.annotationsFacade.currentLineItemQuantity$;
  currentAnnotationQuantities$ = this.annotationsFacade.currentAnnotationQuantities$;
  selectedDrawing$: Observable<Drawing>;
  selectedEstimateId$: Observable<string>;
  featureLengthCountAssemblies$: Observable<boolean>;
  featureDevAutomaticFittings$: Observable<boolean>;
  featureAutomaticFittings$: Observable<boolean>;
  enableCraftTableAssembly$: Observable<boolean>
  isAssembliesTakeoffEnabled$: Observable<boolean>

  cancelCurrentTakeoff = () => this.annotationsFacade.cancelTakeoff();
  clearSelectedLineItem = () => this.estimateTakeoffFacade.clearSelectedLineItem();
  createAnnotationGroup = (payload: any) => this.annotationsFacade.createAnnotationGroup(payload);
  resetCurrentTakeoff = () => this.annotationsFacade.resetCurrentTakeoff();
  updateSelectedLineItemQuantity = (quantity: number) =>
    this.estimateTakeoffFacade.updateSelectedLineItemQuantity(quantity);

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private licenseFacade: LicenseFacade
  ) {
    super();

    this.selectedDrawing$ = this.drawingsFacade.selectedDrawing$;
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.featureLengthCountAssemblies$ = this.licenseFacade.featureLengthCountAssemblies$;
    this.enableCraftTableAssembly$ = this.licenseFacade.featureCraftTableAssembly$;
    this.featureDevAutomaticFittings$ = this.licenseFacade.featureDevAutomaticFittings$;
    this.isAssembliesTakeoffEnabled$ =
    combineLatest([this.licenseFacade.featureCraftTableAssembly$, this.licenseFacade.isNALicenseFlag$, this.estimatesFacade.selectedEstimateIndustry$]).pipe(
      takeWhile(() => this.alive),
      map(([hasCraftTableAssemblyFeature, isNALicense,estimateIndustry]) => {
        return hasCraftTableAssemblyFeature && isNALicense && estimateIndustry === DiscriminatorIndustry.Electrical;
      }));
    this.featureAutomaticFittings$ = this.licenseFacade.featureAutomaticFittings$;
  }

  updateSelectedAssemblyQuantities(assemblyLength: number, assemblyCount: number) {
    return this.estimateTakeoffFacade.updateSelectedAssemblyQuantities(assemblyLength, assemblyCount);
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
