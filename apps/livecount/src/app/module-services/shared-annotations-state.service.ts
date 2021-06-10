import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { StateService } from '@hcworkspace/shared/annotations/feature';
import { Drawing, DrawingsDataAccessConfig, DrawingsFacade, Scale } from '@hcworkspace/shared/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { DrawingsStateService } from './drawings-state.service';

@Injectable({ providedIn: 'root' })
export class SharedAnnotationStateService extends StateService {
  accessToken$: Observable<string>;
  activeDrawingScale$: Observable<Scale>;
  allDrawings$: Observable<Drawing[]>;
  allScales$: Observable<Scale[]>;
  convertingDrawings$: Observable<Drawing[]>;
  currentDrawingScale$ = this.drawingsFacade.activeDrawingScale$;
  drawingsConvertURI =  this.config.drawingsConvertURI;
  lcFeatures$ = of(true);
  selectedEstimateId$: Observable<string>;
  selectedDrawing$: any;
  userId$: Observable<string>;

  clearSession = () => this.mepAuthenticationFacade.clearSession();
  convertDrawing  = (convertId: string, filename: string, estimateId, userId: string) => this.drawingsFacade.convertDrawing(convertId, filename, estimateId, userId);
  canDeleteDrawing = (id: string) => this.drawingsStateService.canDeleteDrawing(id);
  deleteDrawing = (drawingId: string) => this.drawingsFacade.deleteDrawing(drawingId);
  selectDrawing = (drawingId: any) => this.drawingsFacade.selectDrawing(drawingId);
  loadAllScales = () => this.drawingsFacade.loadAllScales();
  saveCalibratedDrawingScale = (calibratedScale: Scale) => this.drawingsFacade.saveCalibratedDrawingScale(calibratedScale);
  editDrawingScale = (drawingId: string, newScale: Scale, oldScaleId: string) => this.drawingsFacade.editDrawingScale(drawingId, newScale, oldScaleId);

  constructor(
    private drawingsFacade: DrawingsFacade,
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private config: DrawingsDataAccessConfig,
    private drawingsStateService: DrawingsStateService,
    private estimatesFacade: EstimatesFacade
    ) {
    super();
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
