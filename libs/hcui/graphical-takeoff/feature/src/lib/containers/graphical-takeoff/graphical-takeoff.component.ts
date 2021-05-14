import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ToolsService } from '@hcworkspace/canvas';
import {
  CANVAS_CALLBACK,
  CanvasCommand,
  COMMAND,
  EstimateLineItem,
  EstimateLineItemCreationConfig,
  WbsNode,
  TakeoffMode
} from '@hcworkspace/data-models/estimate-models';
import { Scale } from '@hcworkspace/shared/drawings/data-access';
import { DrawingListModel} from '@hcworkspace/hcui/drawings/feature';
import {  FileUploadedEvent, FileUploadErrorEvent } from '@hcworkspace/shared/drawings/feature';
import { TakeoffToolbarComponent } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/annotations/data-access';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { DxPopupComponent } from 'devextreme-angular';
import DataSource from 'devextreme/data/data_source';
import { Guid } from 'guid-typescript';
import { BehaviorSubject, combineLatest, EMPTY, Observable } from 'rxjs';
import { distinctUntilChanged, filter, map, take, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { CalibrateDrawingPaneComponent } from '../../components/calibrate-drawing-pane/calibrate-drawing-pane.component';
import { CanvasToolbarComponent } from '../../components/canvas-toolbar/canvas-toolbar.component';
import * as _ from 'lodash';
import { TakeoffBottomPanelComponent } from '../../components/takeoff-bottom-panel/takeoff-bottom-panel.component';
import { PriceLaborQuantity } from '@hcworkspace/hcui/shared/ui';
import { TakeoffAddItemComponent } from '@hcworkspace/hcui/takeoff/ui';
import { GraphicalTakeoffFacade } from '@hcworkspace/hcui/graphical-takeoff/data-access';
import { PriceAndLaborService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';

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

  //All needed to for the custom item panel.
  //Still need to initialise in later story
  //////////////
  private customItemSubmittedSource = new BehaviorSubject(false);
  private customItemSpinnerSource = new BehaviorSubject(false);

  isCustomItemSubmitted$: Observable<boolean>;
  isCustomItemSpinnerVisible$: Observable<boolean>;
  isSwissRegion$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  isBaseManageWbsEnabled$: Observable<boolean>;
  estimateIndustry$;
  wbsNodes$;
  featureWbs;
  /////////
  //Needed for Custom item grid, need to initialise in later story
  customItemsDataSource: DataSource;
  ///////

  annotationGroups: AnnotationGroup[];
  activeAnnotations = null;
  activeBottomPanel: string;
  activeCommand: CanvasCommand = null;
  activeCommand$: Observable<CanvasCommand>;
  activeCommandId: string = null;
  activeDrawing = null;
  activeDrawing$: Observable<any>;
  activeRun: any;
  activeScale = null;
  activeUserSettings = null;
  alive = true;
  appSettings = null;
  calculatedScale = null;
  contextInfo = null;
  currentRotation = 0;
  currentScale = null;
  customItemQuantity = 0;
  defaultTakeoffToolbarActiveItem = '';
  displayContext = false;
  displaySelectedObjectBar = false;
  drawingToDelete = null;
  takeoffIdToDelete = null;
  drawings$: Observable<any>;
  drawingsAndConversions$: Observable<any>;
  drawingSearchText: BehaviorSubject<string> = new BehaviorSubject("");
  drawingSearchText$ = this.drawingSearchText.asObservable();
  editActiveScale = false;
  estimateLineItem: EstimateLineItem;
  formCancelled = false;
  formSubmitted = false;
  isBottomPanelOpen = false;
  isActiveTakeoff: boolean;
  isActiveTakeoff$: Observable<boolean> = this.stateService.currentAnnotation$.pipe(
    takeWhile(_ => this.alive),
    map(annotationGroup => annotationGroup?.annotations?.length > 0 || false)
  );
  isCalibrateCanvasClicked = false;
  isCalibratePaneVisible = false;
  isCalibrationSet = false;
  isDeleteDialogVisible = false;
  isDeleteTakeoffDialogVisible
  isEUContent: boolean;
  isMetric = false;
  isNoDrawing = false;
  isRemoveDialogVisible = false;
  isScaleSet = false;
  isAddTakeoffBusy = false;
  isServerSideCalculationsFeatureFlagOn: boolean;
  measureType = 'count';
  keybindings;
  knownLength = {
    value: 0,
    uom: {
      id: '57868145abcf3357ba547073',
      name: 'Feet',
      abbreviation: 'ft',
      isMetric: false,
    },
  };
  loading = false;
  notificationMessage = null;
  pendingCommands;
  scales$: Observable<Scale[]>;
  selectedEstimateId = null;
  selectedObject = null;
  selectedObjectPosition = {
    position: 'absolute',
    top: '100px',
    left: '100px',
    height: 'inherit',
    overflow: 'visible'
  };
  shouldDeselectCustomItemRow = new BehaviorSubject(false);
  showQuickTakeoff$ = this.stateService.featureTakeoffListMgmt$.pipe(
    takeWhile(_ => this.alive)
  );
  styles = null;
  summaryRouterLink = "/summary";
  systems;
  tabs = [
    {
      name: 'tab1',
      selected: true,
    },
  ];
  takeoffItems;
  tools: Array<CanvasCommand>;
  userId = null;
  takeoffCanvasContextMenuCommands = [
    {
      id: "commitRunMenuItem",
      text: this.translocoService.translate('graphicalTakeoff.contextMenu.commit'),
      command: COMMAND.endRun
    },
    {
      id: "cancelRunMenuItem",
      text: this.translocoService.translate('graphicalTakeoff.contextMenu.cancel'),
      command: COMMAND.cancelRun
    }
  ];
  addCustomItemSliderOpen = false;
  newCustomItem: {id: string; itemDescription: string; measureType: string; quantity: number};

  emptyNewCustomItemObject = () => ({
    id: Guid.create().toString(),
    measureType: null,
    itemDescription: null,
    quantity: null
  });

  takeoffMode: TakeoffMode = TakeoffMode.ContentSearch;
  viewType$ = this.stateService.contentViewType$;
  currencySymbol$ = this.stateService.currencySymbol$;
  isSliderOpened$ = this.stateService.isAddTakeoffItemSliderOpened$;
  selectedEstimateLineItem$ = this.stateService.selectedEstimateLineItem$;
  currentLineItemQuantity$ = this.stateService.currentLineItemQuantity$;
  TRIMBLE_BLUE_COLOR = '#084A91'; // HON-8391 hard-coding this until we setup color picker
  isManageWbsSliderOpened$: Observable<boolean>;
  isCanvasRefreshEnabled$ = this.stateService.isCanvasRefreshEnabled$;
  selectedWbsNode$: Observable<WbsNode>;

  get headers$(): Observable<{ Authorization: string }> {
    return this.stateService.accessToken$.pipe(map((token) => ({ Authorization: `Bearer ${token}` })));
  }
  get uploadUrl() {
    return `${this.stateService.drawingsConvertURI}/convert`;
  }

  constructor(
    private toolsService: ToolsService,
    public stateService: StateService,
    private translocoService: TranslocoService,
    private contentSearchService: ContentSearchService,
    private priceAndLaborService: PriceAndLaborService,
    private graphicalTakeoffFacade: GraphicalTakeoffFacade,
    private licenseFacade: LicenseFacade
  ) {
    this.scales$ = stateService.allScales$;
    this.tools = this.toolsService.getCanvasTools('pro', false);
    this.activeDrawing$ = this.stateService.selectedDrawing$.pipe(
      takeWhile(() => this.alive),
      distinctUntilChanged());

    this.activeCommand$ = this.stateService.activeCommand$;

    this.isCustomItemSubmitted$ = this.customItemSubmittedSource.asObservable();
    this.isCustomItemSpinnerVisible$ = this.customItemSpinnerSource.asObservable();
    this.isBaseManageWbsEnabled$ = this.stateService.isBaseManageWbsEnabled$;
    this.isManageWbsSliderOpened$ = this.stateService.isManageWbsSliderOpened$;

    this.stateService.annotationGroups$.pipe(takeWhile(() => this.alive)).subscribe(groups => this.annotationGroups = groups);
    this.licenseFacade.featureServerSideCalculations$.pipe(takeWhile(() => this.alive)).subscribe(featureFlag => this.isServerSideCalculationsFeatureFlagOn = featureFlag);
  }

  ngOnInit() {
    this.activeUserSettings = this.stateService.getDefaultUserSettings('UserId');
    this.keybindings = this.activeUserSettings.keybindings;

    this.stateService.toggleCanvasRefresh(true);
    this.streamSelectedDrawing();
    this.streamActiveCanvasCommand();

    this.scales$.pipe(take(1)).subscribe((data) => {
      this.isMetric = data[0]?.drawingUoM.isMetric;
      this.knownLength.uom = data[0]?.drawingUoM;
    });

    this.streamActiveScale();

    if (this.isScaleSet) {
      this.onTakeOffToolbarSearch();
      this.isBottomPanelOpen = true;
      this.defaultTakeoffToolbarActiveItem = 'search';
    }

    // List of drawings for the ng select dropdown
    this.drawings$ = combineLatest([this.stateService.selectedDrawing$, this.stateService.allDrawings$, this.drawingSearchText$]).pipe(
      map(([selectedDrawing, allDrawings, searchText]) => {
        let sortedFiltered = [];
        if (allDrawings && allDrawings.length > 0) {
          if (searchText === "") {
            sortedFiltered = allDrawings;
          }
          else {
            sortedFiltered = allDrawings.filter(drawing => drawing.name.toLowerCase().includes(searchText.toLowerCase()));
          }
          sortedFiltered = sortedFiltered.sort((a, b) => a.order > b.order ? 1 : a.order < b.order ? -1 : 0);
          // Now manually reorder "No Drawing" to the head/top of the list
          const ndIndex = sortedFiltered.findIndex(drawing => drawing.order === 1000000);
          if (ndIndex > -1) {
            sortedFiltered.unshift(sortedFiltered[ndIndex]);
            sortedFiltered.splice(ndIndex + 1, 1);
          }

          if (!selectedDrawing) {
            // If no selected drawing, select first in list that's not "No drawing" otherwise choose "No Drawing"
            let newSelection = 0;
            if (sortedFiltered[0].order === 1000000 && sortedFiltered.length > 1) {
              newSelection = 1;
            }
            this.stateService.selectDrawing(allDrawings[newSelection].id);
          }
        }
        return sortedFiltered;
      }));

    // List of drawings for upload drawings dialog, needs to include "conversions" list to show converting progress
    this.drawingsAndConversions$ = combineLatest([
      this.stateService.allDrawings$,
      this.stateService.convertingDrawings$,
    ]).pipe(
      map(([allDrawings, convertingDrawings]) => {
        allDrawings = allDrawings && allDrawings.length > 0 ? allDrawings : [];
        return [...allDrawings.filter((d) => d.isDigitalDrawing), ...convertingDrawings];
      })
    );

    this.stateService.drawingAnnotations$.subscribe(da => this.activeAnnotations = { ...da });

    this.stateService.selectedEstimateId$
      .pipe(takeWhile(() => this.alive))
      .subscribe((estimateId) => (this.selectedEstimateId = estimateId));
    this.stateService.userId$.pipe(takeWhile(() => this.alive)).subscribe((userId) => (this.userId = userId));

    // Hook up adding items from search
    combineLatest([
      this.stateService.selectedEstimateId$,
      this.stateService.contentProviders$,
      this.contentSearchService.events.searchItemAdded$,
    ])
      .pipe(takeWhile(() => this.alive))
      .subscribe(([selectedEstimateId, contentProviders, addedItem]) => {
        this.isAddTakeoffBusy = true;
        this.stateService.toggleAddTakeoffItemSlider(true);
        const creationConfig: EstimateLineItemCreationConfig = {
          itemId: addedItem.data.id,
          estimateId: selectedEstimateId,
          contentProvider: contentProviders.find(provider => provider.providerKey === addedItem.providerKey),
          drawingId: this.activeDrawing?.id,
          drawingName: this.activeDrawing?.name
        }

        this.stateService.createEstimateLineItem(creationConfig);
      });

    this.selectedEstimateLineItem$.pipe(takeWhile(() => this.alive),
      filter((selectedItem) => !!selectedItem)
    )
    .subscribe((selectedItem) => {
      // Data coming from state should be treated as an immutable object, meaning we will have a new reference when
      // any property on that object is changed.
      // Added check to verify if we are still dealing with the a new item.
      if (selectedItem && (selectedItem.id !== this.estimateLineItem?.id || selectedItem.measureType !== this.estimateLineItem?.measureType)) {
        this.formCancelled = false;
        this.formSubmitted = false;

        // Close panel for Content Search but not when taking off custom item
        if(this.takeoffMode == TakeoffMode.ContentSearch) {
          this.closeActiveBottomPanel();
        }
        // If this was from a custom item, open the add item slider
        if (this.takeoffMode == TakeoffMode.ExistingCustomItem) {
          this.stateService.toggleAddTakeoffItemSlider(true);
        }
        this.isAddTakeoffBusy = false;
        this.stateService.createAnnotationGroup({
          drawingId: this.activeDrawing.id,
          estimateId: this.selectedEstimateId,
          measureType: selectedItem.measureType,
          estimateLineItemId: selectedItem.id,
          systemColor: this.TRIMBLE_BLUE_COLOR,
        });
      }

      this.estimateLineItem = { ...selectedItem, drawingId: this.activeDrawing?.id, drawingName: this.activeDrawing?.name };
    });

    this.currentLineItemQuantity$.pipe(
      takeWhile(() => this.alive),
      filter(quantity => quantity !== undefined),
      distinctUntilChanged()
      ).subscribe(quantity => {
        this.stateService.takeoffQuantityChanged(quantity);
        if (this.takeoffMode === TakeoffMode.NewCustomItem && this.newCustomItem ) {
          this.newCustomItem.quantity = quantity;
        }
        this.customItemQuantity = quantity;
    });

    this.isActiveTakeoff$.subscribe(isActive => this.isActiveTakeoff = isActive);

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

    //scale may be null for the first time.
    this.stateService.currentDrawingScale$?.pipe(takeWhile(() => this.alive)).subscribe(scale => this.currentScale = scale);

    // Necessary to clear any cached commands on the canvas
    this.clearActiveCommand(this.activeCommandId);

    this.setupSaveAnnotations();
  }

  //canvas - drawing related

  setScale(scale: Scale) {
    this.activeScale = scale;
    const command = this.toolsService.buildSimpleCommand(COMMAND.setDrawingScale, scale, {
      displayName: 'set Scale',
      cssIcon: 'far fa-meh',
      executeImmediately: true,
      blocking: false
    });
    this.setActiveCommand(command);
  }

  onEnableCanvasRefresh() {
    this.stateService.toggleCanvasRefresh(true);
  }

  onNotifyUser(event: any) {
    if (!event) return;

    switch (event.name) {
      case CANVAS_CALLBACK.presentCalibratedScaleCallBack:
        this.calculatedScale = event.data.calculatedScale;
        if (this.activeCommandId) {
          this.clearActiveCommand(this.activeCommandId);
        }
        break;
      case CANVAS_CALLBACK.calibrationCompleteCallBack:
        if (this.activeCommandId) {
          this.clearActiveCommand(this.activeCommandId);
        }
        break;
      case CANVAS_CALLBACK.endRunCallBack:
        this.endRun();
        break;
      case CANVAS_CALLBACK.getCurrentRunCallBack:
        if (this.activeCommand) {
          this.activeRun = event.data.currentRun;
          const rawShapes = this.extractRawShapes(this.activeRun, true);
          //Dispatch an action to update the current 'Annotation' object
          this.stateService.updateCurrentAnnotationGroup(rawShapes);
        }
        break;
      case CANVAS_CALLBACK.deleteAnnotationCallBack:
        if (event.data?.takeoffId){
          this.takeoffIdToDelete = event.data?.takeoffId
          this.isDeleteTakeoffDialogVisible = true;
        }
        else{
          this.stateService.deleteAnnotationGroupById(event.data.groupId);
        }

        break;
    }
  }

  onShowing(event) {
    event.cancel = !this.isActiveTakeoff;
  }

  updateAnnotationGroup(data){
    if (data.objects.length > 0 && data.objects[0].takeoffId){
      // Avoid canvas refresh when annoationGroups.annotationGroup.annotations is updated. Use a new object, avoids ngOnChanges in canvas.
      const annotationGroupsCopy = _.cloneDeep(this.annotationGroups);
      const annotationGroup = annotationGroupsCopy.find(group => group.estimateLineItemId === data.objects[0].takeoffId);
      const quantity = data.groupCount.countedLength === 0 ? data.groupCount.countedCount : data.groupCount.countedLength;

      if (annotationGroup){
        annotationGroup.annotations = <any>this.extractRawShapes(data.objects,true, true);

        this.graphicalTakeoffFacade.updateAnnotationGroup(annotationGroup, quantity);
      }
    }
  }

  onItemClick(event) {
    this.processCommandRequest(event.itemData.command);
  }

  // Handles commands from the canvas right-click menu
  // Not ideal but we need a way to trigger methods in the form components in order to save the estimate item, etc
  processCommandRequest(command: string) {
    switch (command) {
      case COMMAND.endRun:
        this.endRun();
        break;
      case COMMAND.cancelRun:
        if (this.takeoffMode === TakeoffMode.NewCustomItem) {
          this.takeoffBottomPanel.graphicalTakeoffCustomItemsOverview.takeoffAddCustomItem.itemQuantity.clearQuantityInput();
          this.onCancelForm();
        }
        else {
          // Resets values in add takeoff form which then emits + calls onCancelForm()
          this.takeoffAddItemComponent.itemQuantity.cancelForm();
        }
        break;
    }
  }

  extractRawShapes(objects, isTakeoffAnnotation, isAnUpdate = false) {
    const rawShapes: Annotation[] = [];
    for (const obj of objects) {
      const parsedObject: Annotation = JSON.parse(obj.rawShape);
      if ( isTakeoffAnnotation && !isAnUpdate) {
        parsedObject.takeoffId = this.getItemId();
      }
      rawShapes.push(parsedObject);
    }
    //for every click rawShapes returns all the shapes in the group
    return rawShapes;
  }

  clearActiveCommand(commandId) {
    this.activeCommandId = null;
    this.activeCommand = null;
  }

  //drawing select related
  // NOTE: This will need some more logic, take a look at old takeoff.component.ts function of the same name.
  streamActiveScale() {
    this.stateService.activeDrawingScale$.pipe(takeWhile(() => this.alive)).subscribe((activeScale) => {
      if (!activeScale) {
        const defaultScale = {
          id: 'defaultscale',
          identifier: {},
          name: this.translocoService.translate('graphicalTakeoff.drawingScale.noScaleSet'),
          scaleType: 'NoScale',
          screenLength: 1,
          order: 0,
          screenUoM: {
            id: 'defaultuom1',
            name: 'Inches',
            abbreviation: 'In',
            isMetric: false
          },
          drawingLength: 10,
          drawingUoM: {
            id: 'defaultuom2',
            name: 'Feet',
            abbreviation: 'ft',
            isMetric: false
          }
        };
        this.isScaleSet = false;
        this.setScale(defaultScale);
      }
      else {
        this.isScaleSet = true;
        this.setScale(activeScale);
      }
    });
  }

  streamActiveCanvasCommand() {
    this.activeCommand$.pipe(takeWhile(() => this.alive)).subscribe(command => {
      if (command?.executeImmediately) {
        this.activeCommandId = command?.id;
        this.activeCommand = command;
      }
    });
  }

  private streamSelectedDrawing() {
    this.stateService.selectedDrawing$.pipe(takeWhile(() => this.alive)).subscribe((selectedDrawing) => {
      if (selectedDrawing) {
        this.stateService.loadAnnotationsForDrawing(selectedDrawing.id);
        this.activeDrawing = selectedDrawing; //triggers canvas load of drawing
        this.isNoDrawing = this.activeDrawing.isDigitalDrawing === false;
        this.stateService.loadAllScales();

        // Manage bottom panel for uploaded drawings
        if(!this.isNoDrawing && selectedDrawing.scaleId && selectedDrawing.scaleId == "Not Set") {
          this.closeActiveBottomPanel();
          this.activeBottomPanel = null;
        }
      }
    });
  }

  deleteDrawing(drawing: DrawingListModel) {
    this.activeAnnotations = null;
    this.stateService.deleteDrawing(drawing.id);
    this.isDeleteDialogVisible = false;
    this.drawingToDelete = null;
  }

  async onDeleteDrawing(drawing: DrawingListModel) {
    const canDeleteDrawing = await this.stateService.canDeleteDrawing(drawing.id).pipe(take(1)).toPromise();

    if (canDeleteDrawing) {
      this.isDeleteDialogVisible = true;
      this.isRemoveDialogVisible = false;
      this.drawingToDelete = drawing;
    } else {
      this.isRemoveDialogVisible = true;
      this.isDeleteDialogVisible = false;
    }
  }

  onDeleteTakeoffDialogHidden() {
    this.isDeleteTakeoffDialogVisible = false;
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

  onDeleteDialogHidden($event) {
    this.isDeleteDialogVisible = false;
  }

  onRemoveDialogHidden($event) {
    this.isRemoveDialogVisible = false;
  }

  onMeasureTypeChanged($event) {
    this.measureType = $event;
    this.stateService.updateSelectedEstimateLineItemMeasureType(this.measureType);
  }

  //canvas toolbar related
  onScaleChanged = (scaleData) => {
    this.stateService.setScale(scaleData.newScale, this.activeDrawing);
    this.updateAnnotationsAndEstimateItemsForScaleChange(scaleData.previousScale, scaleData.newScale, this.activeDrawing?.id);

    this.isScaleSet = true;
  };

  updateAnnotationsAndEstimateItemsForScaleChange(oldScale, newScale, drawingId) {
    if (this.activeAnnotations?.objects.length > 0) {
     const scaleMultiplier = this.calculateScaleMultiplierRatio(newScale, oldScale);


      this.graphicalTakeoffFacade.updateScale(drawingId, scaleMultiplier);
    }
  }

  calculateScaleMultiplierRatio = (newScale: Scale, oldScale: Scale) => this.getScaleMultiplier(newScale) / this.getScaleMultiplier(oldScale);

  getScaleMultiplier(scale: Scale) {
    if (!scale) {
      return null;
    }
    const scaleMultiplier = scale.drawingLength / scale.screenLength / 96;
    return scale.drawingUoM?.isMetric ? scaleMultiplier * 2.54 : scaleMultiplier;
  }

  onselectedDrawingChanged = (selectedDrawing) => {
    // ensure we do a full refresh in case anything else incorrectly set refresh to false
    this.stateService.toggleCanvasRefresh(true);
    this.activeAnnotations = null;
    this.stateService.toggleAddTakeoffItemSlider(false);
    this.stateService.selectDrawing(selectedDrawing.id);
  };

  setActiveCommand(command: CanvasCommand) {
    if (!command) {
      return;
    }

    if (command.executeImmediately) {
      this.activeCommand = command;
    } else {
      this.stateService.addCanvasCommand(command);
    }
  }

  onToolSelected(command: CanvasCommand) {
    this.setActiveCommand(command);
  }

  onRotationChangedEvent(event) {
    this.currentRotation = this.activeDrawing.rotation;
  }

  //Calibration related
  canvasClickHandler = () => {
    if (!this.isCalibrateCanvasClicked) {
      this.isCalibrateCanvasClicked = true;
    } else {
      this.isCalibrationSet = true;
      setTimeout(() => {
        const inputElement = document.getElementById('paneInput');
        inputElement.focus();
      }, 5);
    }
  };

  setCalibrationEnabled() {
    const canvas = document.getElementsByClassName('upper-canvas')[0];
    canvas.classList.add('canvas-calibrate');
    canvas.addEventListener('click', this.canvasClickHandler);
  }

  setCalibrationDisabled() {
    this.isCalibrationSet = false;
    const canvas = document.getElementsByClassName('upper-canvas')[0];
    canvas.removeEventListener('click', this.canvasClickHandler);
    this.isCalibrateCanvasClicked = false;
    canvas.classList.remove('canvas-calibrate');
  }

  onCalibrateClicked = ($event) => {
    this.setCalibrationEnabled();
    this.isCalibratePaneVisible = true;
    this.onCalibrateScaleEvent($event);
  };

  onCalibrateCancel() {
    this.isCalibratePaneVisible = false;
    this.onCancelCalibrateScaleEvent();
    setTimeout(() => {
      this.canvasToolbar.openScaleSelector();
    }, 5);
  }

  onCalibrateInputChanged = ($event) => {
    this.knownLength.value = $event;
    this.onCalibrateKnownLengthChangedEvent(this.knownLength);
  };

  onCalibrateComplete() {
    this.isCalibratePaneVisible = false;

    if (this.calculatedScale) {
      if (this.calculatedScale.drawingUoM.isMetric) {
        this.calculatedScale.name =
          (this.calculatedScale.screenLength / 1.0).toFixed(2) +
          'cm = ' +
          (this.calculatedScale.drawingLength / 1.0).toFixed(2) +
          'm';
      } else if (!this.calculatedScale.drawingUoM.isMetric) {
        this.calculatedScale.name =
          (this.calculatedScale.screenLength / this.calculatedScale.drawingLength).toFixed(2) + '" = 1\'';
      }

      this.calculatedScale.id = Guid.create().toString();
      this.calculatedScale.drawingId = this.activeDrawing.id;
      this.updateAnnotationsAndEstimateItemsForScaleChange(this.currentScale, this.calculatedScale, this.activeDrawing.id);
      this.stateService.saveCalibratedDrawingScale(this.calculatedScale);
      this.stateService.editDrawingScale(this.activeDrawing.id, this.calculatedScale, this.activeDrawing.scaleId);

      // We will need logic here to re-calculate annotations and estimate line item quantities based on scale changing
      // (see takeoff.component.ts onScaleChangedEvent function)

      this.onCancelCalibrateScaleEvent();
    }
  }

  onCalibrateScaleEvent(event: any) {
    const command = this.toolsService.buildSimpleCommand(COMMAND.calibrateScaleMode, event, {
      displayName: 'set Scale',
      cssIcon: 'far fa-meh',
      executeImmediately: true,
      blocking: false,
    });
    this.setActiveCommand(command);
  }

  onCancelCalibrateScaleEvent() {
    this.setCalibrationDisabled();
    this.calculatedScale = null;
    const command = this.toolsService.buildSimpleCommand(COMMAND.cleanupCalibration, null, {
      displayName: 'set Scale',
      cssIcon: 'far fa-meh',
      executeImmediately: true,
      blocking: false,
    });
    this.setActiveCommand(command);
  }

  onCalibrateKnownLengthChangedEvent(event: any) {
    const command = this.toolsService.buildSimpleCommand(COMMAND.setCalibrateKnownLength, event, {
      displayName: 'set Scale',
      cssIcon: 'far fa-meh',
      executeImmediately: true,
      blocking: false,
    });
    this.setActiveCommand(command);
  }
  //---------------------------------------------------------

  //Takeoff toolbar related
  onTakeOffToolbarSearch() {
    this.setActiveBottomPanel('search');
    this.addCustomItemSliderOpen = false;
    this.toggleManageWbsSlider(false);
    this.takeoffMode = TakeoffMode.ContentSearch;
  }

  onTakeOffToolbarQuickTakeoff() {
    this.setActiveBottomPanel('quickTakeoff');
    this.addCustomItemSliderOpen = false;
    this.toggleManageWbsSlider(false);
  }

  //When you click the custom item button on the takeoff toolbar.
  onTakeOffToolbarAddCustomItem() {
    this.setActiveBottomPanel('addCustomItem');
    this.addCustomItemSliderOpen = true;
    this.stateService.toggleAddTakeoffItemSlider(false);
    this.toggleManageWbsSlider(false);
    this.takeoffMode = TakeoffMode.NewCustomItem;
    this.newCustomItem = this.emptyNewCustomItemObject();
    this.customItemQuantity = 0;
    this.isActiveTakeoff = false;
  }

  onTakeOffToolbarAuditTrail() {
    this.setActiveBottomPanel('auditTrail');
    this.addCustomItemSliderOpen = false;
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
      return;
    }

    this.isBottomPanelOpen = true;
    this.activeBottomPanel = panel;
  }

  closeActiveBottomPanel() {
    this.isBottomPanelOpen = false;
    this.toolbar?.resetActiveElement();
    this.toggleManageWbsSlider(false);
  }

  //When you toggle the toolbar button. E.g. You are on Custom-Item and you click that button again.
  public handleNoToolbarButtonsActive(){
    this.stateService.cancelCurrentTakeoff();
  }

  ngOnDestroy(): void {
    this.alive = false;
    this.toggleManageWbsSlider(false);
  }

  onDrawingUploadComplete(event: FileUploadedEvent<{ convertId: string }>) {
    this.stateService.convertDrawing(event.response.convertId, event.file.name, this.selectedEstimateId, this.userId);
  }

  onDrawingUploadFailed(event: FileUploadErrorEvent) {
    if (event.httpStatus === 401) {
      this.stateService.clearSession();
    }
  }

  //Triggered from the right-click context menu 'Cancel' option
  onCancelForm() {
    switch (this.takeoffMode) {
      case TakeoffMode.NewCustomItem: //When on the custom item, treat cancel as reset.
        this.handleEstimateLineItemQuantityCleared();
        break;
      case TakeoffMode.ContentSearch: // When on the content-search, hide the slider and bring back the bottom panel.
        this.stateService.toggleAddTakeoffItemSlider(false);
        this.stateService.clearSelectedEstimateLineItem();
        this.stateService.cancelCurrentTakeoff();
        this.formCancelled = true;
        this.isBottomPanelOpen = true;
        break;
      case TakeoffMode.ExistingCustomItem:
        this.stateService.toggleAddTakeoffItemSlider(false);
        this.stateService.clearSelectedEstimateLineItem();
        this.stateService.cancelCurrentTakeoff();
        this.formCancelled = true;
        this.newCustomItem = this.emptyNewCustomItemObject();
        //when an existing custom item is cancelled the form reverts to the new custom item form
        this.takeoffMode = TakeoffMode.NewCustomItem;
        this.shouldDeselectCustomItemRow.next(true);
        break;
    }
  }

  onDrawingSearchChanged(searchText: string) {
    this.drawingSearchText.next(searchText);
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
          systemColor: this.TRIMBLE_BLUE_COLOR
        });
      });
    }
  }

  onEstimateLineItemQuantityChanged(quantity: number) {
    this.stateService.takeoffQuantityChanged(quantity);
  }

  getMeasureType(): string {
    switch(this.takeoffMode){
      case TakeoffMode.ContentSearch:
        return this.estimateLineItem.measureType;
      case TakeoffMode.NewCustomItem:
        return this.newCustomItem.measureType;
    }
  }

  getItemId(): string {
    switch(this.takeoffMode){
      case TakeoffMode.ContentSearch:
      case TakeoffMode.ExistingCustomItem:
        return this.estimateLineItem?.id;
      case TakeoffMode.NewCustomItem:
        return this.newCustomItem?.id;
    }
  }

  endRun(){
    if (this.takeoffMode === TakeoffMode.NewCustomItem) {
      this.takeoffBottomPanel.graphicalTakeoffCustomItemsOverview.takeoffAddCustomItem.itemQuantity.onFormSubmit();
    }
    else {
      this.takeoffAddItemComponent.itemQuantity.onFormSubmit();
    }
  }

  //Save the estimate item and the annotations
  commitTakeoff() {
    if (!this.isItemValid()) {
      return;
    }

    this.isAddTakeoffBusy = true;
    this.formSubmitted = true;
    if (this.takeoffMode === TakeoffMode.NewCustomItem) {
      this.stateService.updateCustomItemSpinnerSource(true);
    }

    this.graphicalTakeoffFacade.saveAnnotations();
  }

  setupSaveAnnotations() {
    // Success emission from state
    this.graphicalTakeoffFacade.saveAnnotationsSuccess$.pipe(
      takeWhile(x => this.alive),
      filter(success => !!success) // Only listen to when emits true
    )
    .subscribe(_ => {
      switch (this.takeoffMode) {
        case TakeoffMode.ContentSearch:
          this.stateService.clearSelectedEstimateLineItem();
          this.stateService.cancelCurrentTakeoff();
          this.isBottomPanelOpen = true;
          this.estimateLineItem = null;
          this.isAddTakeoffBusy = false;
          this.stateService.toggleAddTakeoffItemSlider(false);
          this.formCancelled = true;
          break;
        case TakeoffMode.NewCustomItem: //If you submitted from within the custom item mode, then re-init the takeoff for new custom item
          this.formSubmitted = false;
          this.newCustomItem = this.emptyNewCustomItemObject();
          this.stateService.updateCustomItemSpinnerSource(false);
          this.stateService.updateCustomItemSubmittedSource(true);
          this.stateService.clearSelectedEstimateLineItem();
          this.stateService.cancelCurrentTakeoff();
          break;
        case TakeoffMode.ExistingCustomItem:
          this.stateService.clearSelectedEstimateLineItem();
          this.stateService.cancelCurrentTakeoff();
          this.estimateLineItem = null;
          this.isAddTakeoffBusy = false;
          this.stateService.toggleAddTakeoffItemSlider(false);
          this.formCancelled = true;
          this.takeoffMode = TakeoffMode.NewCustomItem;
          break;
      }
    });

    // Failure emission from state
    this.graphicalTakeoffFacade.saveAnnotationsFailure$.pipe(
      takeWhile(x => this.alive),
      filter(success => !!success) // Only listen to when emits true
    )
    .subscribe(_ => {
      this.isAddTakeoffBusy = false;
      this.stateService.updateCustomItemSpinnerSource(false);
      this.stateService.updateCustomItemSubmittedSource(false);
    });
  }

  isItemValid(): boolean {
    const estimateItem = this.takeoffMode === TakeoffMode.NewCustomItem ? this.newCustomItem : this.estimateLineItem;

    return estimateItem?.id.length > 0
        && estimateItem?.itemDescription.length > 0
        && estimateItem?.measureType.length > 0
        && !isNaN(estimateItem?.quantity);
  }

  //Custom Item Related
  public handleCustomItemSelected(customItem: EstimateLineItem) {
    // If customItemSelected emits an object, existing item is being taken off. If null we should take off new custom item
    if (customItem) {
      this.takeoffMode = TakeoffMode.ExistingCustomItem
      customItem =  {...customItem, drawingId: this.activeDrawing?.id, drawingName: this.activeDrawing?.name} as EstimateLineItem;
    } else {
      this.takeoffMode = TakeoffMode.NewCustomItem;
      const { id, measureType } = this.newCustomItem
      customItem =  {...customItem, id, measureType, drawingId: this.activeDrawing?.id, drawingName: this.activeDrawing?.name} as EstimateLineItem;
    }

    this.stateService.setSelectedEstimateLineItem(customItem);
  }
  //Only when you change the Item description or Measure Type(Count/Length) on the custom item form.
  public handleCustomItemChanged(customItem:  { itemDescription: string; measureType: string }){
    this.newCustomItem.itemDescription = customItem.itemDescription;

    if (this.newCustomItem.measureType !== customItem.measureType){
      this.onMeasureTypeChanged(customItem.measureType);
      this.newCustomItem.measureType = customItem.measureType;
    }

   // if (customItem.itemDescription?.trim().length && customItem.measureType) {
      this.stateService.createAnnotationGroup({
        drawingId: this.activeDrawing.id,
        estimateId: this.selectedEstimateId,
        measureType: this.newCustomItem.measureType,
        estimateLineItemId: this.newCustomItem.id,
        systemColor: this.TRIMBLE_BLUE_COLOR,

      });
    //}
  }

  //When you click the 'X' button on the quantity field inside the custom item form.
  public handleCustomItemQuantityCleared(customItem:  { id: string, itemDescription: string; measureType: string }){
    this.handleEstimateLineItemQuantityCleared();
  }

  //Only when you click the Submit button inside the custom item form.
  handleCustomItemFormSubmitted (eventObject: { estimateItem: EstimateLineItem; node: WbsNode }) {
    const { id, measureType } = this.newCustomItem;
    const customItem = { ...eventObject.estimateItem, id, measureType, drawingId: this.activeDrawing?.id, drawingName: this.activeDrawing?.name} as EstimateLineItem;
    this.stateService.setSelectedEstimateLineItem(customItem);
    this.stateService.addEstimateItem(customItem, eventObject.node);
    this.newCustomItem.quantity = eventObject.estimateItem.quantity;
    this.commitTakeoff();
  }

  //Only when you click the Commit button inside the assembly takeoff form
  handleEstimateLineItemFormSubmitted (eventObject: { estimateItem: EstimateLineItem; node: WbsNode }) {
    this.stateService.addEstimateItem(eventObject.estimateItem, eventObject.node);
    this.stateService.setSelectedEstimateLineItem({...eventObject.estimateItem, drawingId: this.activeDrawing?.id, drawingName: this.activeDrawing?.name });
    this.commitTakeoff();
  }

  //When the custom item form is updated, set the emitted customItem as the selected item.
  handleCustomItemFormUpdated = (customItem: EstimateLineItem) => {
    customItem.id = this.newCustomItem.id;
    this.stateService.setSelectedEstimateLineItem({...customItem, drawingId: this.activeDrawing?.id, drawingName: this.activeDrawing?.name });
  };

  onDataChanged(event: any) {

    if (event && event.action !== null) {

      const objects = event?.data?.objects;

      // Save action is used for save and edit, check event.data.options.isNew for false or true
      switch (event.action) {
        case 'save':

          // SAVE AND EDIT NON-TAKEOFF ANNOTATIONS
          // Note highlighter is not implemented. For one thing it probably needs an event fired in mouseup, eg:
          // self.canvas.fire(self.EVENTS.newObjectAdded, circle);
          const isNonTakeoffAnnotation = ( ["rectangle","circle","arrow","stickyNote"].includes(objects[0].groupType) );
          if ( isNonTakeoffAnnotation ) {
            const annotations: Annotation[] = this.extractRawShapes(objects, false);
            const annotationGroup: AnnotationGroup = {
              id: objects[0].groupId, // can't use estimateLineItemId, this provides consistent value whether insert or update
              drawingId: this.activeDrawing.id,
              estimateId: this.selectedEstimateId,
              measureType: null,
              estimateLineItemId: null,
              annotations: annotations
            }
            this.stateService.saveNonTakeoffAnnotations(annotationGroup);
          }
          else{
            const options = event.data.options;
            if (options.runEnded === false && options.isNew === false) {
              this.updateAnnotationGroup(event.data);
            }
          }



          break;

          /// DELETE NON-TAKEOFF ANNOTATIONS not implemented yet ///
          /// this code came from takeoff.component.ts onDataChanged, note comments there previously: ///

          // case 'delete':

          //   // deleteId is the id of the first item taken off
          //   // this is redundant -- takeoff tickshee is firing the delete -- in redux we get
          //   // double deleteTakeoff actions
          //   //not really redundant if delete action originates from the canvas
          //   // added new property to delete callback to indicate a need to delete from facade.
          //   if (event.data.hardDelete) {
          //     const deleteId = event.data.objects[0].groupId;
          //     this.takeoffFacade.deleteTakeoff(this.activeDrawing.id, deleteId);
          //   }
          //   break;

      }

    }
  }

  toggleManageWbsSlider(isOpened: boolean) {
    this.stateService.toggleManageWbsSlider(isOpened);
  }

  calculatePriceLaborTotal(event: PriceLaborQuantity) {
    this.priceAndLaborService
      .calculateTotalPriceLabor(event.price.price, event.labor.labor, event.quantity, event.priceLaborUnit)
      .subscribe((item) => {
        this.estimateLineItem.priceTotal =item.totalPrice;
        this.estimateLineItem.laborTotal =item.totalLabor;
        this.estimateLineItem ={...this.estimateLineItem};
      });
  }
}
