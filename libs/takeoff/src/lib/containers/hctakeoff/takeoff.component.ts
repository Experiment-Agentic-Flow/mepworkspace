import { takeWhile } from 'rxjs/operators';
import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { SettingsService } from '../../services/settings.service';
import notify from 'devextreme/ui/notify';
import { Router } from '@angular/router';
import {
  ToolsService,
  TOOL_CATEGORY,
  CanvasCommand,
  COMMAND,
  CANVAS_CALLBACK,
  TakeoffFacade,
  TakeoffViewModel,
  CanvasObject,
  AuditTrailRecord,
  CanvasCommandRequest
} from '@hcworkspace/persist';
import { DrawingsFacade, Scale } from '@hcworkspace/drawings';
import { ContentDataService } from '@hcworkspace/content-data';
import * as _ from 'lodash';
import { watch } from 'rxjs-watcher';
@Component({
  selector: 'mep-takeoff',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './takeoff.component.html',
  styleUrls: ['./takeoff.component.scss']
})

//devnote: this component is in play only when the canvas is present
export class TakeoffComponent implements OnInit, OnDestroy {
  alive = true;
  activeCommand: CanvasCommand = null;
  activeCommandId: string = null;
  pendingCommands: CanvasCommand[] = null;
  activeToolId: string = null;
  activeModeId: string = null;
  activeUserSettings = null;
  appSettings = null;
  activeAnnotations = null;
  activeAuditTrail: AuditTrailRecord[] = null;
  drawings = null;
  activeDrawing = null;
  activeScale = null;
  saved = '';
  selectedObject = null;
  contextInfo = null;
  hoverInfo = null;
  notificationMessage = null;
  svgObjects = null;
  calculatedScale = null;
  loading = false;
  autoRunCommands = true; //execute next pending command automatically. set to false for click driven method.
  styles = null;
  systems = null;
  scales = null;
  takeoffItems = null;
  keybindings = null;
  sortDate = new Date(1970, 0, 1, 0, 0, 0, 0);
  displayContext = false;
  displaySelectedObjectBar = false;
  displayHoverPanel = false;
  displayNotificationPanel = false;
  TOOL_CATEGORY = TOOL_CATEGORY;
  showProperties = false;
  editActiveScale = false;
  editRotation = false;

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
  scaleChangedReload = false;
  activeScaleSub: any;
  activeRun: any;
  currentRotation = 0;
  auditTrail$ = this.takeoffFacade.auditTrail$;
  canvasMetrics$ = this.takeoffFacade.canvasMetrics$;

  showTakeoffInstructions$ = this.contentDataService.showTakeoffInstructions$();
  showScaleInstructions$ = this.contentDataService.showScaleInstructions$(true);

  collapseVisible = true;
  objectToSave: TakeoffViewModel;
  constructor(
    private settingsService: SettingsService,
    private toolsService: ToolsService,
    private takeoffFacade: TakeoffFacade,
    private drawingsFacade: DrawingsFacade,
    private router: Router,
    private contentDataService: ContentDataService
  ) { }

  ngOnInit() {
    // active user settings is still mocked
    this.activeUserSettings = this.settingsService.getDefaultUserSettings('UserId');
    this.keybindings = this.activeUserSettings.keybindings;

    this.streamSelectedDrawing();
    this.streamActiveScale();
    this.streamAuditTrial();
    this.streamCanvas();
    this.streamPendingCanvasCommand();
    this.streamActiveCanvasCommand();

    this.tools = this.toolsService.getTools('pro', false);
    this.appSettings = this.settingsService.getDefaultAppSettings();
    this.styles = this.settingsService.getDefaultStyles();
    this.systems = this.settingsService.getDefaultSystems();
    this.takeoffItems = this.settingsService.getDefaultTakeoffItems();
  }

