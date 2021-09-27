import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { StateService } from '@hcworkspace/shared/drawings/feature';
import { TakeoffService } from '@hcworkspace/hcui/old-takeoff/data-access';
import { map } from 'rxjs/operators';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access'
import { environment } from '../../environments/environment';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { GraphicalTakeoffFacade } from '@hcworkspace/hcui/graphical-takeoff/data-access';
import { DrawingsDataAccessConfig } from '@hcworkspace/shared/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

@Injectable({ providedIn: 'root' })
export class SharedDrawingsStateService extends StateService {
  lcFeatures$: Observable<boolean>;
  enableMultiSelection$: Observable<boolean> = of(false);
  enableReordering$: Observable<boolean> = of(false);
  enableNewDrawingList$: Observable<boolean>;
  enableNewScales$: Observable<boolean>;
  userId$: Observable<string>;
  accessToken$: Observable<string>;
  selectedEstimateId$: Observable<string>;
  drawingsConvertURI = this.config.drawingsConvertURI;

  constructor(
    private takeoffService: TakeoffService,
    private licenseFacade: LicenseFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private annotationsFacade: AnnotationsFacade,
    private graphicalTakeoffFacade: GraphicalTakeoffFacade,
    private estimatesFacade: EstimatesFacade,
    private config: DrawingsDataAccessConfig
  ) {
    super();
    const environmentFeatures = environment.features;
    this.userId$ = this.mepAuthenticateFacade.userId$;
    this.lcFeatures$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_Features));
    this.enableNewScales$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_Scales || environmentFeatures.newScales));
    this.enableNewDrawingList$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_DrawingList || environmentFeatures.drawingList));
    this.accessToken$ = this.mepAuthenticateFacade.token$;
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
  }

  canDeleteDrawing(id: string): Observable<boolean> {
    //TODO: This kind of logics we can move into corresponding service/facade itself as we are using
    return this.takeoffService.getAllTakeoffRecordsByDrawingId(id).pipe(map(takeoff => takeoff.auditList.length < 1));
  }

  updateAnnotationsScale(drawingId: string, scaleMultiplierRatio: number) {
    this.annotationsFacade.updateAnnotationsScale(drawingId, scaleMultiplierRatio);
  }

  updateEstimateItemsScale(drawingId: string, scaleMultiplierRatio: number) {
    this.graphicalTakeoffFacade.updateScale(drawingId, scaleMultiplierRatio);
  }

  clearSession() {
    this.mepAuthenticateFacade.clearSession();
  }
}
