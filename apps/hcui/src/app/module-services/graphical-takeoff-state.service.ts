import { Injectable, OnDestroy } from '@angular/core';
import { Drawing, DrawingsDataAccessConfig, DrawingsFacade, Scale } from '@hcworkspace/shared/drawings/data-access';
import {
  EstimateLineItemService,
  EstimateTakeoffFacade,
  RequestOptions,
} from '@hcworkspace/hcui/estimate-takeoff/data-access';
import DataSource from 'devextreme/data/data_source';
import { filter } from 'node_modules/rxjs/operators';
import { Observable } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { StateService } from '@hcworkspace/hcui/graphical-takeoff/feature';
import {
  CanvasCommand,
  ContentProvider,
  EstimateLineItem,
  KEY_BINDING_ACTION,
  WbsNode,
  EstimateLineItemCreationConfig,
} from '@hcworkspace/data-models/estimate-models';
import { AnnotationGroup, AnnotationsFacade, Annotation } from '@hcworkspace/shared/annotations/data-access';
import { EstimateItemHelper } from '../services/estimate-item-helper.service';
import { DrawingsStateService } from './drawings-state.service';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { map, takeWhile } from 'rxjs/operators';
import { getCurrencySymbol } from '@angular/common';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';

@Injectable({ providedIn: 'root' })
export class GraphicalTakeoffStateService extends StateService implements OnDestroy {
  accessToken$: Observable<string>;
  activeDrawingScale$: Observable<Scale>;
  activeCommand$ = this.annotationsFacade.activeCanvasCommand$;
  alive = true;
  allDrawings$: Observable<Drawing[]>;
  allScales$: Observable<Scale[]>;
  contentProviders$: Observable<ContentProvider[]>;
  favoritesContentProviders$: Observable<ContentProvider[]>;
  contentViewType$: Observable<ContentViewType>;
  convertingDrawings$: Observable<Drawing[]>;
  currentAnnotation$ = this.annotationsFacade.currentAnnotation$;
  currentDrawingScale$ = this.drawingsFacade.activeDrawingScale$;
  currentLineItemQuantity$ = this.annotationsFacade.currentLineItemQuantity$;
  drawingAnnotations$ = this.annotationsFacade.flattenedAnnotations$;
  currencySymbol$: Observable<string>;
  drawingsConvertURI = this.config.drawingsConvertURI;
  featureFavoriteListMgmt$ = this.licenseFacade.featureFavoriteListMgmt$;
  featureNewApplicationNavigation$: Observable<boolean>;
  isAddTakeoffItemSliderOpened$ = this.estimateTakeoffFacade.isAddTakeoffItemSliderOpened$;
  isBusy$: Observable<boolean>;
  isCanvasRefreshEnabled$ = this.annotationsFacade.isCanvasRefreshEnabled$;
  selectedDrawing$: Observable<Drawing>;
  selectedEstimateId$: Observable<string>;
  selectedLineItem$ = this.estimateTakeoffFacade.selectedLineItem$;
  selectedPhysicalDrawingId$: Observable<string>;
  annotationGroups$ = this.annotationsFacade.annotationGroups$;
  userId$: Observable<string>;
  featureWBS$: Observable<boolean>;
  customerWbsNodes$: Observable<WbsNode[]>;
  isBaseManageWbsEnabled$: Observable<boolean>;
  lastUsedNode$: Observable<WbsNode>;
  isManageWbsSliderOpened$: Observable<boolean>;
  featureServerSideCalculations$: Observable<boolean>;
  lcFeatures$: Observable<boolean>;

  isCustomItemSpinnerVisible$: Observable<any> = this.estimateLineItemService.isCustomItemSpinnerVisible$;
  isCustomItemSubmitted$: Observable<any> = this.estimateLineItemService.isCustomItemSubmitted$;
  isLineItemCreated$: Observable<any> = this.estimateTakeoffFacade.isLineItemCreated$;
  isLineItemError$: Observable<any> = this.estimateTakeoffFacade.isLineItemError$;

  estimateIndustry$: Observable<any> = this.estimatesFacade.selectedEstimateIndustry$;
  isEUContent$: Observable<boolean> = this.licenseFacade.isEUContent$;
  isSwissRegion$: Observable<boolean> = this.licenseFacade.isCHLicenseFlag$;
  sizes$ = this.estimateTakeoffFacade.availableLineItemSizes$;