  private streamActiveScale() {
    this.drawingsFacade.activeDrawingScale$.subscribe(activeScale => {
      if ((activeScale && !this.activeScale) ||
        (activeScale && this.activeScale && this.activeScale.id !== activeScale.id)) {
        this.setScale(activeScale);
      }
      else if (activeScale === undefined || activeScale === null) {
        const defaultScale = {
          id: 'defaultscale',
          identifier: {},
          name: 'No Scale',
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
        this.setScale(defaultScale);
      }
    });
  }

  private streamActiveCanvasCommand() {
    this.takeoffFacade.activeCommand$.pipe(takeWhile(() => this.alive)).subscribe(command => {
      if ((command && !this.activeCommandId) || (command && command.executeImmediately)) {
        this.processActiveCommand(command);
      }
    });
  }

  private streamPendingCanvasCommand() {
    this.takeoffFacade.canvasCommands$.pipe(takeWhile(() => this.alive)).subscribe(commands => {
      this.pendingCommands = commands;
    });
  }

  private streamSelectedDrawing() {
    this.drawingsFacade.selectedDrawing$.pipe(takeWhile(() => this.alive)).subscribe(selectedDrawing => {
      if (selectedDrawing) {
        if (this.calculatedScale) {
          this.calculatedScale = null;
          this.onCancelCalibrateScaleEvent();
        }
        this.editActiveScale = false;
        if (!this.activeDrawing) {
          this.takeoffFacade.unloadTakeoff();
          this.takeoffFacade.loadAll(selectedDrawing.id);
        }
        else if (this.activeDrawing.id !== selectedDrawing.id) {
          //if the same drawing is reloaded dont reload annotations, only affects scale change, need a better way to orchestrate these
          this.takeoffFacade.unloadTakeoff();
          this.takeoffFacade.loadAll(selectedDrawing.id);
          this.editRotation = false;
        }
        this.activeDrawing = selectedDrawing; //triggers canvas load of drawing
        this.activeCommandId = null;
        this.clearNotificationMessage();
      }
      else {
        this.takeoffFacade.unloadTakeoff();
        this.displayNotificationMessage('Select a drawing from the list to the left.');
      }
    });
  }

  private streamCanvas() {
    this.takeoffFacade.canvasMetrics$.pipe(watch('takeoffSmartContainerCanvasMetrics', 5000), takeWhile(() => this.alive))
      .subscribe(data => {
        this.activeAnnotations = _.cloneDeep(data);
      });
  }

  //devnote: this is the ticksheet grid datasource
  private streamAuditTrial() {
    this.takeoffFacade.auditTrail$.pipe(watch('takeoffSmartContainerAuditTrail', 5000), takeWhile(() => this.alive))
      .subscribe(data => {
        this.activeAuditTrail = _.cloneDeep(data);
      });
  }

  onToolSelected(command: CanvasCommand) {
    this.setActiveCommand(command, null);
  }

  onTicksheetLoadingEvent(loadingState) {
    this.loading = loadingState;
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
    //devnote:when we change a drawing..we do this so default view is expanded/full view
    this.expandPanel();
    // this.takeoffFacade.unloadTakeoff();
    this.activeAnnotations = null;
    this.activeAuditTrail = null;
    //  this.takeoffFacade.loadAll(event.id);
    this.activeDrawing = event;
  }

  // canvas component Output() event handlers
  onDataChanged(event: any) {
    if (event && event.action !== null) {
      if (this.activeCommandId) {
        this.clearActiveCommand(this.activeCommandId);
      }

      switch (event.action) {
        case 'save':
          this.takeoffFacade.saveTakeoff(
            this.createTakeoffSaveObject(this.activeDrawing.id, event.data.objects, event),
            event.data.groupCount
          );

          this.clearNotificationMessage();
          break;
        case 'delete':
          //notify('Object deleted event.', 'success', 1000);
          //this.clearNotificationMessage();
          // deleteId is the id of the first item taken off
          const deleteId = event.data.objects[0].groupId;
          this.takeoffFacade.deleteTakeoff(this.activeDrawing.id, deleteId);
          break;
        default:
          console.log('Invalid data action');
      }
    }
  }

  createTakeoffSaveObject(drawingId, objects, event): TakeoffViewModel {
    //devnote: set the quantity on the audittrail record since canvas changes haven't filled it in yet
    this.objectToSave.secondaryPayload.quantity = parseFloat(event.data.groupCount.countedLength === 0 ? this.roundTo(event.data.groupCount.countedCount, 2) : this.roundTo(event.data.groupCount.countedLength, 2));

    const objectGroupId = objects[0].groupId;
    const rawShapes = this.extractRawShape(objects);
    this.objectToSave = {
      groupId: drawingId,
      itemId: objectGroupId,
      auditType: 'composite',
      primaryPayload: rawShapes,
      secondaryPayload: this.objectToSave.secondaryPayload
    };
    return this.objectToSave;
  }

  roundTo(n, digits) {
    let negative = false;
    if (!digits) {
      digits = 0;
    }
    if (n < 0) {
      negative = true;
      n = n * -1;
    }
    const multiplicator = Math.pow(10, digits);
    n = parseFloat((n * multiplicator).toFixed(11));
    n = (Math.round(n) / multiplicator).toFixed(digits);
    if (negative) {
      n = (n * -1).toFixed(digits);
    }
    return n;
  }

  onTicksheetDataEvent(event: any) {
    this.objectToSave = {
      groupId: this.activeDrawing.id,
      itemId: event.id,
      auditType: 'composite',
      primaryPayload: null,
      secondaryPayload: event
    };
    this.objectToSave.secondaryPayload.drawingName = this.activeDrawing.name;

    if (this.compareDate(event.sortOrder, this.sortDate) !== 0)
      if (event.quantity !== 0 || event.userQuantityEdit) {
        this.takeoffFacade.saveTakeoff(this.objectToSave, null);
      }
  }


  compareDate(date1: Date, date2: Date) {
    // With Date object we can compare dates them using the >, <, <= or >=.
    // The ==, !=, ===, and !== operators require to use date.getTime(),
    // so we need to create a new instance of Date with 'new Date()'
    let d1 = new Date(date1); let d2 = new Date(date2);

    // Check if the dates are equal
    let same = d1.getTime() === d2.getTime();
    if (same) return 0;

    // Check if the first is greater than second
    if (d1 > d2) return 1;

    // Check if the first is less than second
    if (d1 < d2) return -1;
  }

  setPrimaryPayload(itemId) {
    const annotations = this.activeAnnotations.objects.find(x => x.groupId === itemId);
    const newRecord = Object.assign({}, annotations);
    return newRecord ? newRecord : null;
  }

  extractRawShape(objects) {
    const rawShapes: CanvasObject[] = [];
    for (const obj of objects) {
      rawShapes.push(JSON.parse(obj.rawShape));
    }
    return rawShapes;
  }
  //placeholder for future input needed events
  onInputRequired(event: any) { }

  onNotifyUser(event: any) {
    if (!event) return;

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
        this.loading = false;
        console.log('loading ended');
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
        if (this.activeCommandId) {
          this.clearActiveCommand(this.activeCommandId);
        }
        if (event.data.groupId) {
          this.takeoffFacade.deleteTakeoff(this.activeDrawing.id, event.data.groupId);
        }
        this.clearNotificationMessage();
        console.log('Run cancelled');
        //notify('Run cancelled', 'info', 2000);
        break;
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
      case CANVAS_CALLBACK.startLoadScreenCallBack:
        this.loading = true;
        console.log('loading started');
        break;
      case CANVAS_CALLBACK.completeLoadScreenCallBack:
        this.loading = false;
        console.log('loading ended');
        break;
      case CANVAS_CALLBACK.getCurrentRunCallBack:
        this.activeRun = event.data.currentRun;
        break;
      default:
        console.log('No handler for canvas notify callback: ' + event.name);
        break;
    }
  }

