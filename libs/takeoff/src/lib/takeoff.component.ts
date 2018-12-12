import { takeWhile, withLatestFrom } from 'rxjs/operators';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { SettingsService } from './services/settings.service';
import notify from 'devextreme/ui/notify';
import { ToolsService, TOOL_CATEGORY, CanvasCommand, COMMAND, CANVAS_CALLBACK, TakeoffFacade, TakeoffViewModel, CanvasObject, AuditTrailRecord, EstimatesFacade } from '@hcworkspace/persist';
import { DrawingsFacade } from '@hcworkspace/drawings';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-takeoff',
  templateUrl: './takeoff.component.html',
  styleUrls: ['./takeoff.component.css']
})
export class TakeoffComponent implements OnInit, OnDestroy {

  alive = true;
  activeCommand: CanvasCommand = null;
  activeCommandId: string = null;
  pendingCommands: Observable<CanvasCommand[]> = null;
  activeToolId: string = null;
  activeModeId: string = null;
  activeUserSettings = null;
  appSettings = null;
  activeAnnotations = null;
  activeAuditTrail: AuditTrailRecord[] = null;
  drawings = null;
  activeDrawing = null;
  activeEstimate = null;
  saved = '';
  selectedObject = null;
  contextInfo = null;
  hoverInfo = null;
  notificationMessage = null;
  svgObjects = null;
  calculatedScale = null;


  styles = null;
  systems = null;
  scales = null;
  takeoffItems = null;

  displayContext = false;
  displaySelectedObjectBar = false;
  displayHoverPanel = false;
  displayNotificationPanel = false;
  TOOL_CATEGORY = TOOL_CATEGORY;
  showProperties = false;
  showTicksheet = true;
  editActiveScale = false;

  contextPosition = {
    position: 'absolute',
    top: '100px',
    left: '100px',
    height: 'inherit',
    overflow: 'visible'
  };

  selectedObjectPosition = {
    position: 'absolute',
    top: '100px',
    left: '100px',
    height: 'inherit',
    overflow: 'visible'
  };

  hoverPanelPosition = {
    position: 'absolute',
    top: '100px',
    left: '100px',
    height: 'inherit',
    overflow: 'visible'
  };

  notificationPanelPosition = {
    position: 'absolute',
    top: '55px',
    left: '40%',
    width: '450px'
  };

  tools: Array<CanvasCommand>;

  drawingSub: any;
  takeoffSub: any;
  takeoffSubTest: any;

  constructor(
    private settingsService: SettingsService,
    private toolsService: ToolsService,
    private takeoffFacade: TakeoffFacade,
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade) {}

  ngOnInit() {
    // All data is MOCKS for now, these will integrate with the state service in the library and call the correct services to get the data they need
    this.activeUserSettings = this.settingsService.getDefaultUserSettings(
      'UserId'
    );
    //this.drawings = this.drawingService.getMockDrawings();
    this.activeEstimate = this.estimatesFacade.selectedEstimates$
    this.drawingSub = this.drawingsFacade.selectedDrawings$.subscribe(
       selectedDrawing => {
         if(selectedDrawing){
           if(this.calculatedScale){
              this.calculatedScale = null;
              this.onCancelCalibrateScaleEvent();
           }
           this.editActiveScale = false;

          this.activeDrawing = selectedDrawing;
          this.takeoffFacade.drawingSelected();
          this.takeoffFacade.loadAll(selectedDrawing.id);
          //this.loadTakeoffsForDrawing(selectedDrawing);
          this.clearNotificationMessage();
        }
        else {
          this.takeoffFacade.drawingSelected();
          this.displayNotificationMessage('Select a drawing from the list to the left.');
        }
      }
     );

     this.takeoffSub = this.takeoffFacade.loaded$.pipe(takeWhile(() => this.alive), withLatestFrom(this.takeoffFacade.allTakeoff$))
     .subscribe(([isLoaded, allTakeoffData]) => {
       if (isLoaded) {
         this.activeAnnotations = null;
         this.activeAuditTrail = null;
         this.activeAnnotations = this.combineTakeoff(allTakeoffData);
         this.activeAuditTrail = this.combineAuditTrail(allTakeoffData);

       }
     });

     this.takeoffSubTest = this.takeoffFacade.allTakeoff$.pipe(takeWhile(()=> this.alive ))
     .subscribe((allTakeoff) =>{
       if(allTakeoff && allTakeoff.length >0){
       // this.activeAnnotations = null;
        this.activeAuditTrail = null;
       // this.activeAnnotations = this.combineTakeoff(allTakeoff);
        this.activeAuditTrail = this.combineAuditTrail(allTakeoff);
       }
        //console.log(allTakeoff);
     });


    this.pendingCommands = this.takeoffFacade.canvasCommands$;

    this.tools = this.toolsService.getTools('pro', false);
    this.appSettings = this.settingsService.getDefaultAppSettings();
    this.styles = this.settingsService.getDefaultStyles();
    this.systems = this.settingsService.getDefaultSystems();
   // this.scales = this.settingsService.getDefaultDrawingScales();
   //this.scales = this.drawingsFacade.allDrawingScales$;
    this.takeoffItems = this.settingsService.getDefaultTakeoffItems();
  }

