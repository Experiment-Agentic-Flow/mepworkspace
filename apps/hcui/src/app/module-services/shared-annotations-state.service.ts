import { Injectable } from '@angular/core';
import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { EstimatesFacade, MeasurementSystem } from '@hcworkspace/hcui/estimates/data-access';
import { StateService } from '@hcworkspace/shared/annotations/feature';
import { Drawing, DrawingsDataAccessConfig, DrawingsFacade, Scale } from '@hcworkspace/shared/drawings/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { ScalesFacade } from '@hcworkspace/shared/scales/data-access';
import { combineLatest, Observable } from 'rxjs';
import { distinctUntilChanged, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { DrawingsStateService } from './drawings-state.service';

@Injectable({ providedIn: 'root' })
export class SharedAnnotationStateService extends StateService {
  activeDrawingScale$: Observable<Scale>;
  allDrawings$: Observable<Drawing[]>;
  allScales$: Observable<Scale[]>;
  allNewScales$: Observable<Scale[]>;
  allCalibratedScales$: Observable<Scale[]>;
  selectedDrawing$: Observable<Drawing>;
  lcFeatures$: Observable<boolean>;
  convertingDrawings$: Observable<Drawing[]>;
  accessToken$: Observable<string>;
  selectedEstimateId$: Observable<string>;
  userId$: Observable<string>;
  featureFlagData$: Observable<FeatureToggleData>;
  addCanvasCommand$: Observable<any>
  currentDrawingScale$ = this.drawingsFacade.activeDrawingScale$; //CHANGE
  drawingsConvertURI =  this.config.drawingsConvertURI;
  featureNewApplicationNavigation$ = this.licenseFacade.featureNewApplicationNavigation$;
  enableNewScales$: Observable<boolean>;
  scales$: Observable<Scale[]>;
  selectedScale$: Observable<Scale>;

  clearSession = () => this.mepAuthenticationFacade.clearSession();
  convertDrawing  = (convertId: string, filename: string, estimateId, userId: string) => this.drawingsFacade.convertDrawing(convertId, filename, estimateId, userId);
  loadAllScales = () => this.drawingsFacade.loadAllScales();
  canDeleteDrawing = (id: string) => this.drawingsStateService.canDeleteDrawing(id);
  deleteDrawing = (drawingId: string) => this.drawingsFacade.deleteDrawing(drawingId);
  selectDrawing = (drawingId: any) => this.drawingsFacade.selectDrawing(drawingId);
  saveCalibratedDrawingScale = (calibratedScale: Scale) => this.drawingsFacade.saveCalibratedDrawingScale(calibratedScale);

  constructor(
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade,
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private config: DrawingsDataAccessConfig,
    private drawingsStateService: DrawingsStateService,
    private licenseFacade: LicenseFacade,
    private scalesFacade: ScalesFacade
    ) {
    super();
    this.featureFlagData$ = this.licenseFacade.featureFlagData$;
    this.lcFeatures$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_Features));
    this.allDrawings$ = this.drawingsFacade.allDrawings$;
    this.allScales$ = this.drawingsFacade.allScales$;
    this.allCalibratedScales$ = this.drawingsFacade.allCalibratedDrawingScales$;
    this.allNewScales$ = combineLatest([this.scalesFacade.scales$, this.estimatesFacade.selectedEstimateMeasurementSystem$]).pipe(
      map(([scales, measurementSystem]) =>{
        return measurementSystem === MeasurementSystem.UsScale
          ? scales.filter(scale => scale.scaleType !== 'Metric')
          : scales.filter(scale => scale.scaleType !== 'Imperial')
      })
    );
    this.selectedDrawing$ = this.drawingsFacade.selectedDrawing$;
    this.convertingDrawings$ = this.drawingsFacade.convertingDrawings$;
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.accessToken$ = this.mepAuthenticationFacade.token$;
    this.userId$ = this.mepAuthenticationFacade.userId$;
    this.activeDrawingScale$ = this.drawingsFacade.activeDrawingScale$;

    const environmentFeatures = environment.features;
    this.enableNewScales$ =  this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_Scales || environmentFeatures.newScales));

    this.scales$ = combineLatest([
      this.allScales$,
      this.allNewScales$,
      this.allCalibratedScales$,
      this.selectedDrawing$,
      this.enableNewScales$,
    ]).pipe(
      distinctUntilChanged(),
      map(([oldScales, newScales,  calibratedScales, drawing, isNewScalesFeatureEnabled]) =>
        {
          if (!isNewScalesFeatureEnabled) {
            return [...oldScales];  //Remember: oldScales have calibrated scales in them!
          }

          const isScaleFoundInNewScalesList = [...newScales, ...calibratedScales].some(scale => scale.id === drawing?.scaleId);

          // Is the scale set via new method?
          const isNewScaleSet = isScaleFoundInNewScalesList && drawing?.scaleId === drawing?.scale?.id;

          const orphanedOldScale = oldScales.find(x => x.id === drawing?.scaleId);

          if (!isNewScaleSet && drawing?.scaleId && orphanedOldScale ) {
            // If scale not set with the new method and the drawing has a scale id which is not present in the 'new scales list' then
            // extract the orphaned scale from oldScales and append it to the list.
            return [...newScales, orphanedOldScale, ...calibratedScales]
          }

          //The scale set on the drawing has been deleted from the new scales list.
          if (!isScaleFoundInNewScalesList && drawing?.scale) {
            return [...newScales, drawing.scale, ...calibratedScales]
          }

          return [...newScales, ...calibratedScales];
        }
      )
    );

    this.selectedScale$ = combineLatest([
      this.selectedDrawing$,
      this.activeDrawingScale$,
      this.enableNewScales$
    ]).pipe(
      map(([selectedDrawing, activeDrawingScale, newScalesEnabled]) =>{
          if(newScalesEnabled && selectedDrawing?.scale) {
            return selectedDrawing.scale;
          }
          return activeDrawingScale;
        })
    );
  }
  public setScaleOnDrawing(scale, activeDrawing): void {
    if (scale && activeDrawing) {
      this.drawingsFacade.editDrawingScale(activeDrawing.id, scale, activeDrawing.scaleId);
    }
  }
}