  onNotificationPanelEvent(event: any) {
    console.log('notification panel event occured');
  }

  setScale(scale: Scale) {
    this.activeScale = scale;
    const command = this.toolsService.buildSimpleCommand(COMMAND.setDrawingScale, scale, {
      displayName: 'set Scale',
      cssIcon: 'far fa-meh',
      executeImmediately: true,
      blocking: false
    });
    this.setActiveCommand(command, null);
  }

  onScaleChangedEvent(event: any) {
    this.takeoffFacade.unloadTakeoff();
    this.takeoffFacade.changeScale(this.activeDrawing.id, event); //change scale on the backend
    this.editActiveScale = false;
    this.scaleChangedReload = true;
  }

  onCalibrateScaleEvent(event: any) {
    this.displayNotificationMessage('Click to draw two points of a known distance.');
    const command = this.toolsService.buildSimpleCommand(COMMAND.calibrateScaleMode, event, {
      displayName: 'set Scale',
      cssIcon: 'far fa-meh',
      executeImmediately: true,
      blocking: false
    });
    this.setActiveCommand(command, null);
  }

  onCancelCalibrateScaleEvent() {
    this.clearNotificationMessage();
    this.calculatedScale = null;
    const command = this.toolsService.buildSimpleCommand(COMMAND.cleanupCalibration, null, {
      displayName: 'set Scale',
      cssIcon: 'far fa-meh',
      executeImmediately: true,
      blocking: false
    });
    this.setActiveCommand(command, null);
    this.editActiveScale = false;
  }