  combineTakeoff(allTakeoffData: TakeoffViewModel[]) {
    const takeoffData = {objects: []};
    takeoffData.objects = [];
    for (const obj of allTakeoffData) {
      if(obj.primaryPayload && obj.primaryPayload.length > 0)
        takeoffData.objects = takeoffData.objects.concat(obj.primaryPayload);
    }
    return takeoffData;
  }

  combineAuditTrail(allTakeoffData: TakeoffViewModel[]){
    let combinedAuditTrail: AuditTrailRecord[] = [];
    combinedAuditTrail = [];
    for(const obj of allTakeoffData){
      if(obj.secondaryPayload){
        combinedAuditTrail.push(obj.secondaryPayload);
      }
    }
    return combinedAuditTrail;
  }

  toggleTicksheet() {
    this.showTicksheet = !this.showTicksheet;
  }

  onToolSelected(command: CanvasCommand) {
    this.activeToolId = command.id;
    this.setActiveCommand(command, 'run started');
  }

  svgObjectsEvent(command: CanvasCommand) {
    this.setActiveCommand(command, 'svg object extracted');
  }

  selectDrawingById(drawingId) {
    for (const drawing of this.drawings) {
      if (drawing.id === drawingId) {
        this.onDrawingSelected(drawing);
      }
    }
  }

  onDrawingSelected(event: any) {
    this.takeoffFacade.drawingSelected();
    this.activeAnnotations = null;
    this.activeAuditTrail = null;
    this.takeoffFacade.loadAll(event.id);
    this.activeDrawing = event;
  }

  // canvas component Output() event handlers
  onDataChanged(event: any) {

    if (event && event.action !== null) {
      switch (event.action) {
        case 'save':
          this.takeoffFacade.saveTakeoff(this.createTakeoffSaveObject(this.activeDrawing.id, event.data.objects), event.data.groupCount);
          // fix for broken link to ticksheet if initial takeoff
          if(this.activeAnnotations.objects !== null && this.activeAnnotations.objects.length === 0 ){
            this.takeoffFacade.drawingSelected();
            this.takeoffFacade.loadAll(this.activeDrawing.id);
          }
          this.clearNotificationMessage();

          if(this.activeCommandId){
            this.takeoffFacade.clearCanvasCommand(this.activeCommandId);
            this.activeCommandId = null;
          }

          break;
        case 'delete':
          notify('Object deleted event.', 'info', 1000);
          this.clearNotificationMessage();
          const deleteIds = event.data.objects.map(a => a.id);
          this.takeoffFacade.deleteAllTakeoffByIds(this.activeDrawing.id, deleteIds);
          break;
        default:
          console.log('Invalid data action');
      }
    }
  }

  createTakeoffSaveObject(drawingId, objects) : TakeoffViewModel {
    const objectGroupId = objects[0].groupId;
    const rawShapes = this.extractRawShape(objects);
    const objectToSave : TakeoffViewModel = {
      groupId: drawingId,
      itemId: objectGroupId,
      auditType: 'composite',
      primaryPayload: rawShapes,
      secondaryPayload: null //reducer will handle locating any existing records and update them
    };
    return objectToSave;
  }

  // updateSecondaryPayload(groupId, counts) {
  //   const auditTrailRecord = this.activeAuditTrail.find(x => x.itemId === groupId);
  //   if (auditTrailRecord) {
  //     auditTrailRecord.quantity = counts.countedLength ? counts.countedLength : counts.countedCount;
  //     const newRecord = Object.assign({}, auditTrailRecord);
  //     return newRecord;
  //   };
  //   return null;
  // }

  onTicksheetDataEvent(event: any) {

      const objectToSave: TakeoffViewModel = {
        groupId: this.activeDrawing.id,
        itemId: event.id,
        auditType: 'composite',
        primaryPayload: null,
        secondaryPayload: event
      };


    this.takeoffFacade.saveTakeoff(objectToSave, null);
  }

