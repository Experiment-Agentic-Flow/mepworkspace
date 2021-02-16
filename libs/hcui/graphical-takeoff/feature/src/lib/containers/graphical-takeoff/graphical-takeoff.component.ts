import { Component, OnInit, ViewChild } from '@angular/core';
import { ToolsService } from '@hcworkspace/canvas';
import {
  CanvasCommand,
  CANVAS_CALLBACK,
  COMMAND,
  EstimateLineItem,
  CanvasObject
} from '@hcworkspace/data-models/estimate-models';
import { DrawingsDataAccessConfig, DrawingsFacade, Scale} from '@hcworkspace/hcui/drawings/data-access';
import { FileUploadedEvent, FileUploadErrorEvent, DrawingListModel} from '@hcworkspace/hcui/drawings/feature';
import { TakeoffToolbarComponent } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { StateService } from '../../application-services/state.service';
import { BehaviorSubject, combineLatest, Observable } from 'rxjs';
import {  map, take, takeWhile} from 'rxjs/operators';
import * as _ from 'lodash';
import { TranslocoService } from '@ngneat/transloco';
import { DxPopupComponent } from 'devextreme-angular';
import { CanvasToolbarComponent } from '../../components/canvas-toolbar/canvas-toolbar.component';
import { CalibrateDrawingPaneComponent } from '../../components/calibrate-drawing-pane/calibrate-drawing-pane.component';
import { Guid } from 'guid-typescript';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';

@Component({
  selector: 'mep-graphical-takeoff',
  templateUrl: './graphical-takeoff.component.html',
  styleUrls: ['./graphical-takeoff.component.scss']
})
export class GraphicalTakeoffComponent implements OnInit {

  @ViewChild('takeofftoolbar') toolbar: TakeoffToolbarComponent;
  @ViewChild('deleteDialog') dxPopup: DxPopupComponent;
  @ViewChild('canvasToolbar') canvasToolbar: CanvasToolbarComponent;
  @ViewChild('calibratePane') calibratePane: CalibrateDrawingPaneComponent;

  activeBottomPanel: string;
  activeCommand: CanvasCommand = null;
  activeCommand$: Observable<CanvasCommand>;
  activeCommandId: string = null;
  activeDrawing = null;
  activeScale = null;
  activeUserSettings = null;
  activeAnnotations = null;
  alive = true;
  allTakeoffs$ = this.stateService.allTakeoff$;
  auditTrail$ = this.stateService.auditTrail$;

  isDeleteDialogVisible = false;
  isRemoveDialogVisible = false;
  isCalibratePaneVisible = false;

  calculatedScale = null;
  currentRotation = 0;
  defaultTakeoffToolbarActiveItem = '';
  drawings$: Observable<any>;
  drawingsAndConversions$: Observable<any>;
  drawingToDelete = null;
  editActiveScale = false;
  editRotation = false;
  isBottomPanelOpen = false;
  isScaleSet = false;
  isMetric = false;
  isCalibrateCanvasClicked = false;
  isCalibrationSet = false;
  runActive$ = this.stateService.runActive$;
  scales$: Observable<Scale[]>;
  activeDrawing$: Observable<any>;
  drawingSearchText:  BehaviorSubject<string> = new BehaviorSubject("");
  drawingSearchText$ = this.drawingSearchText.asObservable();

  tools: Array<CanvasCommand>;

  knownLength = {
    value: 0,
    uom: {
      id: '57868145abcf3357ba547073',
      name: 'Feet',
      abbreviation: 'ft',
      isMetric: false
    }
  };

  tabs = [{
    name: "tab1",
    selected: true
  }];

  appSettings = null;
  styles = null;
  selectedEstimateId = null;
  userId = null;