  onCalibrateKnownLengthChangedEvent(event: any) {
    const command = this.toolsService.buildSimpleCommand(COMMAND.setCalibrateKnownLength, event, {
      displayName: 'set Scale',
      cssIcon: 'far fa-meh',
      executeImmediately: true,
      blocking: false
    });
    this.setActiveCommand(command, null);
  }

  // replace this with a proper event dispatcher,
  // it will need to handle any event coming out of the selected-object-bar and call the appropriate service
  onSelectedObjectEvent(event: any) {
    if (event.name) {
      notify('Search started: ' + event.name, 'info', 1000);
    }
    if (event.command !== null) {
      this.setActiveCommand(event, 'selected object event');
    }
  }

  onContextMenuEvent(request: CanvasCommandRequest) {
    this.processCommandRequest(request);
  }

  onTicksheetCanvasEvent(request: CanvasCommandRequest) {
    this.processCommandRequest(request);
  }

  onHoverPanelEvent(id) {
    this.selectDrawingById(id);
  }

  onRotationChangedEvent(event) {
    this.currentRotation = this.activeDrawing.rotation;
  }

  processCommandRequest(request: CanvasCommandRequest) {
    let command = null;

    switch (request.command) {
      case COMMAND.startRun:
        command = this.toolsService.buildAddTakeoffCommand(request.commandArgs);
        break;
      case COMMAND.endRun:
        command = this.toolsService.buildEndTakeoffCommand();
        break;
      case COMMAND.cancelRun:
        command = this.toolsService.buildCancelTakeoffCommand();
        break;
      case COMMAND.deleteByTakeoffId:
        command = this.toolsService.buildDeleteTakeoffCommand(request.commandArgs);
        break;
      default:
        console.log('No handler for ticksheet canvas event' + request.command);
        break;
    }

    if (command)
      this.setActiveCommand(command, request.message);

  }

  setActiveCommand(command: CanvasCommand, message) {
    if (message) command.instructions = message;
    if (command.executeImmediately) {
      this.activeCommand = command;
    } else {
      this.takeoffFacade.addCanvasCommand(command);
    }
  }

  processActiveCommand(command) {
    if (command.instructions) {
      this.displayNotificationMessage(command.instructions);
    }
    this.activeCommandId = command.id;
    this.activeCommand = command;
  }