  setPrimaryPayload(itemId){
    const annotations = this.activeAnnotations.objects.find(x => x.groupId === itemId);
    const newRecord = Object.assign({}, annotations);
      return newRecord ? newRecord : null;
  }

  extractRawShape(objects){
    const rawShapes: CanvasObject[] = [];
    for (const obj of objects) {
        rawShapes.push(obj.rawShape);
      }
    return rawShapes;
  }

  onInputRequired(event: any) {}

  onNotifyUser(event: any) {
    switch (event.name) {
      case CANVAS_CALLBACK.openContextMenuCallBack:
        this.openContextMenu(event.data);
        break;
      case CANVAS_CALLBACK.closeContextMenuCallBack:
        this.closeContextMenu();
        break;
      case CANVAS_CALLBACK.toolChangedCallBack:
        this.handleToolChanged(event);
        break;
      case CANVAS_CALLBACK.objectsSelectedCallBack:
        this.openSelectedObjectBar(event.data);
        break;
      case CANVAS_CALLBACK.selectionClearedCallBack:
        this.closeSelectedObjectBar();
        break;
      case CANVAS_CALLBACK.continueRunCallBack:
        this.handleContinueRun(event);
        break;
      case CANVAS_CALLBACK.runContinuedSuccessfullyCallBack:
        this.handleRunContinuedSuccessfully();
        break;
      case CANVAS_CALLBACK.displayTooltipCallBack:
        this.toggleHoverPanel(event.data.tooltipInfo);
        break;
      case CANVAS_CALLBACK.linkedViewInitialPointPlaced:
        this.handleLinkedViewInitial(event);
        break;
      case CANVAS_CALLBACK.linkedViewSecondaryPointPlaced:
        this.handleLinkedViewSecondary(event);
        break;
      case CANVAS_CALLBACK.notifyActionPreventedCallBack:
        notify(event.data.message, 'error', 2000);
        break;
      case CANVAS_CALLBACK.cancelRunCallBack:
        this.clearNotificationMessage();
        notify('Run cancelled', 'info', 2000)
        break;
      case CANVAS_CALLBACK.presentCalibratedScaleCallBack:
        this.calculatedScale = event.data.calculatedScale;
        break;
      default:
        console.log('No handler for canvas notify callback: ' + event.name);
        break;
    }
  }

  onNotificationPanelEvent(event: any) {
    console.log('notification panel event occured');
  }

  onContextMenuEvent(event: any) {
    this.activeCommand = event;
  }

  onScaleChangedEvent(event: any) {
    this.activeDrawing.scale = event;
    const command = this.toolsService.buildSimpleCommand(
      COMMAND.setDrawingScale,
      event
    );
    this.activeCommand = command;
    this.drawingsFacade.editDrawingScale(this.activeDrawing.id, event, this.activeDrawing.scale);
    this.editActiveScale = false;
  }

  onCalibrateScaleEvent(event: any) {
    this.displayNotificationMessage('Click to draw two points of a known distance.');
    const command = this.toolsService.buildSimpleCommand(COMMAND.calibrateScaleMode, event);
    this.activeCommand = command;
  }

  onCancelCalibrateScaleEvent() {
    this.clearNotificationMessage();
    this.calculatedScale = null;
    const command = this.toolsService.buildSimpleCommand(COMMAND.cleanupCalibration, null);
    this.activeCommand = command;
    this.editActiveScale = false;
  }

  onCalibrateKnownLengthChangedEvent(event: any) {
    const command = this.toolsService.buildSimpleCommand(COMMAND.setCalibrateKnownLength, event);
    this.activeCommand = command;
  }

  // replace this with a proper event dispatcher,
  // it will need to handle any event coming out of the selected-object-bar and call the appropriate service
  onSelectedObjectEvent(event: any) {
    if (event.name) {
      notify('Search started: ' + event.name, 'info', 1000);
    }
    if (event.command !== null) {
      this.activeCommand = event;
    }
  }

  onTicksheetEvent(event: any) {
    this.setActiveCommand(event.command, event.message);
  }

  onHoverPanelEvent(id) {
    this.selectDrawingById(id);
  }

  private setActiveCommand(command, message) {
    this.activeCommand = command;
    if (message) {
      this.displayNotificationMessage(message);
    }
    if(command.id)
      this.activeCommandId = command.id;
  }

