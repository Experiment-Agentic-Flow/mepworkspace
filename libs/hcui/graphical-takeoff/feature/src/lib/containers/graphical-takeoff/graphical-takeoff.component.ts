import { Component, OnInit, ViewChild } from '@angular/core';
import {Router} from '@angular/router';
import { ToolsService } from '@hcworkspace/canvas';
import {AuditTrailRecord, CanvasCommand, COMMAND, TOOL_CATEGORY} from '@hcworkspace/data-models/estimate-models';
import {DrawingsFacade, Scale} from '@hcworkspace/hcui/drawings/data-access';
import { TakeoffToolbarComponent } from '@hcworkspace/hcui/estimate-takeoff/ui';
import {EstimatesFacade} from '@hcworkspace/hcui/estimates/data-access';
import {PicklistsFacade} from '@hcworkspace/hcui/picklist/data-access';
import {SettingsService, StateService, TakeoffFacade} from '@hcworkspace/hcui/takeoff/data-access';
import {TranslocoService} from '@ngneat/transloco';
import {Observable} from 'rxjs';
import {takeWhile} from 'rxjs/operators';
import {InstructionsService} from '../../../../../../../takeoff/src/lib/services/instructions.service';
import * as _ from 'lodash';

@Component({
  selector: 'hcworkspace-graphical-takeoff',
  templateUrl: './graphical-takeoff.component.html',
  styleUrls: ['./graphical-takeoff.component.scss']
})
export class GraphicalTakeoffComponent implements OnInit {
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
  sortDate = new Date(1970, 5, 1, 0, 0, 0, 0);
  displayContext = false;
  displaySelectedObjectBar = false;
  displayHoverPanel = false;
  displayNotificationPanel = false;
  TOOL_CATEGORY = TOOL_CATEGORY;
  showProperties = false;
  editActiveScale = false;
  editRotation = false;
  isEditingTicksheet = false;
  scales$: Observable<Scale[]>;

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
    top: '75px',
    left: '40%',
    width: '330px'
  };

  tools: Array<CanvasCommand>;
  scaleChangedReload = false;
  activeScaleSub: any;
  activeRun: any;
  currentRotation = 0;
  auditTrail$ = this.takeoffFacade.auditTrail$;
  allTakeoffs$ = this.takeoffFacade.allTakeoff$;
  canvasMetrics$ = this.takeoffFacade.canvasMetrics$;

  showTakeoffInstructions$ = this.ticksheetService.showTakeoffInstructions$();
  showScaleInstructions$ = this.ticksheetService.showScaleInstructions$(true);
  loadTickSheetBusy$ = this.takeoffFacade.loaded$;
  takeoffSaving$ = this.takeoffFacade.takeoffSaving$;
  takeoffDeleting$ = this.takeoffFacade.takeoffDeleting$;
  isCreatingJobItem$ = this.picklistFacade.isCreatingJobItem$;
  currency$ = this.estimatesFacade.currency$;
  currencySymbol$: Observable<string>;
  runActive$ = this.takeoffFacade.runActive$;
  runValid$ = this.takeoffFacade.runValid$;
  collapseVisible = true;
  isUkLicense: boolean;
  isEUContent: boolean;

  constructor( private settingsService: SettingsService,
               private toolsService: ToolsService,
               private takeoffFacade: TakeoffFacade,
               private drawingsFacade: DrawingsFacade,
               private router: Router,
               private ticksheetService: InstructionsService,
               private picklistFacade: PicklistsFacade,
               private estimatesFacade: EstimatesFacade,
               private translocoService: TranslocoService,
               private takeoffStateService: StateService) {

    this.scales$ = drawingsFacade.allScales$;
  }

  @ViewChild('takeofftoolbar') toolbar: TakeoffToolbarComponent;

  isBottomPanelOpen = true;
  activeBottomPanel: string;

  ngOnInit() {
    this.onTakeOffToolbarSearch();

    this.streamSelectedDrawing();
    this.streamActiveScale();
    this.streamAuditTrial();
    this.streamCanvas();
    this.streamPendingCanvasCommand();
    this.streamActiveCanvasCommand();

  }
  private streamActiveScale() {
    this.drawingsFacade.activeDrawingScale$.subscribe(activeScale => {
      if (
          (activeScale && !this.activeScale) ||
          (activeScale && this.activeScale && this.activeScale.id !== activeScale.id)
      ) {
        this.setScale(activeScale);
      } else if (activeScale === undefined || activeScale === null) {
        const defaultScale = {
          id: 'defaultscale',
          identifier: {},
          name: this.translocoService.translate('takeoff.drawingScale.noScale'),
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
        } else if (this.activeDrawing.id !== selectedDrawing.id) {
          //if the same drawing is reloaded dont reload annotations, only affects scale change, need a better way to orchestrate these
          this.takeoffFacade.unloadTakeoff();
          this.takeoffFacade.loadAll(selectedDrawing.id);
          this.editRotation = false;
        }
        this.activeDrawing = selectedDrawing; //triggers canvas load of drawing
        this.activeCommandId = null;
        this.clearNotificationMessage();
      } else {
        this.takeoffFacade.unloadTakeoff();
        this.displayNotificationMessage('Select a drawing from the list to the left.');
      }
    });
  }

  private streamAuditTrial() {
    this.takeoffFacade.auditTrail$.pipe(takeWhile(() => this.alive)).subscribe(data => {
      this.activeAuditTrail = _.cloneDeep(data);
    });
  }

  clearNotificationMessage() {
    this.displayNotificationPanel = false;
    this.notificationMessage = null;
  }

  onScaleChanged(event) {
    if (event.value !== '') {
      this.drawingsFacade.selectDrawingScale(event.value);
    }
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

  private streamCanvas() {
    this.takeoffFacade.canvasMetrics$.pipe(takeWhile(() => this.alive)).subscribe(data => {
      this.activeAnnotations = _.cloneDeep(data);
    });
  }

  processActiveCommand(command) {
    if (command.instructions) {
      this.displayNotificationMessage(command.instructions);
    }
    this.activeCommandId = command.id;
    this.activeCommand = command;
  }

  displayNotificationMessage(message) {
    this.displayNotificationPanel = true;
    this.notificationMessage = message;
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

  setActiveCommand(command: CanvasCommand, message) {
    if (!command) {
      return;
    }
    if (message) command.instructions = message;
    if (command.executeImmediately) {
      this.activeCommand = command;
    } else {
      this.takeoffFacade.addCanvasCommand(command);
    }
  }

  onTakeOffToolbarSearch() {
    this.setActiveBottomPanel('search');
  }

  onTakeOffToolbarAddCustomItem() {
    this.setActiveBottomPanel('addCustomItem');
    window.alert('Implement the CUSTOM-ITEM functionality here..');
  }

  onTakeOffToolbarAuditTrail() {
    this.setActiveBottomPanel('auditTrail');
    window.alert('Implement the AUDIT-TRAIL functionality here..');
  }

  onToolSelected(command: CanvasCommand) {
    this.setActiveCommand(command, null);
  }

  onRotationChangedEvent(event) {
    this.currentRotation = this.activeDrawing.rotation;
  }


  setActiveBottomPanel(panel: string) {
    if(!this.isBottomPanelOpen) {
      this.isBottomPanelOpen = true;
      this.activeBottomPanel = panel;
      return;
    }

    if(this.activeBottomPanel === panel) {
      this.isBottomPanelOpen = false;
      this.activeBottomPanel = null;
      return;
    }

    this.isBottomPanelOpen = true;
    this.activeBottomPanel = panel;
  }

  closeActiveBottomPanel() {
    this.isBottomPanelOpen = false;
    this.toolbar.resetActiveElement();
  }

}
