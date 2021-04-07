import { Injectable, OnDestroy } from '@angular/core';
import { Drawing, DrawingsDataAccessConfig, DrawingsFacade, Scale } from '@hcworkspace/hcui/drawings/data-access';
import {
  EstimateLineItemService,
  EstimateTakeoffFacade,
  RequestOptions
} from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { TakeoffFacade } from '@hcworkspace/hcui/takeoff/data-access';
import DataSource from 'devextreme/data/data_source';
import { catchError, delay, filter, tap } from 'node_modules/rxjs/operators';
import { combineLatest, concat, EMPTY, forkJoin, merge, Observable, race, throwError } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { StateService } from '@hcworkspace/hcui/graphical-takeoff/feature';
import {
  CanvasCommand, ContentProvider, EstimateLineItem, KEY_BINDING_ACTION, WbsNode, EstimateLineItemCreationConfig
} from '@hcworkspace/data-models/estimate-models';
import { AnnotationGroup, AnnotationsFacade, AnnotationsService, Annotation } from '@hcworkspace/shared/annotations/data-access';
import { of } from 'rxjs';
import { EstimateItemHelper} from '../services/estimate-item-helper.service';
import { DrawingsStateService } from './drawings-state.service';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import {
  map,
  mapTo,
  retry,
  switchMap,
  take,
  takeWhile,
} from 'rxjs/operators';
import { getCurrencySymbol } from '@angular/common';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { LicenseFacade } from '@hcworkspace/hcui/mep-license/data-access';

@Injectable({ providedIn: 'root' })
export class GraphicalTakeoffStateService extends StateService implements OnDestroy {
  accessToken$: Observable<string>;
  activeDrawingScale$: Observable<Scale>;
  activeCommand$ = this.takeoffFacade.activeCommandNewGraphical$;
  alive = true;
  allDrawings$: Observable<Drawing[]>;
  allScales$: Observable<Scale[]>
  contentProviders$: Observable<ContentProvider[]>;
  contentViewType$: Observable<ContentViewType>;
  convertingDrawings$: Observable<Drawing[]>;
  currentAnnotation$ = this.annotationsFacade.currentAnnotation$;
  currentDrawingScale$ = this.drawingsFacade.activeDrawingScale$;
  currentLineItemQuantity$ = this.annotationsFacade.currentLineItemQuantity$;
  drawingAnnotations$ = this.annotationsFacade.flattenedAnnotations$;
  currencySymbol$: Observable<string>;
  drawingsConvertURI = this.config.drawingsConvertURI;
  isAddTakeoffItemSliderOpened$ = this.estimateTakeoffFacade.isAddTakeoffItemSliderOpened$;
  isBusy$: Observable<boolean>;
  isCanvasRefreshEnabled$ = this.annotationsFacade.isCanvasRefreshEnabled$;
  selectedDrawing$: Observable<Drawing>;
  selectedEstimateId$: Observable<string>;
  selectedEstimateLineItem$ = this.estimateTakeoffFacade.selectedEstimateLineItem$;
  selectedPhysicalDrawingId$: Observable<string>;
  annotationGroups$ = this.annotationsFacade.annotationGroups$;
  userId$: Observable<string>;
  featureWBS$: Observable<boolean>;
  customerWbsNodes$: Observable<WbsNode[]>;
  isFeatureBaseManageWBS$: Observable<boolean>;

  isCustomItemSpinnerVisible$: Observable<any> = this.estimateLineItemService.isCustomItemSpinnerVisible$;
  isCustomItemSubmitted$: Observable<any> = this.estimateLineItemService.isCustomItemSubmitted$;
  isEstimateItemCreated$: Observable<any> = this.estimateTakeoffFacade.isEstimateItemCreated$;
  isEstimateItemError$: Observable<any> = this.estimateTakeoffFacade.isEstimateItemError$;

  estimateIndustry$: Observable<any> = this.estimatesFacade.selectedEstimateIndustry$;
  isEUContent$: Observable<boolean> = this.licenseFacade.isEUContent$;
  isSwissRegion$: Observable<boolean> = this.licenseFacade.isCHLicenseFlag$;


  addCanvasCommand = (command: CanvasCommand) => this.takeoffFacade.addCanvasCommand(command);
  addEstimateItem = (estimateLineItem: EstimateLineItem, node: WbsNode) => this.estimateItemHelper.addEstimateItem(estimateLineItem, node);
  cancelCurrentTakeoff = () => this.annotationsFacade.cancelTakeoff();
  canDeleteDrawing = (id: string) => this.drawingsStateService.canDeleteDrawing(id);
  clearCanvasCommand = (id: string) => this.takeoffFacade.clearCanvasCommand(id)
  clearSession = () => this.mepAuthenticationFacade.clearSession();
  clearSelectedEstimateLineItem = () => this.estimateTakeoffFacade.clearSelectedEstimateLineItem();
  convertDrawing = (convertId: string, filename: string, estimateId, userId: string) => this.drawingsFacade.convertDrawing(convertId, filename, estimateId, userId);

