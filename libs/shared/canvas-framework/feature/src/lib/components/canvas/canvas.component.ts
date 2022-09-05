import {
  AfterViewInit,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChange
} from '@angular/core';
import { linePatternMap } from '@hcworkspace/data-models/estimate-models';
import { Annotation } from '@hcworkspace/shared/annotations/model';
import { AnnotationReverter } from '@hcworkspace/shared/annotations/util';
import { CanvasCallback, CanvasCommand, CANVAS_CALLBACK_NAME, CANVAS_CALLBACK_TYPE, COMMAND, TOOL_TYPE } from '@hcworkspace/shared/canvas-framework/model';
import { ActiveCanvasService, CanvasManager, CanvasMode, MODES } from '@hcworkspace/shared/canvas-framework/util';
import { Drawing, LegendPosition } from '@hcworkspace/shared/drawings/model';
import { PointTexts, PolarSettings, VerticalLengths } from '@hcworkspace/shared/estimating/user-settings/model';
import { TranslocoService } from '@ngneat/transloco';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { AnnotationClipboard } from '../../services/annotation.clipboard';
import { LegendProcessor } from '../../services/legend.processor';
import { ToolsService } from '../../services/tools.service';

@Component({
  selector: 'mep-canvas',
  templateUrl: './canvas.component.html',
  styleUrls: ['./canvas.component.css'],
})
export class CanvasComponent implements OnInit, OnChanges, AfterViewInit, OnDestroy {
  private useCopyPasteAnnotationsFeature = false;
  private detachedWindowSelect = false;
  private isAlive = true;

  foregroundCanvasVisible: boolean;

  constructor(
    private annotationClipboard: AnnotationClipboard,
    private annotationReverter: AnnotationReverter,
    public canvasManager: CanvasManager,
    private legendProcessor: LegendProcessor,
    private stateService: StateService,
    private translocoService: TranslocoService,
    private activeCanvasService: ActiveCanvasService,
    private toolsService: ToolsService
  ) {
    stateService.enableCopyPasteAnnotations$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe((enableCopyPasteAnnotations) => {
        this.useCopyPasteAnnotationsFeature = enableCopyPasteAnnotations;
      });
    stateService.enableDetachedWindowSelect$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe((enableDetachedWindowSelect) => {
        this.detachedWindowSelect = enableDetachedWindowSelect;
      });

    stateService.polarSettings$.pipe(takeWhile(() => this.isAlive)).subscribe((polarSettings) => {
      this.polarSettings = polarSettings;
    });
  }

  @Input() userSettings: any;
  @Input() appSettings: any;
  @Input() activeAnnotations: { objects?: Annotation[] };
  @Input() activeDrawing: Drawing;
  @Input() rotationChange: any;
  @Input() tempAnnotations: any;
  @Input() runValid: boolean;
  @Input() isCanvasRefreshEnabled: boolean;
  @Input() isInAdderMode: boolean;
  @Input() adderElevationPaneOpen: boolean;
  @Input() adderValue: number;
  @Input() isInDrawingCompareMode = false;
  @Input() detachedMode = false;
  @Input() canvasCommand: CanvasCommand;
  @Input() isDisabled = false;

  @Output() dataChangedEvent = new EventEmitter<CanvasCallback>();
  @Output() inputRequiredEvent = new EventEmitter<CanvasCallback>();
  @Output() notificationEvent = new EventEmitter<CanvasCallback>();
  @Output() toggleCanvasRefresh = new EventEmitter<any>();
  @Output() canvasResized = new EventEmitter<any>();

  changeLog: string[] = [];
  currentRotation = 0;
  resizeId = null;
  options = null;
  currentViewport: { width: number; height: number };
  masterContainerElement;
  polarSettings: PolarSettings;

  crosshairLeft = '0px';
  crosshairTop = '0px';
  isCrosshairEnabled = false;

  // This was being used to get canvas/viewport size however at one point we were getting erroneous height values on resize
  // Now using 'takeoffMasterContainer' div which seems to always have correct dimensions of the canvas
  // @ViewChild('canvasContainer', { static: false }) canvasContainerElement: ElementRef;

