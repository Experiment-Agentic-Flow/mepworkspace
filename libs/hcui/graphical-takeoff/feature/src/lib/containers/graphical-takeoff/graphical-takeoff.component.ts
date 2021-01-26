import { Component, OnInit, ViewChild } from '@angular/core';
import { ToolsService } from '@hcworkspace/canvas';
import { CanvasCommand } from '@hcworkspace/data-models/estimate-models';
import { DrawingsDataAccessConfig, DrawingsFacade, Scale} from '@hcworkspace/hcui/drawings/data-access';
import { FileUploadedEvent, FileUploadErrorEvent, DrawingListModel} from '@hcworkspace/hcui/drawings/feature';
import { TakeoffToolbarComponent } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { StateService } from '../../application-services/state.service';
import { combineLatest, Observable } from 'rxjs';
import {  map, take, takeWhile} from 'rxjs/operators';
import * as _ from 'lodash';
import { TranslocoService } from '@ngneat/transloco';
import { DxPopupComponent } from 'devextreme-angular';
import { CanvasToolbarComponent } from '../../components/canvas-toolbar/canvas-toolbar.component';

@Component({
  selector: 'mep-graphical-takeoff',
  templateUrl: './graphical-takeoff.component.html',
  styleUrls: ['./graphical-takeoff.component.scss']
})
export class GraphicalTakeoffComponent implements OnInit {
  
  @ViewChild('takeofftoolbar') toolbar: TakeoffToolbarComponent;
  @ViewChild('deleteDialog') dxPopup: DxPopupComponent;
  @ViewChild('canvasToolbar') canvasToolbar: CanvasToolbarComponent;

  activeBottomPanel: string;
  activeCommand: CanvasCommand = null;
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
  drawingToDelete = null;
  editActiveScale = false;
  editRotation = false;
  isBottomPanelOpen = false;
  isScaleSet = false;
  isMetric = false;
  runActive$ = this.stateService.runActive$;
  scales$: Observable<Scale[]>;
  activeDrawing$: Observable<any>;

  tools: Array<CanvasCommand>;

  tabs = [{
    name: "tab1",
    selected: true
  }];

  appSettings = null;
  styles = null;
  selectedEstimateId = null;
  userId = null;

  get headers$(): Observable<{ Authorization: string }> {
    return this.stateService.accessToken$.pipe(map(token => ({ Authorization: `Bearer ${token}` })));
  }
  get uploadUrl() { return `${this.config.drawingsConvertURI}/convert` }

  constructor(private toolsService: ToolsService,
              public stateService: StateService,
              private drawingsFacade: DrawingsFacade,
              private translocoService: TranslocoService,
              private config: DrawingsDataAccessConfig
  ){

    this.scales$ = stateService.allScales$;
    this.tools = this.toolsService.getCanvasTools('pro', false);
    this.activeDrawing$ = this.stateService.selectedDrawing$;
  }

  ngOnInit(){
    this.streamSelectedDrawing();

    this.scales$.pipe(take(1)).subscribe(data => {
      this.isMetric = data[0]?.drawingUoM.isMetric;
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

    // Drawing select populate
    this.drawings$ = combineLatest([this.stateService.selectedDrawing$, this.stateService.allDrawings$]).pipe(
        map(([selectedDrawing, allDrawings]) => {
          if (allDrawings && allDrawings.length > 0) {
            allDrawings = allDrawings.sort((a, b) => a.order > b.order ? 1 : a.order < b.order ? -1 : 0);
            if (!selectedDrawing) { this.stateService.selectDrawing(allDrawings[0].id); }
          }
          else { allDrawings = []; }

          return allDrawings;
        }));

    // Maybe move this later? In old takeoff.component.ts this is in it's own little wrapper function
    // This is required (!!) by the canvas library in order to load the drawing
    this.stateService.canvasMetrics$.pipe(takeWhile(() => this.alive)).subscribe(data => {
      this.activeAnnotations = _.cloneDeep(data);
    });

    this.stateService.selectedEstimateId$.pipe(takeWhile(() => this.alive)).subscribe(estimateId => this.selectedEstimateId = estimateId);
    this.stateService.userId$.pipe(takeWhile(() => this.alive)).subscribe(userId => this.userId = userId);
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
  onCalibrateClicked = ($event) => {
    this.isCalibratePaneVisible = true;
  }

  onCalibrateCancel() {
    this.isCalibratePaneVisible = false;
    setTimeout(() => {
      this.canvasToolbar.openScaleSelector();
    }, 5)
  }

  onCalibrateComplete() {
    this.isCalibratePaneVisible = false;
    //handle logic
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
}
