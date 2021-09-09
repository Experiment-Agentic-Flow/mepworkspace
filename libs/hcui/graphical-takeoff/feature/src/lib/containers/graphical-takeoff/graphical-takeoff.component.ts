import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {
  EstimateLineItem,
  EstimateLineItemCreationConfig,
  WbsNode,
  TakeoffMode,
  ContentProvider,
  Catalog,
  CANVAS_CALLBACK,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import { TakeoffToolbarComponent } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { DxPopupComponent } from 'devextreme-angular';
import DataSource from 'devextreme/data/data_source';
import { Guid } from 'guid-typescript';
import { BehaviorSubject, EMPTY, Observable } from 'rxjs';
import { distinctUntilChanged, filter, take, takeWhile, pairwise, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { CalibrateDrawingPaneComponent, CanvasToolbarComponent } from '@hcworkspace/shared/annotations/feature';
import { TakeoffBottomPanelComponent } from '../../components/takeoff-bottom-panel/takeoff-bottom-panel.component';
import { TakeoffAddItemComponent } from '@hcworkspace/hcui/takeoff/ui';
import { GraphicalTakeoffFacade } from '@hcworkspace/hcui/graphical-takeoff/data-access';
import { ToolbarOptions } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';

//New takeoff feature component
import {
  TakeoffAddItemComponentReadyEventArgs,
  TakeoffAddItemMeasureTypeEventArgs,
  TakeoffAddItemQuantityClearedEventArgs,
  TakeoffContentService,
} from '@hcworkspace/hcui/estimate-takeoff/feature';

@Component({
  selector: 'mep-graphical-takeoff',
  templateUrl: './graphical-takeoff.component.html',
  styleUrls: ['./graphical-takeoff.component.scss'],
})
export class GraphicalTakeoffComponent implements OnInit, OnDestroy {
  @ViewChild('calibratePane') calibratePane: CalibrateDrawingPaneComponent;
  @ViewChild('canvasToolbar') canvasToolbar: CanvasToolbarComponent;
  @ViewChild('deleteDialog') dxPopup: DxPopupComponent;
  @ViewChild('takeofftoolbar') toolbar: TakeoffToolbarComponent;
  @ViewChild('deleteTakeoffDialog') deleteTakeoffPopup: DxPopupComponent;
  @ViewChild(TakeoffBottomPanelComponent) takeoffBottomPanel: TakeoffBottomPanelComponent;
  @ViewChild(TakeoffAddItemComponent) takeoffAddItemComponent: TakeoffAddItemComponent;

  currentAnnotation: AnnotationGroup;
  isCustomItemSubmitted: boolean;
  isCustomItemSpinnerVisible: boolean;
  isSwissRegion$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  estimateIndustry$;
  wbsNodes$;
  featureWbs;
  customItemsDataSource: DataSource;
  activeBottomPanel: string;
  activeDrawing: any = {}; //Needed here
  alive = true;
  calculatedScale = null;
  customItemQuantity = 0;
  activeToolbarItem = undefined;
  displaySelectedObjectBar = false;
  takeoffIdToDelete = null;
  estimateLineItem: EstimateLineItem = <any>{};
  formCancelled = false;
  formSubmitted = false;
  isBottomPanelOpen = false;
  isActiveTakeoff: boolean;
  isDeleteDialogVisible = false;
  isDeleteTakeoffDialogVisible;
  isEUContent: boolean;
  isMetric = false;
  isNewApplicationNavigationEnabled$: Observable<boolean>;
  isRemoveDialogVisible = false;
  isScaleSet = false;
  isAddTakeoffBusy = false;
  isServerSideCalculationsFeatureFlagEnabled$: Observable<boolean>;
  measureType = 'count';
  loading = false;
  notificationMessage = null;
  pendingCommands;
  selectedEstimateId = null;
  selectedObject = null;
  shouldDeselectCustomItemRow = new BehaviorSubject(false);
  showFavoritesTakeoff$ = this.stateService.featureFavoriteListMgmt$;
  styles = null;
  summaryRouterLink = '/summary';
  systems;
  takeoffItems;
  userId = null;
  newCustomItem: { id: string; itemDescription: string; measureType: string; quantity: number };
  takeoffMode = TakeoffMode.ContentSearch;
  viewType$ = this.stateService.contentViewType$;
  currencySymbol$ = this.stateService.currencySymbol$;
  isSliderOpened$ = this.stateService.isAddTakeoffItemSliderOpened$;
  currentLineItemQuantity$ = this.stateService.currentLineItemQuantity$;
  TRIMBLE_BLUE_COLOR = '#084A91'; // HON-8391 hard-coding this until we setup color picker
  isManageWbsSliderOpened$: Observable<boolean>;
  isCanvasRefreshEnabled$ = this.stateService.isCanvasRefreshEnabled$;
  selectedWbsNode$: Observable<WbsNode>;
  sizes$ = this.stateService.sizes$;
  FAVORITES_PROVIDER_KEY = 'favorites';
  contentSearchOptions = new ContentSearchOptions();
  isCustomizeAssemblyFeatureFlagEnabled$: Observable<boolean>;
  isAssemblyItemSearchActive = false;
  isAssemblyDescriptionUniqueError$ = this.stateService.isAssemblyDescriptionUniqueError$;
  isFeatureProWbsEnabled$: Observable<boolean>;

  //New takeoff feature component
  showAddTakeoffPanel$ = new BehaviorSubject(false);
  private takeoffAddItemComponentReadyEventArgs: TakeoffAddItemComponentReadyEventArgs;

  emptyNewCustomItemObject = () => ({
    id: Guid.create().toString(),
    measureType: null,
    itemDescription: null,
    quantity: null,
  });

  constructor(
    public stateService: StateService,
    private translocoService: TranslocoService,
    private graphicalTakeoffFacade: GraphicalTakeoffFacade,
    //New takeoff feature component
    private takeoffContentService: TakeoffContentService
  ) {
    this.isManageWbsSliderOpened$ = this.stateService.isManageWbsSliderOpened$;

    this.isServerSideCalculationsFeatureFlagEnabled$ = this.stateService.featureServerSideCalculations$;

    this.isNewApplicationNavigationEnabled$ = this.stateService.featureNewApplicationNavigation$;

    this.stateService.selectedDrawing$
      .pipe(
        takeWhile(() => this.alive),
        distinctUntilChanged()
      )
      .subscribe((selectedDrawing) => (this.activeDrawing = selectedDrawing));
  }

  ngOnInit() {
    this.stateService.currentAnnotation$
      .pipe(takeWhile(() => this.alive))
      .subscribe((currentAnnotation) => (this.currentAnnotation = currentAnnotation));

    this.stateService.selectedEstimateId$
      .pipe(takeWhile(() => this.alive))
      .subscribe((estimateId) => (this.selectedEstimateId = estimateId));
    this.stateService.userId$.pipe(takeWhile(() => this.alive)).subscribe((userId) => (this.userId = userId));

    this.stateService.selectedLineItem$
      .pipe(
        takeWhile(() => this.alive),
        filter((selectedItem) => !!selectedItem && this.takeoffMode !== TakeoffMode.ContentSearch)
      )
      .subscribe((selectedItem) => {
        // Data coming from state should be treated as an immutable object, meaning we will have a new reference when
        // any property on that object is changed.
        // Added check to verify if we are still dealing with the a new item.
        if (
          selectedItem &&
          (selectedItem.id !== this.estimateLineItem?.id ||
            selectedItem.measureType !== this.estimateLineItem?.measureType)
        ) {
          this.formCancelled = false;
          this.formSubmitted = false;
          this.isAddTakeoffBusy = false;

          // No point in creating the annotation group if you can't draw on it.
          if (this.activeDrawing.isDigitalDrawing) {
            this.stateService.createAnnotationGroup({
              drawingId: this.activeDrawing.id,
              estimateId: this.selectedEstimateId,
              measureType: selectedItem.measureType,
              estimateLineItemId: selectedItem.id,
              systemColor: this.TRIMBLE_BLUE_COLOR,
            });
          }
        }

        this.estimateLineItem = {
          ...selectedItem,
          drawingId: this.activeDrawing?.id,
          drawingName: this.activeDrawing?.name,
        };
      });

    this.currentLineItemQuantity$
      .pipe(
        takeWhile(() => this.alive),
        filter((quantity) => this.takeoffMode !== TakeoffMode.ContentSearch && Boolean(quantity || quantity === 0)),
        distinctUntilChanged()
      )
      .subscribe((quantity) => {
        this.stateService.updateSelectedLineItemQuantity(quantity);
        if (this.takeoffMode === TakeoffMode.NewCustomItem && this.newCustomItem) {
          this.newCustomItem.quantity = quantity;
        }
        this.customItemQuantity = quantity;
      });

    //New takeoff feature component
    this.currentLineItemQuantity$
      .pipe(
        takeWhile(() => this.alive),
        filter(
          (quantity) =>
            this.takeoffMode === TakeoffMode.ContentSearch &&
            //Only receive annotation changes stream when takeoff item ready
            !!this.takeoffAddItemComponentReadyEventArgs &&
            Boolean(quantity || quantity === 0)
        ),
        distinctUntilChanged()
      )
      .subscribe((quantity) => {
        this.stateService.updateSelectedLineItemQuantity(quantity);

        if (quantity === 0) {
          /* 
              -- When you takeoff assembly as default zero quantity shown in the qaantity input.
              -- This stream causing that returning 0 while switch between normal item and assembly item takeoff
              -- This also resolve when switch measure type stream reset quantity and return 0.
              -- On that time resetting quantity input also.
          */
          setTimeout(() => {
            this.takeoffAddItemComponentReadyEventArgs.resetItemQuantity();
          });
        }
      });

    this.stateService.featureWBS$.pipe(take(1)).subscribe((featureWBS) => {
      this.featureWbs = featureWBS;
      if (featureWBS) {
        this.wbsNodes$ = this.stateService.customerWbsNodes$;
        this.selectedWbsNode$ = this.stateService.lastUsedNode$;
      } else {
        this.wbsNodes$ = EMPTY;
        this.selectedWbsNode$ = EMPTY;
      }
    });
    this.isCustomizeAssemblyFeatureFlagEnabled$ = this.stateService.isCustomizeAssemblyEnabled$;
    this.setupSaveAnnotations();

    this.isSliderOpened$
      .pipe(
        takeWhile(() => this.alive),
        pairwise(),
        filter((wasOpen, isOpen) => wasOpen && !isOpen)
      )
      .subscribe(() => {
        this.contentSearchOptions.api?.clearSelectedResults();
      });

    this.isFeatureProWbsEnabled$ = this.stateService.isFeatureProWbsEnabled$;
  }

  onSearchReady(options) {
    if (this.takeoffMode === TakeoffMode.ContentSearch) {
      options.api.events.searchItemAdded$.subscribe((item) => {
        this.takeoffContentService.prepareContentForTakeoff(item.data.id, item.providerKey);
        this.showAddTakeoffPanel$.next(true);
        this.closeActiveBottomPanel();
      });
    } else {
      options.api.events.searchItemAdded$
        .pipe(withLatestFrom(this.stateService.selectedEstimateId$, this.stateService.contentProviders$))
        .subscribe(([addedItem, selectedEstimateId, contentProviders]) => {
          const addedItemCasted = addedItem as any;
          this.isAddTakeoffBusy = true;
          this.stateService.toggleAddTakeoffItemSlider(true);
          this.closeActiveBottomPanel();
          const creationConfig: EstimateLineItemCreationConfig = {
            itemId:
              addedItem.providerKey === this.FAVORITES_PROVIDER_KEY ? addedItemCasted.data.sourceId : addedItem.data.id,
            estimateId: selectedEstimateId,
            contentProvider: this.getContentProvider(addedItem, contentProviders),
            drawingId: this.activeDrawing?.id,
            drawingName: this.activeDrawing?.name,
          };
          this.stateService.createEstimateLineItem(creationConfig);
          // Once duplicate custom assembly/item description error occured in takeoff slider. dont close the slider
          // Navigate to estimates. Click another estimate and takeoff assembly
          // Duplicate description error show as default.
          // Need to reset description error on opening add takeoff slider.
          // Will create tech debt to remove this
          this.stateService.setIsAssemblyDescriptionUniqueError(false);
          this.stateService.setIsLineItemDescriptionUniqueError(false);
        });
    }
  }

  getContentProvider(addedItem: any, contentProviders: ContentProvider[]): ContentProvider {
    if (addedItem.providerKey === this.FAVORITES_PROVIDER_KEY) {
      switch (addedItem.data.source) {
        case Catalog.Assemblies:
          return contentProviders.find((provider) => provider.providerKey === 'assemblies');
        case Catalog.BuildingData:
          return contentProviders.find((provider) => provider.providerKey === 'building-data');
        case Catalog.ItemLibrary:
          return contentProviders.find((provider) => provider.providerKey === 'item-library');
        case Catalog.Luckins:
          return contentProviders.find((provider) => provider.providerKey === 'luckins-uk');
        case Catalog.LuckinsIGH:
          return contentProviders.find((provider) => provider.providerKey === 'luckins-igh');
        case Catalog.TopazNaElectrical:
          return contentProviders.find(
            (provider) =>
              provider.providerKey === 'topaz-electrical-us' || provider.providerKey === 'topaz-electrical-ca'
          );
      }
    } else {
      return contentProviders.find((provider) => provider.providerKey === addedItem.providerKey);
    }
  }

  updateAnnotationGroup({ annotationGroup, quantity }) {
    this.graphicalTakeoffFacade.updateAnnotationGroup(annotationGroup, quantity);
  }

  deleteTakeoff(estimateLineItemId, estimateLineItemDescription) {
    if (estimateLineItemId) {
      this.isDeleteTakeoffDialogVisible = false;
      this.takeoffIdToDelete = null;

      this.graphicalTakeoffFacade.deleteTakeoff(estimateLineItemId, estimateLineItemDescription);
    }
  }

  onRemoveRowFromAuditTrail(estimateLineItem) {
    this.deleteTakeoff(estimateLineItem.id, estimateLineItem.itemDescription);
  }

  onMeasureTypeChanged($event) {
    this.measureType = $event;
    this.stateService.updateSelectedLineItemMeasureType(this.measureType);
  }

  //Takeoff toolbar related
  onTakeOffToolbarSearch() {
    this.setActiveBottomPanel('search');
    this.toggleManageWbsSlider(false);
    this.takeoffMode = TakeoffMode.ContentSearch;
    this.contentSearchOptions.breadcrumbsEnabled = true;
    this.initializeContentSearch();
  }

  onTakeOffToolbarFavoritesTakeoff() {
    this.setActiveBottomPanel('favoritesTakeoff');
    this.toggleManageWbsSlider(false);
    this.takeoffMode = TakeoffMode.Favorites;
    this.contentSearchOptions.breadcrumbsEnabled = false;
    this.initializeContentSearch();
  }

  initializeContentSearch() {
    this.contentSearchOptions.actions.addSearchItem.text = this.translocoService.translateObject(
      'takeoff.addTakeoffButton'
    );

    if (this.takeoffMode === TakeoffMode.ContentSearch) {
      this.stateService.contentProviders$.pipe(take(1)).subscribe((providers) => {
        this.contentSearchOptions.providers = providers.map((p) => p.contentSearchConfig);
      });
    } else if (this.takeoffMode === TakeoffMode.Favorites) {
      this.stateService.favoritesContentProviders$.pipe(take(1)).subscribe((providers) => {
        this.contentSearchOptions.providers = providers.map((p) => p.contentSearchConfig);
      });
    }
  }

  //When you click the custom item button on the takeoff toolbar.
  onTakeOffToolbarAddCustomItem() {
    this.setActiveBottomPanel('addCustomItem');
    this.stateService.toggleAddTakeoffItemSlider(false);
    this.toggleManageWbsSlider(false);
    this.takeoffMode = TakeoffMode.NewCustomItem;
    this.newCustomItem = this.emptyNewCustomItemObject();
    this.customItemQuantity = 0;
    this.isActiveTakeoff = false;
  }

  onTakeOffToolbarAuditTrail() {
    this.setActiveBottomPanel('auditTrail');
    this.toggleManageWbsSlider(false);
  }

  setActiveBottomPanel(panel: string) {
    if (!this.isBottomPanelOpen) {
      this.isBottomPanelOpen = true;
      this.activeBottomPanel = panel;
      return;
    }

    if (this.activeBottomPanel === panel) {
      this.isBottomPanelOpen = false;
      this.activeBottomPanel = null;
      this.activeToolbarItem = undefined;
      return;
    }

    this.isBottomPanelOpen = true;
    this.activeBottomPanel = panel;
  }

  closeActiveBottomPanel() {
    this.isBottomPanelOpen = false;
    this.activeToolbarItem = undefined;
    this.toggleManageWbsSlider(false);
  }

  //It's the replacement of handleNoToolbarButtonsActive.
  //If i didn't put setTimeout when i move to custom item we can draw line/dot graphical. To avoid that added setTimeout
  //Previously its worked some way. Maybe in delay on takeoff toolbar now its refactored(HON-10429) little bit.
  onActiveToolbarItemChange() {
    setTimeout(() => {
      this.stateService.cancelCurrentTakeoff();
    });
  }

  ngOnDestroy(): void {
    this.alive = false;
    this.toggleManageWbsSlider(false);
    /* 
        -- When you on mid of canvas changes and refresh page
        -- Current canvas change persist in the state because rehydrate
        -- To resolve that cancel annotation on destroy
    */
    this.stateService.clearSelectedLineItem();
    this.stateService.cancelCurrentTakeoff();
  }

  //Click cancel in takeoff form or canvas context menu
  onCancelForm() {
    this.stateService.clearSelectedLineItem();
    this.stateService.cancelCurrentTakeoff();
    this.isBottomPanelOpen = true;
    this.formCancelled = true;

    switch (this.takeoffMode) {
      case TakeoffMode.NewCustomItem:
        this.newCustomItem = this.emptyNewCustomItemObject();
        this.shouldDeselectCustomItemRow.next(true);
        break;
      case TakeoffMode.Favorites:
        this.stateService.toggleAddTakeoffItemSlider(false);
        this.activeToolbarItem = ToolbarOptions.Favorites;
        break;
      case TakeoffMode.ExistingCustomItem:
        this.stateService.toggleAddTakeoffItemSlider(false);
        this.newCustomItem = this.emptyNewCustomItemObject();
        //when an existing custom item is cancelled the form reverts to the new custom item form
        this.takeoffMode = TakeoffMode.NewCustomItem;
        this.shouldDeselectCustomItemRow.next(true);
        break;
    }
  }

  // When you clear the quantity on the estimate line item form - from content search.
  public handleEstimateLineItemQuantityCleared() {
    if (!this.formSubmitted) {
      this.stateService.resetCurrentTakeoff();
    }
    if (!this.formCancelled && !this.formSubmitted) {
      /* setTimeout helps to reset the form properly.
       A Reset is essentially a Cancel run followed by a Start Run and so it should happen only when the user has clicked on the quantity clear button
       But as it stands today, the quantityCleared event is triggered within the item-quantity when the form is submitted or canceled and so we need a mechanism to distinguish between
       the form cancelled, form submitted and the quantity cleared.
      */
      setTimeout(() => {
        const measureType = this.getMeasureType();
        const estimateLineItemId = this.getItemId();
        this.stateService.createAnnotationGroup({
          drawingId: this.activeDrawing.id,
          estimateId: this.selectedEstimateId,
          measureType,
          estimateLineItemId,
          systemColor: this.TRIMBLE_BLUE_COLOR,
        });
      });
    }
  }

  onEstimateLineItemDescriptionChanged(description: string) {
    this.stateService.updateSelectedLineItemDescription(description);
  }

  onEstimateLineItemQuantityChanged(quantity: number) {
    this.stateService.updateSelectedLineItemQuantity(quantity);
  }

  getMeasureType(): string {
    switch (this.takeoffMode) {
      case TakeoffMode.ExistingCustomItem:
      case TakeoffMode.Favorites:
        return this.estimateLineItem.measureType;
      case TakeoffMode.NewCustomItem:
        return this.newCustomItem.measureType;
    }
  }

  getItemId(): string {
    switch (this.takeoffMode) {
      case TakeoffMode.ExistingCustomItem:
      case TakeoffMode.Favorites:
        return this.estimateLineItem?.id;
      case TakeoffMode.NewCustomItem:
        return this.newCustomItem?.id;
    }
  }

  onCanvasCallback(e: { name: CANVAS_CALLBACK }) {
    switch (e.name) {
      case CANVAS_CALLBACK.endRunCallBack:
        if (this.takeoffMode === TakeoffMode.ContentSearch) {
          this.onTakeoffAddItemCommit();
        } else {
          this.endRun();
        }
        break;
      /* 
          --On measure type change and clear quantity closing slider panel because of canvas change.
          --Workaround rectify issue not handle cancel run callback for now
          --Cause will be annotation cancel action from content menu won't work
      */
      // case CANVAS_CALLBACK.cancelRunCallBack:
      //   if (this.takeoffMode === TakeoffMode.ContentSearch) {
      //     this.onTakeoffAddItemCancel();
      //   } else {
      //     this.cancelRun();
      //   }
      //   break;
    }
  }

  endRun() {
    if (this.takeoffMode === TakeoffMode.NewCustomItem) {
      this.takeoffBottomPanel.graphicalTakeoffCustomItemsOverview.takeoffAddCustomItem.onFormSubmit();
    } else {
      this.takeoffAddItemComponent.onFormSubmit();
    }
  }

  /* 
        --On measure type change and clear quantity closing slider panel because of canvas change.
        --Workaround rectify issue not handle cancel run callback for now
        --Cause will be annotation cancel action from content menu won't work
  */
  // cancelRun() {
  //   if (this.takeoffMode === TakeoffMode.NewCustomItem) {
  //     this.takeoffBottomPanel.graphicalTakeoffCustomItemsOverview.takeoffAddCustomItem.onCancelForm();
  //   } else {
  //     // Resets values in add takeoff form which then emits + calls onCancelForm()
  //     this.takeoffAddItemComponent.onCancelForm();
  //   }
  // }

  //Save the estimate item and the annotations
  commitTakeoff() {
    if (!this.isItemValid()) {
      return;
    }

    this.isAddTakeoffBusy = true;
    this.formSubmitted = true;
    if (this.takeoffMode === TakeoffMode.NewCustomItem) {
      this.isCustomItemSpinnerVisible = true;
    }

    this.graphicalTakeoffFacade.saveAnnotations();
  }

  setupSaveAnnotations() {
    // Success emission from state
    this.graphicalTakeoffFacade.saveAnnotationsSuccess$
      .pipe(
        takeWhile((x) => this.alive),
        filter((success) => !!success) // Only listen to when emits true
      )
      .subscribe((_) => {
        // New takeoff feature component
        if (this.takeoffMode === TakeoffMode.ContentSearch) {
          this.stateService.cancelCurrentTakeoff();
          this.openBottomPanel();
        } else {
          this.stateService.clearSelectedLineItem();
          this.stateService.cancelCurrentTakeoff();
          this.isBottomPanelOpen = true;
          this.isCustomItemSpinnerVisible = false;

          switch (this.takeoffMode) {
            case TakeoffMode.Favorites:
              this.activeToolbarItem = ToolbarOptions.Favorites;
              this.estimateLineItem = <any>{};
              this.isAddTakeoffBusy = false;
              this.stateService.toggleAddTakeoffItemSlider(false);
              this.formCancelled = true;
              break;
            case TakeoffMode.NewCustomItem: //If you submitted from within the custom item mode, then re-init the takeoff for new custom item
              this.formSubmitted = false;
              this.newCustomItem = this.emptyNewCustomItemObject();
              break;
            case TakeoffMode.ExistingCustomItem:
              this.estimateLineItem = <any>{};
              this.isAddTakeoffBusy = false;
              this.stateService.toggleAddTakeoffItemSlider(false);
              this.formCancelled = true;
              this.takeoffMode = TakeoffMode.NewCustomItem;
              break;
          }
        }
      });

    // Failure emission from state
    this.graphicalTakeoffFacade.saveAnnotationsFailure$
      .pipe(
        takeWhile((x) => this.alive),
        filter((success) => !!success && this.takeoffMode !== TakeoffMode.ContentSearch) // Only listen to when emits true
      )
      .subscribe((_) => {
        this.isAddTakeoffBusy = false;
        this.isCustomItemSubmitted = false;
        this.isCustomItemSpinnerVisible = false;
      });
  }

  isItemValid(): boolean {
    const estimateItem = this.takeoffMode === TakeoffMode.NewCustomItem ? this.newCustomItem : this.estimateLineItem;

    return (
      estimateItem?.id.length > 0 &&
      estimateItem?.itemDescription.length > 0 &&
      estimateItem?.measureType.length > 0 &&
      !isNaN(estimateItem?.quantity)
    );
  }

  //Custom Item Related
  handleCreateCustomItem() {
    this.closeActiveBottomPanel();
  }

  public handleCustomItemSelected(customItem: EstimateLineItem) {
    // Setup for existing custom item takeoff
    if (customItem) {
      this.takeoffMode = TakeoffMode.ExistingCustomItem;
      customItem = {
        ...customItem,
        drawingId: this.activeDrawing?.id,
        drawingName: this.activeDrawing?.name,
      } as EstimateLineItem;
    } else {
      this.takeoffMode = TakeoffMode.NewCustomItem;
      const { id, measureType } = this.newCustomItem;
      customItem = {
        ...customItem,
        id,
        measureType,
        drawingId: this.activeDrawing?.id,
        drawingName: this.activeDrawing?.name,
      } as EstimateLineItem;
    }

    this.stateService.setSelectedLineItem(customItem);
    this.stateService.toggleAddTakeoffItemSlider(true);
    this.closeActiveBottomPanel();
  }
  //Only when you change the Item description or Measure Type(Count/Length) on the custom item form.
  public handleCustomItemChanged(customItem: { itemDescription: string; measureType: string }) {
    this.newCustomItem.itemDescription = customItem.itemDescription;

    if (this.newCustomItem.measureType !== customItem.measureType) {
      this.onMeasureTypeChanged(customItem.measureType);
      this.newCustomItem.measureType = customItem.measureType;
    }
    // if (customItem.itemDescription?.trim().length && customItem.measureType) {
    if (!this.currentAnnotation) {
      this.stateService.createAnnotationGroup({
        drawingId: this.activeDrawing.id,
        estimateId: this.selectedEstimateId,
        measureType: this.newCustomItem.measureType,
        estimateLineItemId: this.newCustomItem.id,
        systemColor: this.TRIMBLE_BLUE_COLOR,
      });
    }
    //}
  }

  //When you click the 'X' button on the quantity field inside the custom item form.
  public handleCustomItemQuantityCleared(customItem: { id: string; itemDescription: string; measureType: string }) {
    this.handleEstimateLineItemQuantityCleared();
  }

  //Only when you click the Submit button inside the custom item form.
  handleCustomItemFormSubmitted(eventObject: { estimateItem: EstimateLineItem; node: WbsNode }) {
    const { id, measureType } = this.newCustomItem;
    const customItem = {
      ...eventObject.estimateItem,
      id,
      measureType,
      drawingId: this.activeDrawing?.id,
      drawingName: this.activeDrawing?.name,
    } as EstimateLineItem;

    if (this.currentAnnotation.annotations.length > 0) {
      customItem.annotationGroupId = this.currentAnnotation.id;
    }

    this.stateService.setSelectedLineItem(customItem);
    this.stateService.saveLineItem(customItem, eventObject.node as WbsNode, this.featureWbs);
    this.newCustomItem.quantity = eventObject.estimateItem.quantity;
    this.commitTakeoff();
    this.shouldDeselectCustomItemRow.next(true);
  }

  //Only when you click the Commit button inside the assembly takeoff form
  handleEstimateLineItemFormSubmitted(eventObject: { estimateItem: EstimateLineItem; node: WbsNode }) {
    if (this.currentAnnotation?.annotations.length > 0) {
      eventObject.estimateItem.annotationGroupId = this.currentAnnotation.id;
    }

    this.stateService.saveLineItem(
      eventObject.estimateItem as EstimateLineItem,
      eventObject.node as WbsNode,
      this.featureWbs
    );
    this.stateService.setSelectedLineItem({
      ...eventObject.estimateItem,
      drawingId: this.activeDrawing?.id,
      drawingName: this.activeDrawing?.name,
    });
    this.commitTakeoff();
    this.shouldDeselectCustomItemRow.next(true);
  }

  //When the custom item form is updated, set the emitted customItem as the selected item.
  handleCustomItemFormUpdated = (customItem: EstimateLineItem) => {
    customItem.id = this.newCustomItem.id;
    this.stateService.setSelectedLineItem({
      ...customItem,
      drawingId: this.activeDrawing?.id,
      drawingName: this.activeDrawing?.name,
    });
  };

  toggleManageWbsSlider(isOpened: boolean) {
    this.stateService.toggleManageWbsSlider(isOpened);
  }

  get isNoDrawing() {
    return !this.activeDrawing.isDigitalDrawing;
  }

  //Happens when a drawing is changed from within the drawings-canvas-base component.
  onHandleOnCanvasDrawingChanged({ drawingId, isScaleSet, isDigitalDrawing, drawingName }) {
    if (this.activeDrawing.id === drawingId && this.isScaleSet === isScaleSet) {
      return;
    }

    this.stateService.toggleAddTakeoffItemSlider(false);
    this.activeDrawing.id = drawingId;
    this.activeDrawing.name = drawingName;
    this.activeDrawing.isDigitalDrawing = isDigitalDrawing;
    this.isScaleSet = isScaleSet;
    this.closeActiveBottomPanel();

    if (isScaleSet || !isDigitalDrawing) {
      if (this.activeBottomPanel !== 'auditTrail') {
        this.onTakeOffToolbarAuditTrail();
        this.activeBottomPanel = 'auditTrail';
        this.activeToolbarItem = ToolbarOptions.AuditTrail;
      }
      this.isBottomPanelOpen = true;
    }
  }

  onSizeChanged(sizeId: string) {
    this.stateService.setSelectedLineItemSize(sizeId);
  }

  public onCanvasAnnotationsDeleted({ itemId, itemDescription }) {
    this.deleteTakeoff(itemId, itemDescription || null);
  }

  onScaleChanged = (scaleData) =>
    this.updateEstimateItemsForScaleChange(scaleData.activeDrawing?.id, scaleData.scaleMultiplier);

  updateEstimateItemsForScaleChange(drawingId, scaleMultiplier) {
    if (scaleMultiplier !== 1 && scaleMultiplier !== Infinity) {
      this.graphicalTakeoffFacade.updateScale(drawingId, scaleMultiplier);
    }
  }

  onAssemblyItemChanged(assemblyItem: EstimateLineItem) {
    this.stateService.updateAssemblyItem(assemblyItem);
  }

  onAddAssemblyItemClicked() {
    this.isAssemblyItemSearchActive = true;
  }

  closeAssemblyItemSearch() {
    this.isAssemblyItemSearchActive = false;
  }

  onDeleteAssemblyItemClicked(assemblyItem: EstimateLineItem) {
    this.stateService.deleteAssemblyItem(assemblyItem);
  }

  //New takeoff feature component 

  //This getter needs to remove when new takeoff feature component fully replaced
  get takeoffModeEnum() {
    return TakeoffMode;
  }

  onTakeoffAddItemOpenChange(isOpen) {
    if (!isOpen) {
      this.contentSearchOptions.api?.clearSelectedResults();
      this.takeoffAddItemComponentReadyEventArgs = undefined;
    }
    this.showAddTakeoffPanel$.next(isOpen);
  }

  onTakeoffAddItemCommit() {
    this.takeoffAddItemComponentReadyEventArgs.onCommit();
  }

  /* 
        --On measure type change and clear quantity closing slider panel because of canvas change.
        --Workaround rectify issue not handle cancel run callback for now
        --Cause will be annotation cancel action from content menu won't work
  */
  // onTakeoffAddItemCancel() {
  //   this.takeoffAddItemComponentReadyEventArgs.onCancel();
  // }

  onTakeoffAddItemCommitted() {
    this.graphicalTakeoffFacade.saveAnnotations();
  }

  onTakeoffAddItemCancelled() {
    this.stateService.cancelCurrentTakeoff();
    this.openBottomPanel();
  }

  onTakeoffAddItemComponentReady(e: TakeoffAddItemComponentReadyEventArgs) {
    this.takeoffAddItemComponentReadyEventArgs = e;
    this.createAnnotationGroup(e.estimateLineItem.id, e.estimateLineItem.measureType);
  }

  onTakeoffAddItemMeasureTypeChanged(e: TakeoffAddItemMeasureTypeEventArgs) {
    this.createAnnotationGroup(e.estimateLineItem.id, e.measureType);
  }

  onTakeoffAddItemQuantityCleared(e: TakeoffAddItemQuantityClearedEventArgs) {
    this.stateService.resetCurrentTakeoff();

    setTimeout(() => {
      this.createAnnotationGroup(e.estimateLineItem.id, e.estimateLineItem.measureType);
    });
  }

  private openBottomPanel() {
    this.isBottomPanelOpen = true;

    //Will add more cases for favorites and custom item in subsequent stories
    //Now this function only use by library tab search
    switch (this.takeoffMode) {
      case TakeoffMode.ContentSearch:
        this.activeToolbarItem = ToolbarOptions.Search;
        break;
    }
  }

  private createAnnotationGroup(estimateLineItemId: string, measureType: ItemMeasureType) {
    if (this.activeDrawing.isDigitalDrawing) {
      this.stateService.createAnnotationGroup({
        drawingId: this.activeDrawing.id,
        estimateId: this.selectedEstimateId,
        measureType,
        estimateLineItemId,
        systemColor: this.TRIMBLE_BLUE_COLOR,
      });
    }
  }

  get annotationGroupId() {
    if (this.currentAnnotation?.annotations.length > 0) {
      return this.currentAnnotation.id;
    }

    return undefined;
  }
}
