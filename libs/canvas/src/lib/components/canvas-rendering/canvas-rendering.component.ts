import {
  Component,
  OnInit,
  Inject,
  OnChanges,
  SimpleChange,
  Input,
  Output,
  EventEmitter,
  ViewChild,
  ElementRef,
  AfterViewInit
} from '@angular/core';
import { CanvasCallback, CanvasCommand, CANVAS_CALLBACK, TOOL_TYPE, COMMAND, CANVAS_CALLBACK_TYPE, MEPCanvas, IMEPCanvas } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';
import CanvasManager from '../../+rendering/canvas-manager';


@Component({
  selector: 'mep-canvas-rendering',
  templateUrl: './canvas-rendering.component.html',
  styleUrls: ['./canvas-rendering.component.css']
})
export class CanvasRenderingComponent implements OnInit, OnChanges, AfterViewInit {
  // tslint:disable-next-line:no-shadowed-variable
  constructor(private translocoService: TranslocoService) { }

  @Input() userSettings: any;
  @Input() appSettings: any;
  @Input() activeAnnotations: any;
  @Input() activeDrawing: any;
  @Input() rotationChange: any;
  @Input() tempAnnotations: any;
  @Input() runValid: boolean;
  @Input() isListExpanded: boolean;

  @Input() canvasCommand: CanvasCommand;
  @Output() dataChangedEvent = new EventEmitter<CanvasCallback>();
  @Output() inputRequiredEvent = new EventEmitter<CanvasCallback>();
  @Output() notificationEvent = new EventEmitter<CanvasCallback>();

  changeLog: string[] = [];
  currentRotation = 0;
  resizeId = null;
  options = null;
  currentViewport = null;
  masterContainerElement;

  // This was being used to get canvas/viewport size however at one point we were getting erroneous height values on resize
  // Now using 'takeoffMasterContainer' div which seems to always have correct dimensions of the canvas
  // @ViewChild('canvasContainer', { static: false }) canvasContainerElement: ElementRef;

  ngOnInit() {

    // TODO: this declaration of viewport likely uneccessary, however dimensions of canvas are not available in oninit
    const viewport = { height: 1000, width: 1680 };

    this.options = {
      viewport: viewport,
      canvasId: 'annotationCanvas',
      drawingId: this.appSettings ? this.appSettings.drawingId : '',
      drawingName: this.appSettings ? this.appSettings.drawingName : '',
      jobId: this.appSettings ? this.appSettings.jobId : '',
      jobName: this.appSettings ? this.appSettings.jobName : '',
      activeUser: this.userSettings ? this.userSettings.userId : '',
      detached: false,
      activeIndustry: this.appSettings ? this.appSettings.activeIndustry : '',
      activeLayer: this.appSettings ? this.appSettings.activeLayer : '',
      keybindings: this.userSettings ? this.userSettings.keybindings : '',
      snapAngles: this.userSettings ? this.userSettings.snapAngles : '',
      adderValue: 0,
      showAdderAndElevation: true,
      canvasLock: false,
      enableDevMode: true,
      allowCanvasEdits: false,
      showStaticContextMenu: false,
      // one callback to rule them all
      callback: this.callbackDelegate,
      perimeter: this.translocoService.translate('canvas.perimeter'),
      area: this.translocoService.translate('canvas.area'),
      stickyNoteText: this.translocoService.translate('canvas.stickyNoteText')
    };

    CanvasManager.init(this.options);

    if (this.activeAnnotations) {
      this.processAnnotationsChange();
    }

    CanvasManager.changeMode({ name: 'Select' });
  }

  ngAfterViewInit() {
    this.masterContainerElement = document.getElementById('takeoffMasterContainer');
    this.currentViewport = this.calculateCanvasSize();
  }

  onCanvasResize(event: any) {
    clearTimeout(this.resizeId);
    this.resizeId = setTimeout(() => {
      this.canvasResized();
    }, 500);
  }

  canvasResized() {
    this.currentViewport = this.calculateCanvasSize();
    CanvasManager.setViewport(this.currentViewport, this.isListExpanded, true);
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
          if (
            JSON.stringify(changedProp.previousValue) !== JSON.stringify(changedProp.currentValue)
          ) {
            this.currentRotation = 0;
            this.processAnnotationsChange();
            CanvasManager.changeMode({ name: 'Select' });
          }
        }

        if (propName === 'rotationChange' && !changedProp.isFirstChange()) {
          // this.currentRotation = 0;
          this.processDrawingChange(this.activeDrawing);
        }

        if (propName === 'runValid') {
          CanvasManager.setRunValid(changedProp.currentValue);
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
          CanvasManager.changeMode(command);
          break;
        case TOOL_TYPE.annotation:
        case TOOL_TYPE.annotationList:
          CanvasManager.changeTool(command.tool);
          break;
        case TOOL_TYPE.toggle:
          this.toggleTool(command);
          break;
        case TOOL_TYPE.simple:
          switch (command.command) {
            case COMMAND.changeTool:
              CanvasManager.changeTool(command.commandArgs);
              break;
            case COMMAND.cancelRun:
              CanvasManager.cancelRun(true);
              break;
            case COMMAND.endRun:
              CanvasManager.endCurrentRun(false);
              break;
            default:
              console.log('ERROR: No handler for type: ' + command.type + ' command: ' + command.command);
              break;
          }
          break;
        default:
          console.log('No handler for tool.type: ' + command.type);
          break;
      }
    }
  }

  toggleTool(tool) {
    switch (tool.command) {
      case COMMAND.toggleAnnotations:
        this.toggleAnnotations(tool.state);
        break;
      case COMMAND.toggleShadows:
        CanvasManager.toggleShadows(tool.state);
        break;
      case COMMAND.toggleMode:
        CanvasManager.changeMode(tool.tool);
        break;
      case COMMAND.togglePolar:
        CanvasManager.setPolarMode(tool.state);
        break;
      default:
        console.log('No handler for toggle tool.command: ' + tool.command);
        break;
    }
  }

  toggleAnnotations(state) {
    if (state) {
      CanvasManager.hideAnnotations();
    } else {
      CanvasManager.showAnnotations();
    }
  }

  clearAnnotations() {
    CanvasManager.clearAnnotations();
  }

  loadAnnotations(annotations) {
    CanvasManager.loadAnnotations(annotations, null, null);
  }

  processAnnotationsChange() {
    this.clearAnnotations();
  }

  processDrawingChange(drawing) {
    if (drawing.rotation !== this.currentRotation && (!this.tempAnnotations || this.tempAnnotations.length === 0)) {
      this.currentRotation = drawing.rotation;
      this.activeAnnotations = [];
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
          if (callbackEvent.name === CANVAS_CALLBACK.unloadAnnotationsCallback) {
            this.loadAnnotations(this.activeAnnotations);
          }
          if (callbackEvent.name === CANVAS_CALLBACK.annotationsLoadedCallback) {
            CanvasManager.loadDrawing(this.activeDrawing);
          }
          if (callbackEvent.name === CANVAS_CALLBACK.drawingLoadedCallback) {
            CanvasManager.setViewport(this.currentViewport, this.isListExpanded, true); // now need to set canvas to size of viewport, center drawing, and set zoom
          }
          break;
        default:
          console.log('Invalid callback event type');
      }
    }
  };
}