  commitTakeoff(): Observable<any> {
    const { selectedEstimateLineItem$, isEstimateItemCreated$, isEstimateItemError$ } = this.estimateTakeoffFacade;

    let itemDescription = '';

    selectedEstimateLineItem$.pipe(take(1)).subscribe(item => {
      itemDescription = item.itemDescription;
      this.estimateTakeoffFacade.createEstimateLineItem(item)
    });

    const errorOrSuccess$ = combineLatest([isEstimateItemError$, isEstimateItemCreated$]).pipe(
      filter(([error, success]) => error || success),
      take(1),
      tap(([error, success])=> {
        if (error) {
          this.toastService.error(this.translocoService.translate('estimateTakeoff.insertItem.failedInsert'))
          throwError('');
        }
        if (success) {
          this.toastService.success(
            this.translocoService.translate('estimateTakeoff.insertItem.successInsert', { itemDescription })
          );
        }
      })
    );

    const saveAnnotation$ = this.annotationsFacade.currentAnnotation$.pipe(
      take(1),
      filter(currentAnnotation => currentAnnotation.annotations.length > 0),
      switchMap( item => this.annotationsService.saveAnnotationGroup(item).pipe(
        tap(x => this.annotationsFacade.persistAnnotation(item)),
        mapTo(true),
      )),
      catchError((error) => {
        this.toastService.error(this.translocoService.translate('graphicalTakeoff.takeoff.saveAnnotationsFailed'));
        return throwError(error);
      }),
    );

    //wait for isItemCreated to complete, then saveAnnotations to complete and then emit the final value from the last observable i.e 'true'.
    return forkJoin([concat(errorOrSuccess$, saveAnnotation$)]).pipe(
      catchError(_ => {
        this.toastService.error(this.translocoService.translate('graphicalTakeoff.takeoff.failedTakeoff'));
        return throwError('');
      })
    );
  };

  deleteAnnotationGroupById = (id: string) => this.annotationsFacade.deleteAnnotationGroupById(id);
  createAnnotationGroup = (payload: any) => this.annotationsFacade.createAnnotationGroup(payload);
  createEstimateLineItem = (estimateLineItemCreationConfig: EstimateLineItemCreationConfig) => this.estimateLineItemService.createEstimateLineItemFromCatalog(
    estimateLineItemCreationConfig
  );
  deleteDrawing = (drawingId: string) => this.drawingsFacade.deleteDrawing(drawingId);
  editDrawingScale = (drawingId: string, newScale: Scale, oldScaleId: string) => this.drawingsFacade.editDrawingScale(drawingId, newScale, oldScaleId);
  toggleCanvasRefresh = (isCanvasRefreshEnabled: boolean) => this.annotationsFacade.toggleCanvasRefresh(isCanvasRefreshEnabled);
  estimateItemServiceLoadItems = (datasource: DataSource, accessToken: string, requestOptions: RequestOptions) => this.estimateLineItemService.loadItems(datasource, accessToken, requestOptions)
  loadAllScales = () => this.drawingsFacade.loadAllScales();
  loadAnnotationsForDrawing = (drawingId: string) => this.annotationsFacade.loadAnnotationsForDrawing(drawingId);
  resetCurrentTakeoff = () => this.annotationsFacade.resetCurrentTakeoff();
  saveCalibratedDrawingScale = (calibratedScale: Scale) => this.drawingsFacade.saveCalibratedDrawingScale(calibratedScale);
  saveNonTakeoffAnnotations = (annotationGroup: AnnotationGroup) => this.annotationsFacade.saveNonTakeoffAnnotations(annotationGroup);
  selectDrawing = (drawingId: any) => this.drawingsFacade.selectDrawing(drawingId);
  selectDrawingScale = (scaleId: string) => this.drawingsFacade.selectDrawingScale(scaleId);
  setSelectedEstimateLineItem = (lineItem: EstimateLineItem) => this.estimateTakeoffFacade.setSelectedEstimateLineItem(lineItem);
  takeoffQuantityChanged = (quantity: number) => this.estimateTakeoffFacade.takeoffQuantityChanged(quantity);
  toggleAddTakeoffItemSlider = (value: boolean) => this.estimateTakeoffFacade.toggleAddTakeoffItemSlider(value);
  updateAnnotationsAndEstimateItemsForScaleChange = (drawingId: string, scaleMultiplierRatio: number): Observable<any> => {
    const inputs$ = of({ drawingId, scaleMultiplierRatio });
    const updateAnnotation$ = inputs$.pipe(
      take(1),
      switchMap(({ drawingId, scaleMultiplierRatio }) => this.annotationsService.updateAnnotationsOnScaleChange(drawingId, scaleMultiplierRatio).pipe(
        catchError(error => {
          this.toastService.error(this.translocoService.translate('graphicalTakeoff.takeoff.failedScaleChangeLengthUpdateOnAnnotations'));
          return throwError(error)
        }))),
      retry(3)
    );

    const updateEstimateLineItem$ = inputs$.pipe(
      take(1),
      switchMap(({ drawingId, scaleMultiplierRatio }) => this.estimateLineItemService.updateEstimateItemsOnScaleChange(drawingId, scaleMultiplierRatio).pipe(
        catchError(error => {
          this.toastService.error(this.translocoService.translate('graphicalTakeoff.takeoff.failedScaleChangeQuantityUpdateOnEstimateItems'));
          return throwError(error)
        }))),
      retry(3),
    );

    return forkJoin([concat(updateAnnotation$, updateEstimateLineItem$)]).pipe(
      catchError(x => {
        this.toastService.error(this.translocoService.translate('graphicalTakeoff.takeoff.failedTakeoff'));
        return EMPTY;
      }));
  }