  estimateLineItem: EstimateLineItem;
  //********************************
  activeRun: any;
  notificationMessage = null;
  displayNotificationPanel = false;
  contextInfo = null;
  displayContext = false;
  displayHoverPanel = false;
  contextPosition = {
    position: 'absolute',
    top: '100px',
    left: '100px',
    height: 'inherit',
    overflow: 'visible'
  };
  loading = false;
  hoverInfo = null;
  hoverPanelPosition = {
    position: 'absolute',
    top: '100px',
    left: '100px',
    height: 'inherit',
    overflow: 'visible'
  };
  selectedObject = null;
  displaySelectedObjectBar = false;
  selectedObjectPosition = {
    position: 'absolute',
    top: '100px',
    left: '100px',
    height: 'inherit',
    overflow: 'visible'
  };
  isEUContent: boolean;
  runValid$ = this.stateService.runValid$;
  pendingCommands;
  systems;
  takeoffItems;
  keybindings;
  //**********************************************

  get headers$(): Observable<{ Authorization: string }> {
    return this.stateService.accessToken$.pipe(map(token => ({ Authorization: `Bearer ${token}` })));
  }
  get uploadUrl() { return `${this.config.drawingsConvertURI}/convert` }

  viewType$ = this.stateService.contentViewType$;
  currencySymbol$ = this.stateService.currencySymbol$;
  isSliderOpened$ = this.estimateTakeoffFacade.isAddTakeoffItemSliderOpened$;
  selectedEstimateLineItem$ = this.estimateTakeoffFacade.getSelectedEstimateLineItem$;
  currentLineItemQuantity$ = this.stateService.currentLineItemQuantity$;

  constructor(private toolsService: ToolsService,
              public stateService: StateService,
              private drawingsFacade: DrawingsFacade,
              private translocoService: TranslocoService,
              private config: DrawingsDataAccessConfig,
              private contentSearchService: ContentSearchService,
              private estimateLineItemService: EstimateLineItemService,
              private estimateTakeoffFacade: EstimateTakeoffFacade
  ){

    this.scales$ = stateService.allScales$;
    this.tools = this.toolsService.getCanvasTools('pro', false);
    this.activeDrawing$ = this.stateService.selectedDrawing$;
    this.activeCommand$ = this.stateService.activeCommand$;

    this.streamSelectedDrawing();
    this.streamPendingCanvasCommand();
    this.streamActiveCanvasCommand();
  }