  addCanvasCommand = (command: CanvasCommand) => this.annotationsFacade.setActiveCanvasCommand(command);
  addEstimateItem = (estimateLineItem: EstimateLineItem, node: WbsNode) =>
    this.estimateItemHelper.addEstimateItem(estimateLineItem, node);
  cancelCurrentTakeoff = () => this.annotationsFacade.cancelTakeoff();
  canDeleteDrawing = (id: string) => this.drawingsStateService.canDeleteDrawing(id);
  clearCanvasCommand = () => this.annotationsFacade.clearActiveCanvasCommand();
  clearSession = () => this.mepAuthenticationFacade.clearSession();
  clearSelectedLineItem = () => this.estimateTakeoffFacade.clearSelectedLineItem();
  convertDrawing = (convertId: string, filename: string, estimateId, userId: string) =>
    this.drawingsFacade.convertDrawing(convertId, filename, estimateId, userId);
  deleteAnnotationGroupById = (id: string) => this.annotationsFacade.deleteAnnotationGroupById(id);
  createAnnotationGroup = (payload: any) => this.annotationsFacade.createAnnotationGroup(payload);
  createEstimateLineItem = (estimateLineItemCreationConfig: EstimateLineItemCreationConfig) =>
    this.estimateLineItemService.createEstimateLineItemFromCatalog(estimateLineItemCreationConfig);
  deleteDrawing = (drawingId: string) => this.drawingsFacade.deleteDrawing(drawingId);
  editDrawingScale = (drawingId: string, newScale: Scale, oldScaleId: string) =>
    this.drawingsFacade.editDrawingScale(drawingId, newScale, oldScaleId);
  toggleCanvasRefresh = (isCanvasRefreshEnabled: boolean) =>
    this.annotationsFacade.toggleCanvasRefresh(isCanvasRefreshEnabled);
  estimateItemServiceLoadItems = (datasource: DataSource, accessToken: string, requestOptions: RequestOptions) =>
    this.estimateLineItemService.loadItems(datasource, accessToken, requestOptions);
  loadAllScales = () => this.drawingsFacade.loadAllScales();
  loadAnnotationsForDrawing = (drawingId: string) => this.annotationsFacade.loadAnnotationsForDrawing(drawingId);
  resetCurrentTakeoff = () => this.annotationsFacade.resetCurrentTakeoff();
  saveCalibratedDrawingScale = (calibratedScale: Scale) =>
    this.drawingsFacade.saveCalibratedDrawingScale(calibratedScale);
  saveNonTakeoffAnnotations = (annotationGroup: AnnotationGroup) =>
    this.annotationsFacade.saveNonTakeoffAnnotations(annotationGroup);
  selectDrawing = (drawingId: any) => this.drawingsFacade.selectDrawing(drawingId);
  selectDrawingScale = (scaleId: string) => this.drawingsFacade.selectDrawingScale(scaleId);
  setSelectedLineItem = (lineItem: EstimateLineItem) => this.estimateTakeoffFacade.setSelectedLineItem(lineItem);
  updateSelectedLineItemQuantity = (quantity: number) =>
    this.estimateTakeoffFacade.updateSelectedLineItemQuantity(quantity);
  toggleAddTakeoffItemSlider = (value: boolean) => this.estimateTakeoffFacade.toggleAddTakeoffItemSlider(value);
  updateCustomItemSubmittedSource = (shouldClearForm: boolean) =>
    this.estimateLineItemService.updateCustomItemSubmittedSource(shouldClearForm);
  updateCustomItemSpinnerSource = (showSpinner: boolean) =>
    this.estimateLineItemService.updateCustomItemSpinnerSource(showSpinner);
  updateCurrentAnnotationGroup = (shapes: Annotation[]) => this.annotationsFacade.updateCurrentAnnotationGroup(shapes);
  updateSelectedLineItemMeasureType = (measureType: string) =>
    this.estimateTakeoffFacade.setSelectedLineItemMeasureType(measureType);
  setSelectedLineItemSize = (size: string) => this.estimateTakeoffFacade.setSelectedLineItemSize(size);

  constructor(
    private annotationsFacade: AnnotationsFacade,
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
    private licenseFacade: LicenseFacade,
    private wbsFacade: WbsFacade
  ) {
    super();

    this.activeDrawingScale$ = this.drawingsFacade.activeDrawingScale$;
    this.allScales$ = this.drawingsFacade.allScales$;
    this.selectedDrawing$ = this.drawingsFacade.selectedDrawing$;
    this.allDrawings$ = this.drawingsFacade.allDrawings$;
    this.convertingDrawings$ = this.drawingsFacade.convertingDrawings$;
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.accessToken$ = this.mepAuthenticationFacade.token$;
    this.userId$ = this.mepAuthenticationFacade.userId$;
    this.lastUsedNode$ = this.wbsFacade.lastUsedNode$;

    this.contentProviders$ = this.contentProviderFactory.contentProviders$;
    this.favoritesContentProviders$ = this.contentProviderFactory.favoritesContentProviders$;

    this.currencySymbol$ = this.estimatesFacade.currency$.pipe(
      takeWhile(() => this.alive),
      filter((data) => !!data),
      map((data) => {
        return getCurrencySymbol(data.toString(), 'narrow');
      })
    );

    this.contentViewType$ = this.contentViewTypeService.viewType$;
    this.featureWBS$ = this.licenseFacade.featureWBS$;
    this.customerWbsNodes$ = this.wbsFacade.customerWbsNodes$;
    this.isBaseManageWbsEnabled$ = this.licenseFacade.featureBaseManageWBS$;
    this.isManageWbsSliderOpened$ = this.wbsFacade.isManageWbsSliderOpened$;
    this.featureServerSideCalculations$ = this.licenseFacade.featureServerSideCalculations$;
    this.lcFeatures$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_Features));
    this.featureNewApplicationNavigation$ = this.licenseFacade.featureNewApplicationNavigation$;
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
      snapAngles: this.getSnapAngles(45),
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

  toggleManageWbsSlider(isOpened: boolean) {
    this.wbsFacade.toggleManageWbsSlider(isOpened);
  }
}