  deleteTakeoff(estimateLineItemId: string, itemDescription: string): Observable<any> {
    const { isEstimateItemDeleted$, isEstimateItemError$ } = this.estimateTakeoffFacade;
    const { isAnnotationGroupDeleted$, isAnnotationGroupError$ } = this.annotationsFacade;
    console.log("here");
    this.estimateTakeoffFacade.deleteEstimateLineItem(estimateLineItemId);

    const estimateLineItemErrorOrSuccess$ = combineLatest([isEstimateItemError$, isEstimateItemDeleted$]).pipe(
      filter(([error, success]) => error || success),
      take(1),
      map(([error, success])=> {
        if (error) {
          this.toastService.error(this.translocoService.translate('estimateTakeoff.deleteItem.failureDelete'))
          throw new Error('Estimate line item deletion failed');
        }
        if (success) {
          this.annotationsFacade.deleteAnnotationGroupByEstimateLineItemId(estimateLineItemId);
          return true;
        }
      })
    );

    const annotationGroupErrorOrSuccess$ = combineLatest([isAnnotationGroupError$, isAnnotationGroupDeleted$]).pipe(
      filter(([error, success]) => error || success),
      take(1),
      tap(([error, success])=> {
        if (error) {
          this.toastService.error(this.translocoService.translate('estimateTakeoff.deleteItem.failureDelete'))
          throw new Error('Annotation deletion failed');
        }
        if (success) {
          return true;
        }
      })
    );

    //wait for isEstimateItemQuantityDeleted to complete, then isAnnotationGroupDeleted to complete and then emit the final value from the last observable i.e 'true'.
    return forkJoin([concat(estimateLineItemErrorOrSuccess$, annotationGroupErrorOrSuccess$)]).pipe(
      tap((success) => {
        if(success) {
          console.log("success", success);
          if (itemDescription) {
            this.toastService.success(this.translocoService.translate('estimateTakeoff.deleteItem.successDelete', { itemDescription }), 'success');
          }
          else {
            this.toastService.success(this.translocoService.translate('estimateTakeoff.deleteItem.successDeleteGeneric'), 'success');
          }
          this.estimateLineItemService.reloadItems();
        }
      }),
      catchError(error => {
        return throwError(error);
      })
    );
  };

  updateAnnotationGroup(annotationGroup: AnnotationGroup, quantity: number) {
    const { isEstimateItemQuantityUpdated$, isEstimateItemError$ } = this.estimateTakeoffFacade;
    const { isAnnotationGroupUpdated$, isAnnotationGroupError$ } = this.annotationsFacade;

    this.estimateTakeoffFacade.updateEstimateLineItemQuantity(annotationGroup.estimateLineItemId, quantity);

    const estimateLineItemErrorOrSuccess$ = combineLatest([isEstimateItemError$, isEstimateItemQuantityUpdated$]).pipe(
      filter(([error, success]) => error || success),
      take(1),
      map(([error, success])=> {
        if (error) {
          throw new Error('Estimate line item update failed');
        }
        if (success) {
          this.annotationsFacade.updateAnnotationGroup(annotationGroup);
          return true;
        }
      })
    );

    const annotationGroupErrorOrSuccess$ = combineLatest([isAnnotationGroupError$, isAnnotationGroupUpdated$]).pipe(
      filter(([error, success]) => error || success),
      take(1),
      tap(([error, success])=> {
        if (error) {
          throw new Error('Annotation update failed');
        }
        if (success) {
          return true;
        }
      })
    );

    //wait for isEstimateItemQuantityUpdated to complete, then isAnnotationGroupUpdated to complete and then emit the final value from the last observable i.e 'true'.
   forkJoin([concat(estimateLineItemErrorOrSuccess$, annotationGroupErrorOrSuccess$)]).pipe(
    take(1))
    .subscribe(
      x => {
        this.toastService.success(this.translocoService.translate('graphicalTakeoff.takeoff.updateTakeoffSuccess'));
        this.estimateLineItemService.reloadItems();
      },
      err => this.toastService.error(this.translocoService.translate('graphicalTakeoff.takeoff.failedTakeoff'))
    );
  };