  ngOnInit(){

    this.scales$.pipe(take(1)).subscribe(data => {
      this.isMetric = data[0]?.drawingUoM.isMetric;
      this.knownLength.uom = data[0]?.drawingUoM;
    });

    this.stateService.activeDrawingScale$.pipe(takeWhile(() => this.alive)).subscribe(data => {
      if(data) {
        this.isScaleSet = true;
      }
    });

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
          if ( searchText === "" ) {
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
            sortedFiltered.splice(ndIndex+1, 1);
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
    this.drawingsAndConversions$ = combineLatest([this.stateService.allDrawings$, this.stateService.convertingDrawings$]).pipe(
      map(([allDrawings, convertingDrawings]) => {
        allDrawings = allDrawings && allDrawings.length > 0 ? allDrawings : [];
        return [...allDrawings.filter((d) => d.isDigitalDrawing), ...convertingDrawings];
      })
    );

    // Maybe move this later? In old takeoff.component.ts this is in it's own little wrapper function
    // This is required (!!) by the canvas library in order to load the drawing
    this.stateService.canvasMetrics$.pipe(takeWhile(() => this.alive)).subscribe(data => {
      this.activeAnnotations = _.cloneDeep(data);
    });

    this.stateService.selectedEstimateId$.pipe(takeWhile(() => this.alive)).subscribe(estimateId => this.selectedEstimateId = estimateId);
    this.stateService.userId$.pipe(takeWhile(() => this.alive)).subscribe(userId => this.userId = userId);

    // Hook up adding items from search
    combineLatest([this.stateService.selectedEstimateId$, this.contentSearchService.events.searchItemAdded$])
      .pipe(takeWhile(() => this.alive))
      .subscribe(([selectedEstimateId, addedItem]) => {
        this.estimateLineItemService.createEstimateLineItemFromCatalog(
          addedItem.data.id,
          addedItem.providerKey,
          selectedEstimateId
        );
      });

      this.selectedEstimateLineItem$.pipe(takeWhile(() => this.alive)).subscribe((selectedItem) => {
        if (selectedItem) {
          this.estimateLineItem = selectedItem;
          this.estimateTakeoffFacade.toggleAddTakeoffItemSlider(true);
        }
        console.log('selectedEstimateLineItem$:',selectedItem);
        //Dispatch an action to create a new Annotation object
        this.stateService.createAnnotationGroup({drawingId: this.activeDrawing.id, estimateId: this.selectedEstimateId });
      });

    this.currentLineItemQuantity$.subscribe(quantity => {
      console.log(quantity);
      if (this.estimateLineItem){
        this.estimateLineItem.quantity = quantity;
      }

    });

  }

  processActiveCommand(command){
    if (command?.instructions) {
      this.displayNotificationMessage(command.instructions);
    }
    this.activeCommandId = command?.id;
    this.activeCommand = command;

  }

  displayNotificationMessage(message) {
    this.displayNotificationPanel = true;
    this.notificationMessage = message;
  }

  clearNotificationMessage() {
    this.displayNotificationPanel = false;
    this.notificationMessage = null;
  }

  streamActiveCanvasCommand() {
    console.log('Subscribing to activeCommand$...');
    this.activeCommand$.subscribe(command => {
      console.log('Active Command: ', command);
      if ((command && !this.activeCommandId) || (command && command.executeImmediately)) {
        this.processActiveCommand(command);
      }
    });
  }

  private streamPendingCanvasCommand() {
    this.stateService.canvasCommands$.pipe(takeWhile(() => this.alive)).subscribe(commands => {
      this.pendingCommands = commands;
    });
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
      case CANVAS_CALLBACK.getCurrentRunCallBack:
        if (this.activeCommand) {
          this.activeRun = event.data.currentRun;
          const count = this.countRun(event.data.currentRun);
          console.log(event.data, 'count = ', count);
          const rawShapes = this.extractRawShape(this.activeRun);

          //Dispatch an action to update the current 'Annotation' object
          this.stateService.updateCurrentAnnotationGroup(rawShapes)
        }
        break;
    }
  }
  extractRawShape(objects) {
    const rawShapes: CanvasObject[] = [];
    for (const obj of objects) {
      rawShapes.push(JSON.parse(obj.rawShape));
    }
    //for every click rawShapes returns all the shapes in the group
    console.log(rawShapes)
    return rawShapes;
  }

  countRun(currentRun: any) {
    let count = 0;
    let length = 0;
    currentRun.forEach(element => {
      if (element.counted) {
        count++;
        if (element.length) {
          length += element.length;
        }
      }
    });
    return length > 0 ? length : count;
  }

  clearActiveCommand(commandId) {
    this.activeCommandId = null;
    this.activeCommand = null;
  }

  //drawing select related
  // NOTE: This will need some more logic, take a look at old takeoff.component.ts function of the same name.
  private streamSelectedDrawing() {
    this.stateService.selectedDrawing$.pipe(takeWhile(() => this.alive)).subscribe(selectedDrawing => {

      if(selectedDrawing){
        // These two lines are required (!!) by the canvas library in order to correctly load the drawing
        this.stateService.unloadTakeoff();
        this.stateService.loadAll(selectedDrawing.id);

        this.activeDrawing = selectedDrawing; //triggers canvas load of drawing
      }
    });
  }

  deleteDrawing(drawing: DrawingListModel) {
    this.drawingsFacade.deleteDrawing(drawing.id);
    this.isDeleteDialogVisible = false;
    this.drawingToDelete = null;
  }

  async onDeleteDrawing(drawing: DrawingListModel) {
    const canDeleteDrawing = await this.stateService.canDeleteDrawing(drawing.id).pipe(
      take(1),
    ).toPromise();

    if(canDeleteDrawing) {
      this.isDeleteDialogVisible = true;
      this.isRemoveDialogVisible = false;
      this.drawingToDelete = drawing;
    }
    else {
      this.isRemoveDialogVisible = true;
      this.isDeleteDialogVisible = false;
    }
  }

  onDeleteDialogHidden($event) {
    this.isDeleteDialogVisible = false;
  }

  onRemoveDialogHidden($event) {
    this.isRemoveDialogVisible = false;
  }

