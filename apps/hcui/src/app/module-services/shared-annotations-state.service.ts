import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/shared/annotations/feature';
import { map } from 'rxjs/operators';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { AnnotationGroup, AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { Drawing, DrawingsDataAccessConfig, DrawingsFacade, Scale } from '@hcworkspace/shared/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { DrawingsStateService } from './drawings-state.service';
import { CanvasCommand } from '@hcworkspace/data-models/estimate-models';

@Injectable({ providedIn: 'root' })
export class SharedAnnotationStateService extends StateService {
  activeCommand$ = this.annotationsFacade.activeCanvasCommand$;
  activeDrawingScale$: Observable<Scale>;
  allDrawings$: Observable<Drawing[]>;
  allScales$: Observable<Scale[]>;
  selectedDrawing$: any;
  lcFeatures$: Observable<boolean>;
  convertingDrawings$: Observable<Drawing[]>;
  accessToken$: Observable<string>;
  selectedEstimateId$: Observable<string>;
  userId$: Observable<string>;
  drawingsConvertURI =  this.config.drawingsConvertURI;
  clearSession = () => this.mepAuthenticationFacade.clearSession();
  createAnnotationGroup = (annotationGroup: any) => this.annotationsFacade.createAnnotationGroup(annotationGroup);
  convertDrawing  = (convertId: string, filename: string, estimateId, userId: string) => this.drawingsFacade.convertDrawing(convertId, filename, estimateId, userId);
  loadAllScales = () => this.drawingsFacade.loadAllScales();
  canDeleteDrawing = (id: string) => this.drawingsStateService.canDeleteDrawing(id);
  loadAnnotationsForDrawing = (drawingId: string) => this.annotationsFacade.loadAnnotationsForDrawing(drawingId);
  deleteDrawing = (drawingId: string) => this.drawingsFacade.deleteDrawing(drawingId);
  addCanvasCommand = (command: CanvasCommand) => this.annotationsFacade.setActiveCanvasCommand(command);
  selectDrawing = (drawingId: any) => this.drawingsFacade.selectDrawing(drawingId);

   constructor(
    private licenseFacade: LicenseFacade,
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade,
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private config: DrawingsDataAccessConfig,
    private drawingsStateService: DrawingsStateService,
    private annotationsFacade: AnnotationsFacade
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
    this.activeDrawingScale$ = this.drawingsFacade.activeDrawingScale$;
     }
  public setScale(scale, activeDrawing): void {
    if (scale && activeDrawing) {
      this.drawingsFacade.editDrawingScale(activeDrawing.id, scale, activeDrawing.scaleId);
    }
  }
}
