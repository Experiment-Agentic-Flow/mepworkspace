import { Component, OnInit } from '@angular/core';
import {
  TOOL_CATEGORY,
  CanvasCommand,
  COMMAND,
  CANVAS_CALLBACK
} from './interfaces/canvasCommand';
import { SettingsService } from './services/settings.service';
import { ToolsService } from './services/tools.service';
import { TakeoffService } from './services/takeoff.service';
import { DrawingService } from './services/drawings.service';
import notify from 'devextreme/ui/notify';
import { HELP_MESSAGE } from './interfaces/canvasHelpMessage';
import { AUDIT_DATA_TYPE } from './interfaces/canvasObjects';

@Component({
  selector: 'mep-takeoff',
  templateUrl: './takeoff.component.html',
  styleUrls: ['./takeoff.component.css']
})
export class TakeoffComponent implements OnInit {
  activeCommand: CanvasCommand = null;
  activeToolId: string = null;
  activeModeId: string = null;
  activeUserSettings = null;
  appSettings = null;
  activeAnnotations = null;
  drawings = null;
  activeDrawing = null;
  saved = '';
  selectedObject = null;
  contextInfo = null;
  hoverInfo = null;
  notificationMessage = null;
  svgObjects = null;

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
    top: '40px',
    left: '40%',
    width: '450px'
  };

  tools: Array<CanvasCommand>;

  constructor(
    private settingsService: SettingsService,
    private toolsService: ToolsService,
    private takeoffService: TakeoffService,
    private drawingService: DrawingService
  ) {}

  ngOnInit() {
    // All data is MOCKS for now, these will integrate with the state service in the library and call the correct services to get the data they need
    this.activeUserSettings = this.settingsService.getDefaultUserSettings(
      'UserId'
    );
    this.drawings = this.drawingService.getMockDrawings();
    this.activeDrawing = this.drawings[0];

    // this.activeAnnotations = this.takeoffService.getMockTakeoffByDrawingId(
    //   this.activeDrawing.id
    // );

    this.takeoffService
      .getAllTakeoffByDrawingId(this.activeDrawing.id)
      .subscribe(result => {
        this.activeAnnotations = this.decodeTakeoffData(result);
      });

    this.tools = this.toolsService.getTools('pro', false);
    this.appSettings = this.settingsService.getDefaultAppSettings();
    this.styles = this.settingsService.getDefaultStyles();
    this.systems = this.settingsService.getDefaultSystems();
    this.scales = this.settingsService.getDefaultDrawingScales();
    this.takeoffItems = this.settingsService.getDefaultTakeoffItems();
    this.svgObjects = this.takeoffService.getMockSVGObjects(
      this.activeDrawing.id
    );
  }

  decodeTakeoffData(objects) {
    const takeoffData = {objects: [], background: null} ;
    for (const obj of objects) {
      if (obj.auditType === AUDIT_DATA_TYPE.takeoff) {
        const takeoff = JSON.parse(atob(obj.primaryPayload));
        for(const tk of takeoff) {
          takeoffData.objects.push(JSON.parse(tk));
        }
       // takeoffData.objects = takeoffData.objects.concat(JSON.parse(takeoff));
      }
    }
    return takeoffData;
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
    this.activeDrawing = event;

    // this.activeAnnotations = this.takeoffService.getMockTakeoffByDrawingId(
    //   this.activeDrawing.id
    // );
    this.takeoffService.getAllTakeoffByDrawingId(this.activeDrawing.id)
      .subscribe(result => {
        this.activeAnnotations = this.decodeTakeoffData(result);
    });

    this.svgObjects = this.takeoffService.getMockSVGObjects(
      this.activeDrawing.id
    );
  }

  // canvas component Output() event handlers
  onDataChanged(event: any) {
    // save to database here
    if (event && event.action !== null) {
      switch (event.action) {
        case 'save':
          this.takeoffService
            .saveTakeoff(
              this.activeDrawing.id,
              this.createTakeoffSaveObject(
                this.activeDrawing.id,
                event.data.objects
              )
            )
            .subscribe(result => {
              console.log(result);
              notify('Object saved event.', 'success', 1000);
              this.clearNotificationMessage();
            });

          break;
        case 'delete':
          notify('Object deleted event.', 'info', 1000);
          this.clearNotificationMessage();
          const deleteIds = event.data.objects.map(a => a.id);
          //this.takeoffService.deleteAllTakeoffByIds(this.activeDrawing.id, deleteIds);
          break;
        default:
          console.log('Invalid data action');
      }
    }
  }

  createTakeoffSaveObject(drawingId, objects) {
    const rawShapes = this.extractRawShape(objects);
    const objectToSave = {
      groupId: drawingId,
      auditType: AUDIT_DATA_TYPE.takeoff,
      primaryPayload: btoa(JSON.stringify(rawShapes))
    };
    return objectToSave;
  }

  extractRawShape(objects){
    const rawShapes = [];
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
}