  clearActiveCommand(commandId) {
    this.activeCommandId = null;
    this.activeCommand = null;
    this.takeoffFacade.clearCanvasCommand(commandId);
  }

  displayNotificationMessage(message) {
    this.displayNotificationPanel = true;
    this.notificationMessage = message;
  }

  clearNotificationMessage() {
    this.displayNotificationPanel = false;
    this.notificationMessage = null;
  }

  handleToolChanged(event) {

  }

  handleContinueRun(event) {
    if (event.data && event.data.runInfo) {
      const args = this.createContinueRunArgs(event.data.runInfo);
      const command = this.toolsService.buildSingleUseCommand(COMMAND.changeTool, args, {
        displayName: 'Continue Run',
        cssIcon: 'fa fa-link'
      });
      this.tools.push(command);
      this.tools = [].concat(this.tools); // force angular change detection by changing array reference
      notify('Continue Run Started', 'info', 1000);
    }
  }

  createContinueRunArgs(data) {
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

  handleLinkedViewInitial(event) {
    if (event.data && event.data.point) {
      const args = this.createLinkedViewArgs(event.data);
      const command = this.toolsService.buildSingleUseCommand(COMMAND.changeTool, args, {
        displayName: 'Linked View',
        cssIcon: 'fa fa-link'
      });
      this.tools.push(command);
      this.tools = [].concat(this.tools); // force angular change detection by changing array reference
      notify('Linked View Started', 'info', 1000);
    }
  }

  createLinkedViewArgs(data) {
    const args = {
      name: 'linkedView',
      groupId: '',
      isAddition: false,
      point: data.point
    };
    return args;
  }

  handleLinkedViewSecondary(data) {
    // todo make finished
    notify('Linked View Completed', 'info', 1000);
  }

  handleRunContinuedSuccessfully() {
    this.tools.forEach((item, index) => {
      if (item.name === 'Continue Run') this.tools.splice(index, 1);
    });
    this.tools = [].concat(this.tools);
  }

  // display and position divs for interacting and displaying content from the canvas
  // these should be more intelligent and position the selected object bar roughly at the center and above the selected object
  // both the selected object bar and the context menu should account for canvas and window edges
  openSelectedObjectBar(data) {
    this.displaySelectedObjectBar = false;
    if (data.clickPoint) {
      this.selectedObject = null;
      this.selectedObjectPosition.left = data.clickPoint.x - 10 + 'px';
      this.selectedObjectPosition.top = data.clickPoint.y - 20 + 'px';
      // this.displaySelectedObjectBar = true;  disabled per HON-1793
      this.selectedObject = data;
    }
  }

  closeSelectedObjectBar() {
    this.selectedObject = null;
    this.displaySelectedObjectBar = false;
  }

  openContextMenu(event) {
    this.contextInfo = event.contextInfo;
    this.contextPosition.left = event.contextInfo.clickPoint.x + 'px';
    this.contextPosition.top = event.contextInfo.clickPoint.y + 'px';
    this.displayContext = true;
  }

  closeContextMenu() {
    this.displayContext = false;
  }

  toggleHoverPanel(event) {
    this.displayHoverPanel = event.display;
    if (event.display) {
      this.hoverInfo = event.object;
      this.hoverPanelPosition.left = event.coords.x + 'px';
      this.hoverPanelPosition.top = event.coords.y + 'px';
    } else {
      this.hoverInfo = null;
    }
  }

  navigateSummary() {
    this.router.navigate(['summary']);
  }

  collapsePanel() {
    this.collapseVisible = false;
    this.takeoffFacade.collapseTicksheetPanel(true);
  }

  expandPanel() {
    this.collapseVisible = true;
    this.takeoffFacade.collapseTicksheetPanel(false);
  }

  ngOnDestroy() {
    this.alive = false;

  }
}
