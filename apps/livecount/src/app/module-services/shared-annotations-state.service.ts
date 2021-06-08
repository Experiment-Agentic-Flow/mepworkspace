import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/shared/annotations/feature';
import { map } from 'rxjs/operators';
import { Drawing, DrawingsDataAccessConfig, DrawingsFacade, Scale } from '@hcworkspace/shared/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { DrawingsStateService } from './drawings-state.service';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';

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
  drawingsConvertURI =  this.config.drawingsConvertURI;

  clearSession = () => this.mepAuthenticationFacade.clearSession();
  convertDrawing  = (convertId: string, filename: string, estimateId, userId: string) => this.drawingsFacade.convertDrawing(convertId, filename, estimateId, userId);
  canDeleteDrawing = (id: string) => this.drawingsStateService.canDeleteDrawing(id);
  deleteDrawing = (drawingId: string) => this.drawingsFacade.deleteDrawing(drawingId);
  selectDrawing = (drawingId: any) => this.drawingsFacade.selectDrawing(drawingId);
  loadAllScales = () => this.drawingsFacade.loadAllScales();
   
  constructor(
    private licenseFacade: LicenseFacade,
    private drawingsFacade: DrawingsFacade,
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private config: DrawingsDataAccessConfig,
    private drawingsStateService: DrawingsStateService,
    private estimatesFacade: EstimatesFacade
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