  ngOnInit() {
    let showVerticalLength;
    let showPointText;
    this.isCanvasRefreshEnabled = true;
    this.stateService.showSegmentLength$.pipe(takeWhile((_) => this.isAlive)).subscribe((selectedSegmentLength) => {
      this.canvasManager.setShowSegmentLength(selectedSegmentLength);
    });
    this.stateService.showVerticalLength$.pipe(takeWhile((_) => this.isAlive)).subscribe((selectedVerticalLength) => {
      showVerticalLength = selectedVerticalLength === VerticalLengths.showAlways;
    });

    this.stateService.showPointText$.pipe(takeWhile((_) => this.isAlive)).subscribe((selectedPointText) => {
      showPointText = selectedPointText === PointTexts.showAlways;
      this.canvasManager.togglePointText(showPointText);
    });

    this.options = {
      canvasId: 'annotationCanvas',
      drawingId: this.appSettings ? this.appSettings.drawingId : '',
      drawingName: this.appSettings ? this.appSettings.drawingName : '',
      jobId: this.appSettings ? this.appSettings.jobId : '',
      jobName: this.appSettings ? this.appSettings.jobName : '',
      activeUser: this.userSettings ? this.userSettings.userId : '',
      detached: this.detachedMode,
      detachedWindowSelect: this.detachedWindowSelect,
      activeIndustry: this.appSettings ? this.appSettings.activeIndustry : '',
      activeLayer: this.appSettings ? this.appSettings.activeLayer : '',
      polarCountEnabled: this.polarSettings.polarCountEnabled,
      snapAngles: this.getSnapAngles(this.polarSettings.angleInterval),
      adderValue: this.adderValue,
      showAdderAndElevation: showVerticalLength,
      canvasLock: false,
      // one callback to rule them all
      callback: this.callbackDelegate,
      perimeter: this.translocoService.translate('canvas.perimeter'),
      area: this.translocoService.translate('canvas.area'),
      stickyNoteText: this.translocoService.translate('canvas.stickyNoteText'),
      subJobId: this.userSettings ? this.userSettings.subJobId : '',
      runValid: this.runValid,
    };

    this.canvasManager.init(this.options);

    this.annotationReverter.annotationsReverted$.pipe(takeWhile(() => this.isAlive)).subscribe(() => {
      this.canvasManager.clearSelection();
      this.canvasManager.bindConnectedObjects();
      this.canvasManager.bindObjectDecorations();
    });

    if (this.activeAnnotations) {
      this.processAnnotationsChange();
    }
    this.canvasManager.changeMode({ name: MODES.select });

    this.stateService.selectedOrDefaultStyle$.pipe(takeWhile((_) => this.isAlive)).subscribe((selectedStyle) => {
      this.canvasManager.changeToolProperties(selectedStyle);
    });

    this.activeCanvasService.isCrossHairEnabled$.pipe(takeWhile(() => this.isAlive)).subscribe((status) => {
      this.isCrosshairEnabled = status;
    });
  }

  private getSnapAngles(interval) {
    const snapAngles = [];
    for (let i = 0; i <= 360; i += interval) {
      snapAngles.push(i);
    }

    return snapAngles;
  }

  handleResize() {
    this.onCanvasResize(null);
  }

  ngAfterViewInit() {
    this.masterContainerElement = document.getElementById('takeoffMasterContainer');
    this.currentViewport = this.calculateCanvasSize();
  }

  onMouseMove(event: any) {
    this.crosshairLeft = event.offsetX + 'px';
    this.crosshairTop = event.offsetY + 'px';
  }

  ngOnDestroy() {
    this.isAlive = false;
    this.canvasManager.teardown();
  }

  onCanvasResize(event: any) {
    clearTimeout(this.resizeId);
    this.resizeId = setTimeout(() => {
      this.setCanvasViewPort();
      this.canvasResized.emit();
    }, 100);
  }

  setCanvasViewPort() {
    this.currentViewport = this.calculateCanvasSize();
    this.canvasManager.setViewport(this.currentViewport);
  }

  calculateCanvasSize() {
    const height = this.masterContainerElement.offsetHeight;
    const width = this.masterContainerElement.offsetWidth;
    return { width: width, height: height };
  }

