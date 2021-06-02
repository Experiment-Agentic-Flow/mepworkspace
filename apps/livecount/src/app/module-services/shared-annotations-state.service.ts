import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/shared/annotations/feature';
import { map } from 'rxjs/operators';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
// import { AnnotationGroup, AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { Drawing, DrawingsDataAccessConfig, DrawingsFacade, Scale } from '@hcworkspace/shared/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { DrawingsStateService } from './drawings-state.service';

@Injectable({ providedIn: 'root' })
export class SharedAnnotationStateService extends StateService {
  allDrawings$: Observable<Drawing[]>;
  allScales$: Observable<Scale[]>;
  selectedDrawing$: any;
  lcFeatures$: Observable<boolean>;
  convertingDrawings$: Observable<Drawing[]>;
  accessToken$: Observable<string>;
  // drawingAnnotations$: Observable<any>;
  // currentAnnotation$: Observable<AnnotationGroup>;
  selectedEstimateId$: Observable<string>;
  userId$: Observable<string>;

  drawingsConvertURI =  this.config.drawingsConvertURI;

  clearSession = () => this.mepAuthenticationFacade.clearSession();

  convertDrawing  = (convertId: string, filename: string, estimateId, userId: string) => this.drawingsFacade.convertDrawing(convertId, filename, estimateId, userId);

  //toggleCanvasRefresh = (isCanvasRefreshEnabled: boolean) => this.annotationsFacade.toggleCanvasRefresh(isCanvasRefreshEnabled);

  canDeleteDrawing = (id: string) => this.drawingsStateService.canDeleteDrawing(id);

  deleteDrawing = (drawingId: string) => this.drawingsFacade.deleteDrawing(drawingId);
  
  selectDrawing = (drawingId: any) => this.drawingsFacade.selectDrawing(drawingId);
  

  constructor(
    private licenseFacade: LicenseFacade,
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade,
    private mepAuthenticationFacade: MepAuthenticateFacade,
    //private annotationsFacade: AnnotationsFacade,
    private config: DrawingsDataAccessConfig,
    private drawingsStateService: DrawingsStateService,

  ) {
    super();
    this.lcFeatures$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_Features));
    this.allDrawings$ = this.drawingsFacade.allDrawings$;
    this.allScales$ = this.drawingsFacade.allScales$;
    this.selectedDrawing$ = this.drawingsFacade.selectedDrawing$;
    this.convertingDrawings$ = this.drawingsFacade.convertingDrawings$;
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.accessToken$ = this.mepAuthenticationFacade.token$;
    this.userId$ = this.mepAuthenticationFacade.userId$;
    // this.drawingAnnotations$ = this.annotationsFacade.flattenedAnnotations$;
    // this.currentAnnotation$ = this.annotationsFacade.currentAnnotation$;

  }
}
