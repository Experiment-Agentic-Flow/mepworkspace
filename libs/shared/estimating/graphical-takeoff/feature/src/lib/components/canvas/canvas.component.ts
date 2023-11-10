import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { Drawing, LegendPosition } from '@hcworkspace/shared/estimating/drawings/model';
import {
  PointTexts,
  PolarSettings,
  VerticalLengths,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import {
  ActiveCanvasService,
  AnnotationReverter,
  CanvasManager,
  CanvasMode,
  MODES,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  CANVAS_CALLBACK_NAME,
  CANVAS_CALLBACK_TYPE,
  COMMAND,
  CanvasCallback,
  CanvasCommand,
  TOOL_TYPE,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoService } from '@ngneat/transloco';
import { Subject, combineLatest } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { AnnotationClipboard } from '../../services/clipboard/annotation.clipboard';
import { LegendProcessor } from '../../services/legend.processor';
import { ToolsService } from '../../services/tools.service';

@Component({
  selector: 'mep-canvas',
  templateUrl: './canvas.component.html',
  styleUrls: ['./canvas.component.css'],
})
export class CanvasComponent implements OnInit, OnChanges, AfterViewInit, OnDestroy {
  @ViewChild('backgroundCanvas') backgroundCanvasElement: ElementRef;
  @ViewChild('foregroundCanvas') foregroundCanvasElement: ElementRef;
  @ViewChild('annotationCanvas') annotationCanvasElement: ElementRef;
  @ViewChild('logrocketCanvasImage') logRocketImageElement: ElementRef;

  private unsubscribe$ = new Subject();

  foregroundCanvasVisible: boolean;
  private canvasMaxZoomLevel: number;
  private captureInterval = null;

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
    stateService.polarSettings$.pipe(takeUntil(this.unsubscribe$)).subscribe((polarSettings) => {
      this.polarSettings = polarSettings;
    });

    stateService.canvasSettings$.pipe(takeUntil(this.unsubscribe$)).subscribe((canvasSettings) => {
      this.canvasMaxZoomLevel = canvasSettings.maxZoomLevel;
    });
  }

  @Input() userSettings: {
    userId: string;
    subJobId: string;
    userName :string;
  };
  @Input() activeAnnotations: { objects?: UngroupedAnnotation[] };
  @Input() activeDrawing: Drawing;
  @Input() isInAdderMode: boolean;
  @Input() adderElevationPaneOpen: boolean;
  @Input() adderValue: number;
  @Input() isInDrawingCompareMode = false;
  @Input() detachedMode = false;
  @Input() canvasCommand: CanvasCommand;

  @Output() dataChangedEvent = new EventEmitter<CanvasCallback>();
  @Output() inputRequiredEvent = new EventEmitter<CanvasCallback>();
  @Output() notificationEvent = new EventEmitter<CanvasCallback>();
  @Output() canvasResized = new EventEmitter<any>();

  currentRotation = 0;
  resizeId = null;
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
    this.stateService.showSegmentLength$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedSegmentLength) => {
      this.canvasManager.setShowSegmentLength(selectedSegmentLength);
    });
    this.stateService.showVerticalLength$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedVerticalLength) => {
      showVerticalLength = selectedVerticalLength === VerticalLengths.showAlways;
    });

    this.stateService.showPointText$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedPointText) => {
      showPointText = selectedPointText === PointTexts.showAlways;
      this.canvasManager.togglePointText(showPointText);
    });

    setTimeout(() => {
      this.canvasManager.init({
        canvasId: 'annotationCanvas',
        activeUserId: this.userSettings ? this.userSettings.userId : '',
        detached: this.detachedMode,
        polarCountEnabled: this.polarSettings.polarCountEnabled,
        snapAngles: this.getSnapAngles(this.polarSettings.angleInterval),
        adderValue: this.adderValue,
        showAdderAndElevation: showVerticalLength,
        canvasLock: false,
        callback: this.callbackDelegate,
        perimeterText: this.translocoService.translate('canvas.perimeter'),
        areaText: this.translocoService.translate('canvas.area'),
        stickyNoteText: this.translocoService.translate('canvas.stickyNoteText'),
        subJobId: this.userSettings ? this.userSettings.subJobId : '',
        maxZoomLevel: this.canvasMaxZoomLevel,
        activeUserName:  this.userSettings ? this.userSettings.userName : '',
      });

      this.annotationReverter.annotationsReverted$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
        this.canvasManager.clearSelection();
        this.canvasManager.bindConnectedObjects();
        this.canvasManager.bindObjectDecorations();
      });

      this.canvasManager.changeMode({ name: MODES.select });

      this.stateService.selectedOrDefaultStyle$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedStyle) => {
        this.canvasManager.changeToolProperties(selectedStyle);
      });

      this.activeCanvasService.isCrossHairEnabled$.pipe(takeUntil(this.unsubscribe$)).subscribe((status) => {
        this.isCrosshairEnabled = status;
      });

      combineLatest([this.activeCanvasService.nextTakeoff$, this.activeCanvasService.takeoffEditingDisabled$])
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe(() => {
          if (this.detachedMode) {
            return;
          }

          this.canvasManager.resetAllAnnotationsSelectionBehavior();
        });
    });
  }

  private getSnapAngles(interval: number) {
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
    setTimeout(() => {
      this.masterContainerElement = document.getElementById('takeoffMasterContainer');
      this.currentViewport = this.calculateCanvasSize();
    });
  }

  onMouseMove(event: any) {
    this.crosshairLeft = event.offsetX + 'px';
    this.crosshairTop = event.offsetY + 'px';
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
    this.stopCanvasCapture();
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

  logrocketCanvasCapture() {
    this.captureCanvasElements();
    this.stopCanvasCapture();
    this.captureInterval = setInterval(() => {
      this.captureCanvasElements();
    }, 1000);
  }

  private stopCanvasCapture() {
    if (this.captureInterval != null) {
      clearInterval(this.captureInterval);
      this.captureInterval = null;
    }
  }

  private captureCanvasElements() {
    if (!this.backgroundCanvasElement) {
      return;
    }
    const backgroundCanvas = this.backgroundCanvasElement.nativeElement;

    const combinedCanvas = document.createElement('canvas');
    combinedCanvas.width = backgroundCanvas.width;
    combinedCanvas.height = backgroundCanvas.height;
    const combinedCtx = combinedCanvas.getContext('2d', { willReadFrequently: true });

    combinedCtx.drawImage(backgroundCanvas, 0, 0);
    combinedCtx.drawImage(this.annotationCanvasElement.nativeElement, 0, 0);
    combinedCtx.drawImage(this.foregroundCanvasElement.nativeElement, 0, 0);

    const combinedDataURL = combinedCanvas.toDataURL();

    const imageToCapture = this.logRocketImageElement.nativeElement;
    imageToCapture.src = combinedDataURL;
  }

  calculateCanvasSize() {
    const height = this.masterContainerElement.offsetHeight;
    const width = this.masterContainerElement.offsetWidth;
    return { width: width, height: height };
  }

  // simple little change tracker, copied verbatim from angular.io tutorials
  // tracks initial and changed states of any @Input() variable
  // if Input() canvasCommand has a 'type' property we can process it change state or execute commands against the canvas
  //
  ngOnChanges(changes: SimpleChanges) {
    if (changes.canvasCommand) {
      const canvasCommand: CanvasCommand = changes.canvasCommand.currentValue;
      if (canvasCommand !== null && canvasCommand.type !== null) {
        setTimeout(() => {
          this.processCommand(canvasCommand);
        });
      }
    }

    if (changes.activeDrawing) {
      this.activeCanvasService.whenViewportIsSet(() => {
        this.canvasManager.loadDrawing({ ...this.activeDrawing });
      });
    }

    if (changes.activeAnnotations) {
      this.activeCanvasService.whenCanvasManagerIsInitialized(() => {
        this.canvasManager.loadAnnotations(changes.activeAnnotations.currentValue);
        this.refreshLegend();

        if (this.activeCanvasService.hideAnnotations) {
          this.canvasManager.hideAnnotations();
        }
      });
    }

    if (changes.isInAdderMode) {
      this.canvasManager.setAdderModeOnCanvas(changes.isInAdderMode.currentValue);
    }

    if (changes.adderValue) {
      this.canvasManager.setAdderValue(changes.adderValue.currentValue);
    }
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

          if (command.command === COMMAND.drawingCompare) {
            if (command.commandArgs !== undefined) {
              this.isInDrawingCompareMode = command.commandArgs;
            } else {
              this.isInDrawingCompareMode = !command.state;
            }
            this.canvasManager.setDrawingCompareMode(this.isInDrawingCompareMode);
            if (!this.isInDrawingCompareMode) {
              const callbackEvent: CanvasCallback = {
                name: CANVAS_CALLBACK_NAME.cancelDrawingCompareCallBack,
                type: CANVAS_CALLBACK_TYPE.notify,
                data: undefined,
              };
              this.notificationEvent.emit(callbackEvent);
            }
          }

          break;
        default:
          console.log('No handler for tool.type: ' + command.type);
          break;
      }
    }
  }

  private toggleTool(canvasCommand: Pick<CanvasCommand, 'command' | 'state' | 'tool' | 'commandsCombo'>) {
    if (canvasCommand.commandsCombo) {
      canvasCommand.commandsCombo.forEach((command) => {
        this.toggleTool({
          command,
          state: canvasCommand.state,
          tool: canvasCommand.tool,
        });
      });
      return;
    }

    switch (canvasCommand.command) {
      case COMMAND.toggleAnnotations:
        this.toggleAnnotations(!canvasCommand.state);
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
      case COMMAND.toggleAddersAndElevations: // Handled by MainGraphicalTakeoffComponent onToolSelected()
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
    this.activeCanvasService.toggleAnnotations(state);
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

          if (callbackEvent.name === CANVAS_CALLBACK_NAME.drawingLoadedCallback) {
            this.setCanvasViewPort();
            this.logrocketCanvasCapture();
          }
          if (callbackEvent.name === CANVAS_CALLBACK_NAME.saveLegendPositionCallBack) {
            this.saveLegendPosition(callbackEvent.data);
          }
          break;
        case CANVAS_CALLBACK_TYPE.keyboard:
          if (callbackEvent.name === CANVAS_CALLBACK_NAME.copyAnnotationsCallback) {
            this.annotationClipboard.copy();
          }

          if (callbackEvent.name === CANVAS_CALLBACK_NAME.pasteAnnotationsCallback) {
            this.annotationClipboard.paste();
          }
          break;
        case CANVAS_CALLBACK_TYPE.switchCanvas:
          if (callbackEvent.name === CANVAS_CALLBACK_NAME.foregroundCanvasCallback) {
            this.foregroundCanvasVisible = Boolean(callbackEvent.data.visibleForegroundCanvas);
          }
          break;
        case CANVAS_CALLBACK_TYPE.legend:
          if (callbackEvent.name === CANVAS_CALLBACK_NAME.toggleLegend) {
            this.toggleLegend();
          }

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
    const activeObject = this.canvasManager.getActiveCanvas()?.getActiveObjects()[0];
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