  updateCustomItemSubmittedSource = (shouldClearForm: boolean) => this.estimateLineItemService.updateCustomItemSubmittedSource(shouldClearForm);
  updateCustomItemSpinnerSource = (showSpinner: boolean) => this.estimateLineItemService.updateCustomItemSpinnerSource(showSpinner);
  updateCurrentAnnotationGroup = (shapes: Annotation[]) => this.annotationsFacade.updateCurrentAnnotationGroup(shapes);
  updateSelectedEstimateLineItemMeasureType = (measureType: string) => this.estimateTakeoffFacade.setSelectedEstimateLineItemMeasureType(measureType);

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private annotationsService: AnnotationsService,
    private config: DrawingsDataAccessConfig,
    private contentProviderFactory: ContentProviderFactory,
    private contentViewTypeService: ContentViewTypeService,
    private drawingsFacade: DrawingsFacade,
    private drawingsStateService: DrawingsStateService,
    private estimatesFacade: EstimatesFacade,
    private estimateItemHelper: EstimateItemHelper,
    private estimateLineItemService: EstimateLineItemService,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private takeoffFacade: TakeoffFacade,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private licenseFacade: LicenseFacade,
    private wbsFacade: WbsFacade
  ) {
    super();

    this.activeDrawingScale$ = this.drawingsFacade.activeDrawingScale$;
    this.allScales$ = this.drawingsFacade.allScales$
    this.selectedDrawing$ = this.drawingsFacade.selectedDrawing$
    this.allDrawings$ = this.drawingsFacade.allDrawings$;
    this.convertingDrawings$ = this.drawingsFacade.convertingDrawings$;
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.accessToken$ = this.mepAuthenticationFacade.token$;
    this.userId$ = this.mepAuthenticationFacade.userId$;

    this.contentProviders$ = this.contentProviderFactory.contentProviders$;

    this.currencySymbol$ = this.estimatesFacade.currency$.pipe(
      takeWhile(() => this.alive),
      filter(data => !!data),
      map((data) => {
        return getCurrencySymbol(data.toString(), 'narrow');
      })
    );

    this.contentViewType$ = this.contentViewTypeService.viewType$;
    this.featureWBS$ = this.licenseFacade.featureWBS$;
    this.customerWbsNodes$ = this.wbsFacade.customerWbsNodes$;
    this.isFeatureBaseManageWBS$ = this.licenseFacade.featureBaseManageWBS$;
  }

  public setScale(scale, activeDrawing): void {
    if (scale && activeDrawing) {
      this.drawingsFacade.editDrawingScale(activeDrawing.id, scale, activeDrawing.scaleId);
    }
  }

  ngOnDestroy() {
    this.alive = false;
  }

  getDefaultKeybindings() {
    const bindings = {};
    bindings[KEY_BINDING_ACTION.pan] = 'p';
    bindings[KEY_BINDING_ACTION.select] = 's';
    bindings[KEY_BINDING_ACTION.count] = 'c';
    bindings[KEY_BINDING_ACTION.length] = 'l';
    bindings[KEY_BINDING_ACTION.polygon] = 'a';
    bindings[KEY_BINDING_ACTION.search] = 'f';
    bindings[KEY_BINDING_ACTION.disconnect] = 'g';
    bindings[KEY_BINDING_ACTION.uncount] = 'Shift';
    bindings[KEY_BINDING_ACTION.adder] = 'Space';
    bindings[KEY_BINDING_ACTION.polar] = 'Control';
    return bindings;
  }

  getDefaultUserSettings(userId) {
    const userSettings = {
      userId: userId,
      activeIndustry: 0,
      activeJobid: '',
      activeDrawingid: '',
      activeLayerId: '',
      activeStyleId: '',
      drawingPosition: '',
      shadowsEnabled: false,
      adderValue: 0,
      showOnDrawing: true,
      keybindings: this.getDefaultKeybindings(),
      snapAngles: this.getSnapAngles(45)
    };

    return userSettings;
  }

  getSnapAngles(interval) {
    const snapAngles = [];
    for (let i = 0; i <= 360; i += interval) {
      snapAngles.push(i);
    }

    return snapAngles;
  }

  reloadAuditTrail() {
    this.estimateLineItemService.reloadItems();
  }
}