  //canvas toolbar related
  onScaleChanged = (selectedScale) => {
    this.stateService.setScale(selectedScale, this.activeDrawing);
    this.isScaleSet = true;
  }

  onselectedDrawingChanged = (selectedDrawing) => {
    this.stateService.selectDrawing(selectedDrawing.id);
  }

  setActiveCommand(command: CanvasCommand){
    if (!command) {
      return;
    }


    if (command.executeImmediately) {
      this.activeCommand = command;
    } else {
      this.stateService.addCanvasCommand(command);
    }
  }

  onToolSelected(command: CanvasCommand){
    this.setActiveCommand(command);
  }

  onRotationChangedEvent(event){
    this.currentRotation = this.activeDrawing.rotation;
  }

  //Calibration related
  canvasClickHandler = () => {
    if(!this.isCalibrateCanvasClicked) {
      this.isCalibrateCanvasClicked = true;
    }
    else {
      this.isCalibrationSet = true;
      setTimeout(() => {
        const inputElement = document.getElementById("paneInput");
        inputElement.focus();
      }, 5);
    }
  }

  setCalibrationEnabled() {
    const canvas = document.getElementsByClassName('upper-canvas')[0];
    canvas.classList.add("canvas-calibrate");
    canvas.addEventListener('click', this.canvasClickHandler);
  }

  setCalibrationDisabled() {
    this.isCalibrationSet = false;
    const canvas = document.getElementsByClassName("upper-canvas")[0];
    canvas.removeEventListener('click', this.canvasClickHandler);
    this.isCalibrateCanvasClicked = false;
    canvas.classList.remove("canvas-calibrate");
  }

  onCalibrateClicked = ($event) => {
    this.setCalibrationEnabled();
    this.isCalibratePaneVisible = true;
    this.onCalibrateScaleEvent($event);
  }

  onCalibrateCancel() {
    this.isCalibratePaneVisible = false;
    this.onCancelCalibrateScaleEvent();
    setTimeout(() => {
      this.canvasToolbar.openScaleSelector();
    }, 5)
  }

  onCalibrateInputChanged = ($event) => {
    this.knownLength.value = $event;
    this.onCalibrateKnownLengthChangedEvent(this.knownLength);
  }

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
      blocking: false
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
      blocking: false
    });
    this.setActiveCommand(command);
  }

  onCalibrateKnownLengthChangedEvent(event: any) {
    const command = this.toolsService.buildSimpleCommand(COMMAND.setCalibrateKnownLength, event, {
      displayName: 'set Scale',
      cssIcon: 'far fa-meh',
      executeImmediately: true,
      blocking: false
    });
    this.setActiveCommand(command);
  }
  //---------------------------------------------------------

  //Takeoff toolbar related
  onTakeOffToolbarSearch(){
    this.setActiveBottomPanel('search');
  }

  onTakeOffToolbarAddCustomItem(){
    this.setActiveBottomPanel('addCustomItem');
  }

  onTakeOffToolbarAuditTrail(){
    this.setActiveBottomPanel('auditTrail');
  }

  setActiveBottomPanel(panel: string){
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

  closeActiveBottomPanel(){
    this.isBottomPanelOpen = false;
    this.toolbar.resetActiveElement();
  }

  ngOnDestroy(): void {
    this.alive = false;
  }

  onDrawingUploadComplete(event: FileUploadedEvent<{ convertId: string }>) {
    this.stateService.convertDrawing(event.response.convertId, event.file.name, this.selectedEstimateId, this.userId);
  }

  onDrawingUploadFailed(event: FileUploadErrorEvent) {
    if (event.httpStatus === 401) {
      this.stateService.clearSession();
    }
  }

  onCancelForm() {
    this.estimateTakeoffFacade.toggleAddTakeoffItemSlider(false);
    this.estimateTakeoffFacade.resetSelectedEstimateLineItem();
    this.stateService.runCancelled() //Todo: This should be removed when old takeoff is retired.
  }

  onDrawingSearchChanged(searchText: string) {
    this.drawingSearchText.next(searchText);
  }
}