  // simple little change tracker, copied verbatim from angular.io tutorials
  // tracks initial and changed states of any @Input() variable
  // if Input() canvasCommand has a 'type' property we can process it change state or execute commands against the canvas
  ngOnChanges(changes: { [propKey: string]: SimpleChange }) {
    const log: string[] = [];

    for (const propName in changes) {
      if (changes.hasOwnProperty(propName)) {
        const changedProp = changes[propName];
        const to = JSON.stringify(changedProp.currentValue);
        if (changedProp.isFirstChange()) {
          log.push(`Initial value of ${propName} set to ${to}`);
        } else {
          const from = JSON.stringify(changedProp.previousValue);
          log.push(`${propName} changed from ${from} to ${to}`);
          // console.log(log);
        }
        if (propName === 'canvasCommand') {
          if (changedProp.currentValue !== null && changedProp.currentValue.type !== null) {
            this.processCommand(changedProp.currentValue);
          }
        }

        if (propName === 'appSettings') {
          this.processStateChange(changedProp.currentValue);
        }

        if (propName === 'activeAnnotations' && !changedProp.isFirstChange() && changedProp.currentValue !== null) {
          if (JSON.stringify(changedProp.previousValue) !== JSON.stringify(changedProp.currentValue)) {
            if (this.isCanvasRefreshEnabled) {
              // This is the old takeoff behavior to handle annotation changes (new graphical takeoff does need this for drawing change/load annotations)
              this.currentRotation = 0;
              this.processAnnotationsChange();
              if (!this.detachedMode) {
                this.canvasManager.changeMode({ name: MODES.select });
              }
            } else {
              // For new graphical takeoff annotation changes. Bypassing clearAnnotations(), canvas reset, reload drawing, etc
              const selectedId = this.canvasManager.getMergedAnnotationId();
              const clearSelection = !selectedId;

              this.canvasManager.loadAnnotationsWithoutRefresh(changedProp.currentValue, selectedId);
              this.refreshLegend();
              if (
                changedProp.previousValue?.objects.length > changedProp.currentValue.objects.length &&
                clearSelection
              ) {
                // For some reason when it's delete after loading the updated annotations the selection box lingers, so run this
                this.canvasManager.clearSelection();
              }

              //Make sure that only selected after a merge
              this.canvasManager.clearMergedAnnotationId();

              setTimeout(() => {
                this.toggleCanvasRefresh.emit();
              });
            }
          }
        }

        if (propName === 'rotationChange' && !changedProp.isFirstChange()) {
          // this.currentRotation = 0;
          this.processDrawingChange(this.activeDrawing);
        }

        if (propName === 'runValid') {
          this.canvasManager.setRunValid(changedProp.currentValue);
        }

        if (propName === 'isInAdderMode') {
          this.canvasManager.setAdderModeOnCanvas(changedProp.currentValue);
        }

        if (propName === 'adderValue') {
          this.canvasManager.setAdderValue(changedProp.currentValue);
        }
      }
    }
    this.changeLog.push(log.join(', '));
    // do something with the command log
  }

  // switch tool commands to activate the correct canvas behavior
  processCommand(command: CanvasCommand) {
    if (command !== null && command.type !== null) {
      switch (command.type) {
        case TOOL_TYPE.mode:
          this.canvasManager.changeMode({ name: MODES[command.name] });
          break;
        case TOOL_TYPE.annotation:
        case TOOL_TYPE.annotationList:
          this.canvasManager.changeTool(command);
          break;
        case TOOL_TYPE.toggle:
          this.toggleTool(command);
          break;
        case TOOL_TYPE.simple:
        case TOOL_TYPE.debug:
          // executes command.command string on the canvasManager object, js treats it like a function call
          this.canvasManager[command.command](command.commandArgs);
          break;
        case TOOL_TYPE.custom:
          if (command.command === COMMAND.addToRun) {
            this.addToRun();
          }
          break;
        default:
          console.log('No handler for tool.type: ' + command.type);
          break;
      }
    }
  }

  toggleTool(canvasCommand: CanvasCommand) {
    switch (canvasCommand.command) {
      case COMMAND.toggleAnnotations:
        this.toggleAnnotations(canvasCommand.state);
        break;
      case COMMAND.toggleShadows:
        this.canvasManager.toggleShadows(canvasCommand.state);
        break;
      case COMMAND.toggleMode:
        this.canvasManager.changeMode(canvasCommand.tool as CanvasMode);
        break;
      case COMMAND.togglePolar:
        this.canvasManager.setPolarMode(!canvasCommand.state);
        break;
      case COMMAND.togglePolarOverride:
        this.canvasManager.togglePolarModeOverride();
        break;
      case COMMAND.togglePointText:
        this.canvasManager.togglePointText(!canvasCommand.state);
        break;
      case COMMAND.toggleDisconnect:
        this.canvasManager.toggleDisconnect();
        break;
      case COMMAND.toggleUncounted:
        this.canvasManager.toggleUncounted();
        break;
      case COMMAND.toggleCrosshair:
        this.canvasManager.toggleCrosshair(!canvasCommand.state);
        break;
      case COMMAND.toggleLegend:
        this.toggleLegend();
        break;
      default:
        console.log('No handler for toggle tool.command: ' + canvasCommand.command);
        break;
    }
  }

