import { Injectable, OnDestroy } from '@angular/core';
import { Drawing, DrawingsFacade, Scale } from '@hcworkspace/hcui/drawings/data-access';
import { TakeoffFacade } from '@hcworkspace/hcui/takeoff/data-access';
import { Observable } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { StateService } from '@hcworkspace/hcui/graphical-takeoff/feature';
import {
  AuditTrailRecord, CanvasCommand, CanvasObject,
  PhysicalDrawing, RunIncludes, TakeoffViewModel,
} from '@hcworkspace/data-models/estimate-models';
import { AnnotationsFacade } from '../../../../../libs/shared/annotations/data-access/src/lib/+state/annotations.facade';
import { DrawingsStateService } from './drawings-state.service';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { ContentProvider } from '@hcworkspace/hcui/content-providers/feature';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { map, takeWhile } from 'rxjs/operators';
import { getCurrencySymbol } from '@angular/common';
import { ContentViewTypeService } from '../services/content-view-type.service';

@Injectable({ providedIn: 'root' })
export class GraphicalTakeoffStateService extends StateService implements OnDestroy {
  alive = true;

  physicalDrawings$: Observable<PhysicalDrawing[]>;
  selectedPhysicalDrawingId$: Observable<string>;
  activeDrawingScale$: Observable<Scale>;
  auditTrail$ : Observable<AuditTrailRecord[]>;
  allTakeoffs$: Observable<TakeoffViewModel[]>;
  runActive$:  Observable<boolean>;
  allScales$: Observable<Scale[]>
  allTakeoff$: any;
  selectedDrawing$: any;
  allDrawings$: Observable<Drawing[]>;
  canvasMetrics$: any;
  selectedEstimateId$: Observable<string>;
  accessToken$: Observable<string>;
  userId$: Observable<string>;
  contentProviders$: Observable<ContentProvider[]>;
  convertingDrawings$: Observable<Drawing[]>;
  contentViewType$: Observable<ContentViewType>;
  currencySymbol$: Observable<string>;

  saveCalibratedDrawingScale = (calibratedScale: Scale) => this.drawingsFacade.saveCalibratedDrawingScale(calibratedScale);
  editDrawingScale = (drawingId: string, newScale: Scale, oldScaleId: string) => this.drawingsFacade.editDrawingScale(drawingId, newScale, oldScaleId);
  selectDrawingScale = (scaleId: string) => this.drawingsFacade.selectDrawingScale(scaleId);
  addCanvasCommand = (command: CanvasCommand) => this.takeoffFacade.addCanvasCommand(command);
  selectDrawing = (drawingId: any) => this.drawingsFacade.selectDrawing(drawingId);
  loadAll = (drawingId: string) => this.takeoffFacade.loadAll(drawingId);
  unloadTakeoff = () => this.takeoffFacade.unloadTakeoff();
  canDeleteDrawing = (id: string) => this.drawingsStateService.canDeleteDrawing(id);
  convertDrawing = (convertId: string, filename: string, estimateId, userId: string) => this.drawingsFacade.convertDrawing(convertId, filename, estimateId, userId);
  clearSession = () => this.mepAuthenticationFacade.clearSession();

  createAnnotationGroup = (payload: any) => this.annotationsFacade.createAnnotationGroup(payload);
  updateCurrentAnnotationGroup = (shapes: CanvasObject[]) => this.annotationsFacade.updateCurrentAnnotationGroup(shapes);

  //********************************************************************
  saveTakeoff = (takeoffModel: TakeoffViewModel, counts: any) => this.takeoffFacade.saveTakeoff(takeoffModel, counts);
  clearCanvasCommand = (id: string) => this.takeoffFacade.clearCanvasCommand(id)
  updateRun = (options: AuditTrailRecord, canvasMetrics: CanvasObject[], isUkLicense: boolean) => this.takeoffFacade.updateRun(options, canvasMetrics, isUkLicense);
  updateNewRunQuantity = (quantity: number, isUkLicense: boolean) => this.takeoffFacade.updateNewRunQuantity(quantity, isUkLicense);
  endNewRun = (autoRun: boolean, includes?: RunIncludes) => this.takeoffFacade.endNewRun(autoRun, includes);
  runCancelled = () => {
    this.takeoffFacade.runCancelled();
    this.annotationsFacade.cancelTakeoff();
  }
  deleteTakeoff = (drawingId: string, deleteId: any) => this.takeoffFacade.deleteTakeoff(drawingId, deleteId);
  runValid$ = this.takeoffFacade.runValid$;
  canvasCommands$ = this.takeoffFacade.canvasCommands$;
  activeCommand$ = this.takeoffFacade.activeCommand$;
  currentLineItemQuantity$ = this.annotationsFacade.currentLineItemQuantity$;
  //*********************************************************************

  constructor(
    private estimatesFacade: EstimatesFacade,
    private drawingsFacade: DrawingsFacade,
    private drawingsStateService: DrawingsStateService,
    private takeoffFacade: TakeoffFacade,
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private contentProviderFactory: ContentProviderFactory,
    private contentViewTypeService: ContentViewTypeService,
    private annotationsFacade: AnnotationsFacade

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