  private displayNotificationMessage(message) {
    this.displayNotificationPanel = true;
    this.notificationMessage = message;
  }

  private clearNotificationMessage() {
    this.displayNotificationPanel = false;
    this.notificationMessage = null;
  }

  // private createNewTakeoffArgs(event, style) {
  //   const args = {
  //     takeoffId: event.takeoffId
  //       ? event.takeoffId
  //       : this.toolsService.newGuid(),
  //     name: event.type === 'count' ? 'pointGroup' : 'connectedLine',
  //     isAddition: event.annotationGroupId ? true : false,
  //     takeoffItem: { itemId: event.itemId, itemName: event.itemName },
  //     hoverCursor: 'default',
  //     style: style
  //   };
  //   return args;
  // }

  // private createToolStyleArgs(event) {
  //   const args = {
  //     fill: event.systemColor,
  //     stroke: event.systemColor,
  //     vertexStroke: event.systemColor
  //   };
  //   return args;
  // }

  private handleToolChanged(event) {
    this.activeToolId = event.data.activeToolId;
  }

  private handleContinueRun(event) {
    if (event.data && event.data.runInfo) {
      const args = this.createContinueRunArgs(event.data.runInfo);
      const command = this.toolsService.buildSingleUseCommand(
        COMMAND.changeTool,
        args,
        { displayName: 'Continue Run', cssIcon: 'fa fa-link' }
      );
      this.tools.push(command);
      this.tools = [].concat(this.tools); // force angular change detection by changing array reference
      notify('Continue Run Started', 'info', 1000);
    }
  }

  private createContinueRunArgs(data) {
    const args = {
      name: data.groupType,
      groupId: data.groupId,
      takeoffId: data.takeoffId,
      takeoffItem: data.takeoffItem,
      continuedRun: true,
      runInfo: data,
      drawingCounts: data.drawingCount
    };
    return args;
  }

  private handleLinkedViewInitial(event) {
    if (event.data && event.data.point) {
      const args = this.createLinkedViewArgs(event.data);
      const command = this.toolsService.buildSingleUseCommand(
        COMMAND.changeTool,
        args,
        { displayName: 'Linked View', cssIcon: 'fa fa-link' }
      );
      this.tools.push(command);
      this.tools = [].concat(this.tools); // force angular change detection by changing array reference
      notify('Linked View Started', 'info', 1000);
    }
  }

  private createLinkedViewArgs(data) {
    const args = {
      name: 'linkedView',
      groupId: '',
      isAddition: false,
      point: data.point
    };
    return args;
  }

  private handleLinkedViewSecondary(data) {
    // todo make finished
    notify('Linked View Completed', 'info', 1000);
  }

  private handleRunContinuedSuccessfully() {
    this.tools.forEach((item, index) => {
      if (item.name === 'Continue Run') this.tools.splice(index, 1);
    });
    this.tools = [].concat(this.tools);
  }

  // display and position divs for interacting and displaying content from the canvas
  // these should be more intelligent and position the selected object bar roughly at the center and above the selected object
  // both the selected object bar and the context menu should account for canvas and window edges
  private openSelectedObjectBar(data) {
    this.displaySelectedObjectBar = false;
    if (data.clickPoint) {
      this.selectedObject = null;
      this.selectedObjectPosition.left = data.clickPoint.x - 300 + 'px';
      this.selectedObjectPosition.top = data.clickPoint.y - 150 + 'px';
      this.displaySelectedObjectBar = true;
      this.selectedObject = data;
    }
  }

  private closeSelectedObjectBar() {
    this.selectedObject = null;
    this.displaySelectedObjectBar = false;
  }

  private openContextMenu(event) {
    this.contextInfo = event.contextInfo;
    this.contextPosition.left = event.contextInfo.clickPoint.x + 'px';
    this.contextPosition.top = event.contextInfo.clickPoint.y + 'px';
    this.displayContext = true;
  }

  private closeContextMenu() {
    this.displayContext = false;
  }

  private toggleHoverPanel(event) {
    this.displayHoverPanel = event.display;
    if (event.display) {
      this.hoverInfo = event.object;
      this.hoverPanelPosition.left = event.coords.x + 'px';
      this.hoverPanelPosition.top = event.coords.y + 'px';
    } else {
      this.hoverInfo = null;
    }
  }

  ngOnDestroy() {
    this.drawingSub.unsubscribe();
    this.takeoffSub.unsubscribe();
    this.takeoffSubTest.unsubscribe();
    this.alive = false;
  }
}
