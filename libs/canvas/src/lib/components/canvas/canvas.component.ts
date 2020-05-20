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


@Component({
  selector: 'mep-canvas',
  templateUrl: './canvas.component.html',
  styleUrls: ['./canvas.component.css']
})
export class CanvasComponent implements OnInit, OnChanges, AfterViewInit {
  // tslint:disable-next-line:no-shadowed-variable
  constructor(@Inject(MEPCanvas) public MEPCanvas: IMEPCanvas, private translocoService: TranslocoService) {}

  @Input() userSettings: any;
  @Input() appSettings: any;
  @Input() activeAnnotations: any;
  @Input() activeDrawing: any;
  @Input() rotationChange: any;
  @Input() tempAnnotations: any;
  @Input() runValid: boolean;

  @Input() canvasCommand: CanvasCommand;
  @Output() dataChangedEvent = new EventEmitter<CanvasCallback>();
  @Output() inputRequiredEvent = new EventEmitter<CanvasCallback>();
  @Output() notificationEvent = new EventEmitter<CanvasCallback>();

  changeLog: string[] = [];
  currentRotation = 0;
  resizeId = null;
  options = null;
  initialViewport = null;
  @ViewChild('canvasContainer', { static: false }) canvasContainerElement: ElementRef;

  ngOnInit() {
    const viewport = { height: 1000, width: 1680 };
    const drawingPosition = this.appSettings && this.appSettings.drawingPosition ? this.appSettings.drawingPosition : {
      rotate: 0,
      scale: 0,
      x: 0,
      y: 0,
      xr: 0,
      yr: 0,
      width: 1680,
      height: 1000,
      loaded: true
    }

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
      snapAngles: this.userSettings ? this.userSettings.snapAngles: '',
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

    this.MEPCanvas.init(this.options);

    if (this.activeAnnotations) {
      this.processAnnotationsChange();
    }


    this.MEPCanvas.setPosition(drawingPosition);
    this.MEPCanvas.changeMode({ name: 'Select' });
  }

  ngAfterViewInit() {
    this.initialViewport = this.calculateCanvasSize();
    // console.log('AFTER CANVAS SIZE: height: '+ this.calculateCanvasSize().height + ' width: ' + this.calculateCanvasSize().width );
    this.MEPCanvas.setViewport(this.initialViewport);
  }

  onCanvasResize(event: any) {
    clearTimeout(this.resizeId);
    this.resizeId = setTimeout(() => {
      this.canvasResized();
    }, 500);
  }
  canvasResized() {
    // const height = this.canvasContainerElement.nativeElement.offsetHeight;
    // const width = this.canvasContainerElement.nativeElement.offsetWidth;
    // this.MEPCanvas.setViewport({ width: width, height: height });
    this.MEPCanvas.setViewport(this.calculateCanvasSize());
  }

  calculateCanvasSize() {
    const height = this.canvasContainerElement.nativeElement.offsetHeight;
    const width = this.canvasContainerElement.nativeElement.offsetWidth;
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
            this.MEPCanvas.changeMode({ name: 'Select' });
          }
        }

        if (propName === 'rotationChange' && !changedProp.isFirstChange()) {
          // this.currentRotation = 0;
          this.processDrawingChange(this.activeDrawing);
        }

        if(propName === 'runValid'){
          this.MEPCanvas.setRunValid(changedProp.currentValue);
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
          this.MEPCanvas.changeMode(command);
          break;
        case TOOL_TYPE.annotation:
        case TOOL_TYPE.annotationList:
          this.MEPCanvas.changeTool(command.tool);
          break;
        case TOOL_TYPE.toggle:
          this.toggleTool(command);
          break;
        case TOOL_TYPE.simple:
          // executes command.command string on the MEPCanvas object, js treats it like a function call
          this.MEPCanvas[command.command](command.commandArgs);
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
        this.MEPCanvas.toggleShadows(tool.state);
        break;
      case COMMAND.toggleMode:
        this.MEPCanvas.changeMode(tool.tool);
        break;
      case COMMAND.togglePolar:
        this.MEPCanvas.setPolarMode(tool.state);
        break;
      default:
        console.log('No handler for toggle tool.command: ' + tool.command);
        break;
    }
  }

  toggleAnnotations(state) {
    if (state) {
      this.MEPCanvas.hideAnnotations();
    } else {
      this.MEPCanvas.showAnnotations();
    }
  }

  clearAnnotations() {
    this.MEPCanvas.clearAnnotations();
  }

  loadAnnotations(annotations) {
    this.MEPCanvas.loadAnnotations(annotations, null, null);
  }

  processAnnotationsChange() {
    this.clearAnnotations();
  }

  processDrawingChange(drawing) {
    if (drawing.rotation !== this.currentRotation && this.tempAnnotations.length === 0) {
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
            this.MEPCanvas.loadDrawing(this.activeDrawing);
          }
          if (callbackEvent.name === CANVAS_CALLBACK.drawingLoadedCallback) {
            // this.canvasResized();
            this.MEPCanvas.setViewport(this.initialViewport); //reset canvas to initial viewport to keep it from growing outside the visible area
          }
          break;
        default:
          console.log('Invalid callback event type');
      }
    }
  };
}