  toggleAnnotations(state) {
    if (state) {
      this.canvasManager.hideAnnotations();
    } else {
      this.canvasManager.showAnnotations();
    }
  }

  private toggleLegend() {
    const isLegendActive = this.legendProcessor.isLegendActive(this.activeDrawing);
    this.legendProcessor.toggleLegend(!isLegendActive, this.activeDrawing, this.activeAnnotations?.objects);
  }

  private refreshLegend() {
    this.legendProcessor.refreshLegend(this.activeDrawing, this.activeAnnotations?.objects);
  }

  private saveLegendPosition(legendPosition: LegendPosition) {
    this.legendProcessor.saveLegendPosition(legendPosition, this.activeDrawing);
  }

  clearAnnotations() {
    this.canvasManager.clearAnnotations();
  }

  loadAnnotations() {
    this.canvasManager.loadAnnotations(this.activeAnnotations, null, null);
    this.refreshLegend();
  }

  processAnnotationsChange() {
    this.clearAnnotations();
  }

  processDrawingChange(drawing) {
    if (drawing.rotation !== this.currentRotation && (!this.tempAnnotations || this.tempAnnotations.length === 0)) {
      this.currentRotation = drawing.rotation;
      this.activeAnnotations = { objects: [] };
      this.clearAnnotations();
    }
  }

  processStateChange(change) {
    // console.log(
    //   'settings change handler'
    // );
  }

  // a callbackEvent is an object returned from the canvas after a data change, request for input or notify event
  // { name: "callbackName", type: ("data", "input", "notify"), action:"save/delete/etc" payload: varies }
  public callbackDelegate = (callbackEvent: CanvasCallback): any => {
    if (callbackEvent !== null && callbackEvent.type !== null) {
      switch (callbackEvent.type) {
        case CANVAS_CALLBACK_TYPE.data:
          this.dataChangedEvent.emit(callbackEvent);
          break;
        case CANVAS_CALLBACK_TYPE.input:
          this.inputRequiredEvent.emit(callbackEvent);
          break;
        case CANVAS_CALLBACK_TYPE.notify:
          this.notificationEvent.emit(callbackEvent);

          if (callbackEvent.name === CANVAS_CALLBACK_NAME.unloadAnnotationsCallback) {
            this.loadAnnotations();
          }
          if (callbackEvent.name === CANVAS_CALLBACK_NAME.annotationsLoadedCallback) {
            const activeDrawingClone = { ...this.activeDrawing };
            this.canvasManager.loadDrawing(activeDrawingClone);
          }
          if (callbackEvent.name === CANVAS_CALLBACK_NAME.drawingLoadedCallback) {
            this.setCanvasViewPort();
          }
          if (callbackEvent.name === CANVAS_CALLBACK_NAME.saveLegendPositionCallBack) {
            this.saveLegendPosition(callbackEvent.data);
          }
          break;
        case CANVAS_CALLBACK_TYPE.keyboard:
          if (this.useCopyPasteAnnotationsFeature) {
            if (callbackEvent.name === CANVAS_CALLBACK_NAME.copyAnnotationsCallback) {
              this.annotationClipboard.copy();
            }

            if (callbackEvent.name === CANVAS_CALLBACK_NAME.pasteAnnotationsCallback) {
              this.annotationClipboard.paste();
            }
          }
          break;
        case CANVAS_CALLBACK_TYPE.switchCanvas:
          if (callbackEvent.name === CANVAS_CALLBACK_NAME.foregroundCanvasCallback) {
            this.foregroundCanvasVisible = Boolean(callbackEvent.data.visibleForegroundCanvas);
          }
          break;
        case CANVAS_CALLBACK_TYPE.legend:
          if (callbackEvent.name === CANVAS_CALLBACK_NAME.sortLegendCallBack) {
            this.legendProcessor.sortLegend(
              callbackEvent.data.columnHeaderId,
              this.activeDrawing,
              this.activeAnnotations?.objects
            );
          }
          break;
        default:
          console.log('Invalid callback event type');
      }
    }
  };

  private addToRun() {
    const activeObject = this.canvasManager.getActiveCanvas()?.getActiveObject();
    if (!activeObject) {
      return;
    }

    const tool = this.toolsService.getAdditionTool(activeObject);
    if (!tool) {
      return;
    }

    this.canvasManager.changeTool(tool);
  }
}
