import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { StateService } from '@hcworkspace/shared/annotations/feature';
import { Drawing, DrawingsDataAccessConfig, DrawingsFacade, Scale } from '@hcworkspace/shared/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { DrawingsStateService } from './drawings-state.service';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { AnnotationsFacade, } from '@hcworkspace/shared/annotations/data-access';
import { CanvasCommand } from "@hcworkspace/data-models/estimate-models";
@Injectable({ providedIn: 'root' })
export class SharedAnnotationStateService extends StateService {
  activeDrawingScale$: Observable<Scale>;
  allDrawings$: Observable<Drawing[]>;
  allScales$: Observable<Scale[]>;
  selectedDrawing$: any;
  lcFeatures$ :Observable<boolean>;
  convertingDrawings$: Observable<Drawing[]>;
  accessToken$: Observable<string>;
  selectedEstimateId$: Observable<string>;
  userId$: Observable<string>;
  addCanvasCommand$: Observable<any>
  currentDrawingScale$ = this.drawingsFacade.activeDrawingScale$;
  drawingsConvertURI =  this.config.drawingsConvertURI;
  clearSession = () => this.mepAuthenticationFacade.clearSession();
  convertDrawing  = (convertId: string, filename: string, estimateId, userId: string) => this.drawingsFacade.convertDrawing(convertId, filename, estimateId, userId);
  loadAllScales = () => this.drawingsFacade.loadAllScales();
  canDeleteDrawing = (id: string) => this.drawingsStateService.canDeleteDrawing(id);
  deleteDrawing = (drawingId: string) => this.drawingsFacade.deleteDrawing(drawingId);
  selectDrawing = (drawingId: any) => this.drawingsFacade.selectDrawing(drawingId);
  addCanvasCommand = (command: CanvasCommand) => this.annotationsFacade.setActiveCanvasCommand(command);
  saveCalibratedDrawingScale = (calibratedScale: Scale) => this.drawingsFacade.saveCalibratedDrawingScale(calibratedScale);
  editDrawingScale = (drawingId: string, newScale: Scale, oldScaleId: string) => this.drawingsFacade.editDrawingScale(drawingId, newScale, oldScaleId);
   constructor(
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade,
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private config: DrawingsDataAccessConfig,
    private drawingsStateService: DrawingsStateService,
    private licenseFacade:LicenseFacade,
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
  public setScaleOnDrawing(scale, activeDrawing): void {
    if (scale && activeDrawing) {
      this.drawingsFacade.editDrawingScale(activeDrawing.id, scale, activeDrawing.scaleId);
    }
  }
}
