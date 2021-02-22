import { Injectable, OnDestroy } from '@angular/core';
import { Drawing, DrawingsFacade, Scale } from '@hcworkspace/hcui/drawings/data-access';
import { TakeoffFacade } from '@hcworkspace/hcui/takeoff/data-access';
import { Observable } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { StateService } from '@hcworkspace/hcui/graphical-takeoff/feature';
import {
  AuditTrailRecord, CanvasCommand, CanvasObject, ContentProvider,
  PhysicalDrawing, RunIncludes, TakeoffViewModel,
} from '@hcworkspace/data-models/estimate-models';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { DrawingsStateService } from './drawings-state.service';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { map, takeWhile } from 'rxjs/operators';
import { getCurrencySymbol } from '@angular/common';
import { ContentViewTypeService } from '../services/content-view-type.service';

@Injectable({ providedIn: 'root' })
export class GraphicalTakeoffStateService extends StateService implements OnDestroy {
  accessToken$: Observable<string>;
  activeDrawingScale$: Observable<Scale>;
  activeCommand$ = this.takeoffFacade.activeCommand$;
  alive = true;
  allDrawings$: Observable<Drawing[]>;
  allScales$: Observable<Scale[]>
  allTakeoff$: any;
  allTakeoffs$: Observable<TakeoffViewModel[]>;
  auditTrail$ : Observable<AuditTrailRecord[]>;
  canvasCommands$ = this.takeoffFacade.canvasCommands$;
  canvasMetrics$: any;
  contentProviders$: Observable<ContentProvider[]>;
  contentViewType$: Observable<ContentViewType>;
  convertingDrawings$: Observable<Drawing[]>;
  currentLineItemQuantity$ = this.annotationsFacade.currentLineItemQuantity$;
  currencySymbol$: Observable<string>;
  physicalDrawings$: Observable<PhysicalDrawing[]>;
  runActive$:  Observable<boolean>;
  runValid$ = this.takeoffFacade.runValid$;
  selectedDrawing$: any;
  selectedEstimateId$: Observable<string>;
  selectedPhysicalDrawingId$: Observable<string>;
  userId$: Observable<string>;

  addCanvasCommand = (command: CanvasCommand) => this.takeoffFacade.addCanvasCommand(command);
  cancelCurrentTakeoff = () => this.annotationsFacade.cancelTakeoff();
  canDeleteDrawing = (id: string) => this.drawingsStateService.canDeleteDrawing(id);
  clearCanvasCommand = (id: string) => this.takeoffFacade.clearCanvasCommand(id)
  clearSession = () => this.mepAuthenticationFacade.clearSession();
  convertDrawing = (convertId: string, filename: string, estimateId, userId: string) => this.drawingsFacade.convertDrawing(convertId, filename, estimateId, userId);
  createAnnotationGroup = (payload: any) => this.annotationsFacade.createAnnotationGroup(payload);
  deleteTakeoff = (drawingId: string, deleteId: any) => this.takeoffFacade.deleteTakeoff(drawingId, deleteId);
  editDrawingScale = (drawingId: string, newScale: Scale, oldScaleId: string) => this.drawingsFacade.editDrawingScale(drawingId, newScale, oldScaleId);
  endNewRun = (autoRun: boolean, includes?: RunIncludes) => this.takeoffFacade.endNewRun(autoRun, includes);
  loadAll = (drawingId: string) => this.takeoffFacade.loadAll(drawingId);
  loadAllScales = () => this.drawingsFacade.loadAllScales();
  resetCurrentTakeoff = () => this.annotationsFacade.resetCurrentTakeoff();
  saveCalibratedDrawingScale = (calibratedScale: Scale) => this.drawingsFacade.saveCalibratedDrawingScale(calibratedScale);
  saveTakeoff = (takeoffModel: TakeoffViewModel, counts: any) => this.takeoffFacade.saveTakeoff(takeoffModel, counts);
  selectDrawing = (drawingId: any) => this.drawingsFacade.selectDrawing(drawingId);
  selectDrawingScale = (scaleId: string) => this.drawingsFacade.selectDrawingScale(scaleId);
  unloadTakeoff = () => this.takeoffFacade.unloadTakeoff();
  updateCurrentAnnotationGroup = (shapes: CanvasObject[]) => this.annotationsFacade.updateCurrentAnnotationGroup(shapes);
  updateRun = (options: AuditTrailRecord, canvasMetrics: CanvasObject[], isUkLicense: boolean) => this.takeoffFacade.updateRun(options, canvasMetrics, isUkLicense);
  updateNewRunQuantity = (quantity: number, isUkLicense: boolean) => this.takeoffFacade.updateNewRunQuantity(quantity, isUkLicense);

  constructor(
    private estimatesFacade: EstimatesFacade,
    private drawingsFacade: DrawingsFacade,
    private takeoffFacade: TakeoffFacade,
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private contentProviderFactory: ContentProviderFactory,
    private contentViewTypeService: ContentViewTypeService,
    private annotationsFacade: AnnotationsFacade,
    private drawingsStateService: DrawingsStateService
  ) {
    super();

    this.activeDrawingScale$ = this.drawingsFacade.activeDrawingScale$;
    this.allScales$ = this.drawingsFacade.allScales$
    this.selectedDrawing$ =this.drawingsFacade.selectedDrawing$
    this.allDrawings$ = this.drawingsFacade.allDrawings$;
    this.convertingDrawings$ = this.drawingsFacade.convertingDrawings$;

    this.auditTrail$ = this.takeoffFacade.auditTrail$;
    this.allTakeoffs$ = this.takeoffFacade.allTakeoff$;
    this.runActive$ = this.takeoffFacade.runActive$
    this.canvasMetrics$ = this.takeoffFacade.canvasMetrics$;
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.accessToken$ = this.mepAuthenticationFacade.token$;
    this.userId$ = this.mepAuthenticationFacade.userId$;

    this.contentProviders$ = this.contentProviderFactory.contentProviders$;

    this.currencySymbol$ = this.estimatesFacade.currency$.pipe(
      takeWhile(() => this.alive),
      map((data) => {
        return getCurrencySymbol(data.toString(), 'narrow');
      })
    );

    this.contentViewType$ = this.contentViewTypeService.viewType$;
  }

  public setScale(scale, activeDrawing): void {
    if (scale && activeDrawing) {
      this.drawingsFacade.editDrawingScale(activeDrawing?.id, scale, activeDrawing?.scaleId);
    }
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
