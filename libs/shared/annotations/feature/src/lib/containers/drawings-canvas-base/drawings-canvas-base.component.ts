import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { AnnotationObjectInfo, ToolsService } from '@hcworkspace/canvas';
import {
  CANVAS_CALLBACK,
  CanvasCallback,
  CanvasCommand,
  COMMAND,
  KEY_BINDING_ACTION
} from '@hcworkspace/data-models/estimate-models';
import { Annotation, AnnotationGroup, AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { DrawingsFacade, Scale } from '@hcworkspace/shared/drawings/data-access';
import { DrawingListModel, FileUploadedEvent, FileUploadErrorEvent } from '@hcworkspace/shared/drawings/feature';
import { TranslocoService } from '@ngneat/transloco';
import { Guid } from 'guid-typescript';
import { BehaviorSubject, combineLatest, Observable, of } from 'rxjs';
import { map, take, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { CanvasToolbarComponent } from '../../components/canvas-toolbar/canvas-toolbar.component';
import { defaultKnownLength } from '../../utils/constants/default-known-length.model';
import { getDefaultScale } from '../../utils/constants/default-scale.model';
import * as _ from 'lodash';
import { CreateWorkspacePopupComponent } from '../../components/create-workspace-popup/create-workspace-popup.component';

@Component({
  selector: 'mep-drawings-canvas-base',
  templateUrl: './drawings-canvas-base.component.html',
  styleUrls: ['./drawings-canvas-base.component.scss']
})
export class DrawingsCanvasBaseComponent implements OnInit, OnDestroy {
  @ViewChild(CreateWorkspacePopupComponent) createWorkspacePopupComponent: CreateWorkspacePopupComponent;

  alive = true;
  drawings$: Observable<any>;
  activeDrawing$: Observable<any> = this.stateService.selectedDrawing$.pipe(takeWhile(() => this.alive));
  drawingToDelete = null;
  scales$: Observable<Scale[]>;
  drawingsAndConversions$: Observable<any>;
  drawingSearchText: BehaviorSubject<string> = new BehaviorSubject("");
  drawingSearchText$ = this.drawingSearchText.asObservable();

  isActiveTakeoff: boolean;
  //There is a possible scope to improve this assertion a bit. Instead we could select the activeCommand state for props type=Simple  c??? Ref your stash.
  isActiveTakeoff$: Observable<boolean> = this.annotationsFacade.takeoffActive$;

  selectedEstimateId = null;
  userId = null;
  activeAnnotations = null;
  isDeleteDialogVisible = false;
  isRemoveDialogVisible = false;
  tabs = [
    {
      name: 'tab1',
      selected: true,
    },
  ];
  isScaleSet = false;
  isMetric = false;
  activeCommandId:string;
  knownLength : any = defaultKnownLength;
  activeDrawing = null;
  currentRotation = 0;
  activeCommand: CanvasCommand = null;
  activeCommand$: Observable<CanvasCommand>;
  activeScale = null;
  // calibration variables
  isCalibrateCanvasClicked = false;
  isCalibratePaneVisible = false;
  isCalibrationSet = false;
  currentScale = null;

  userSettings$: Observable<any> = of(  /* this.stateService.myUserSettings$; */
    {
        userId: this.userId,
        activeIndustry: 0,
        activeJobid: '',
        activeDrawingid: '',
        activeLayerId: '',
        activeStyleId: '',
        drawingPosition: '',
        shadowsEnabled: false,
        adderValue: 0,
        showOnDrawing: true,
        keybindings: this.getDefaultKeybindings(),
        snapAngles: this.getSnapAngles(45)
      }
  )

  @Input() calculatedScale:any;
  @ViewChild('canvasToolbar') canvasToolbar: CanvasToolbarComponent;
  @Output() afterCalibrationComplete: EventEmitter<any> = new EventEmitter<any>();
  // --------
  @Output() scaleChanged: EventEmitter<any> = new EventEmitter<any>();
  @Output() canvasDrawingChanged: EventEmitter<any> = new EventEmitter<any>();

  get headers$(): Observable<{ Authorization: string }> {
    return this.stateService.accessToken$.pipe(map((token) => ({ Authorization: `Bearer ${token}` })));
  }
  get uploadUrl() {
    return `${this.stateService.drawingsConvertURI}/convert`;
  }
  tools: Array<CanvasCommand>;

/*Canvas*/
  @Output() runEnded: EventEmitter<any> = new EventEmitter<any>();
  @Output() canvasAnnotationsUpdated: EventEmitter<any> = new EventEmitter<any>();
  @Output() canvasAnnotationsDeleted: EventEmitter<any> = new EventEmitter<any>();

  @Input() selectedItemId: any; // Defines the item id to associate the annotation with.
  activeRun: any;
  public isDeleteTakeoffDialogVisible = false;
  public takeoffIdToDelete = null;
  annotationGroups;
  canvasRefreshEnabled: boolean
  /*****/


  constructor(
    private annotationObjectInfo: AnnotationObjectInfo,
    public stateService: StateService,
    public annotationsFacade: AnnotationsFacade,
    private toolsService: ToolsService,
    private translocoService: TranslocoService,
    private drawingsFacade:DrawingsFacade

  ) {

    this.scales$ = stateService.allScales$;
    this.tools = this.toolsService.getCanvasTools();
    this.activeCommand$ = this.annotationsFacade.activeCanvasCommand$;
  }


  ngOnInit(): void {
    this.scales$.pipe(take(1)).subscribe((data) => {
      this.isMetric = data[0]?.drawingUoM.isMetric;
      this.knownLength.uom = data[0]?.drawingUoM;
    });
    this.streamActiveCanvasCommand();
    this.streamActiveScale();
    // List of drawings for the ng select dropdown
    this.drawings$ = combineLatest([this.stateService.selectedDrawing$, this.stateService.allDrawings$, this.drawingSearchText$]).pipe(
      map(([selectedDrawing, allDrawings, searchText]) => {
        let sortedFiltered = [];
        if (allDrawings && allDrawings.length > 0) {
          if (searchText === "") {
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
            sortedFiltered.splice(ndIndex + 1, 1);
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

    this.activeDrawing$.subscribe( drawing => {
      this.annotationsFacade.toggleCanvasRefresh(true);
      this.activeDrawing = drawing;
      this.isScaleSet = !!drawing.scaleId && drawing.scaleId !== 'Not Set';

      this.canvasDrawingChanged.emit({
        drawingId: drawing.id,
        isScaleSet: this.isScaleSet,
        isDigitalDrawing: drawing.isDigitalDrawing
      });
    });

    // List of drawings for upload drawings dialog, needs to include "conversions" list to show converting progress
    this.drawingsAndConversions$ = combineLatest([
      this.stateService.allDrawings$,
      this.stateService.convertingDrawings$,
    ]).pipe(
      map(([allDrawings, convertingDrawings]) => {
        allDrawings = allDrawings && allDrawings.length > 0 ? allDrawings : [];
        return [...allDrawings.filter((d) => d.isDigitalDrawing), ...convertingDrawings];
      })
    );

    this.stateService.selectedEstimateId$
    .pipe(takeWhile(() => this.alive))
    .subscribe((estimateId) => (this.selectedEstimateId = estimateId));

    this.isActiveTakeoff$.subscribe(isActive => this.isActiveTakeoff = isActive);

    this.annotationsFacade.flattenedAnnotations$.subscribe(da => this.activeAnnotations = { ...da });

    //scale may be null for the first time.
    this.stateService.currentDrawingScale$
    ?.pipe(takeWhile(() => this.alive))
    .subscribe((scale) => (this.currentScale = scale));

    this.annotationsFacade.annotationGroups$.pipe(takeWhile(() => this.alive))
        .subscribe(annotationGroups => this.annotationGroups = annotationGroups);

    this.annotationsFacade.isCanvasRefreshEnabled$.subscribe( isCanvasRefreshEnabled => this.canvasRefreshEnabled = isCanvasRefreshEnabled);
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

  onDrawingSearchChanged(searchText: string) {
    this.drawingSearchText.next(searchText);
  }

  /*Fires when the drawing is changed from the drawings tab.
    1. When the selected drawing is 'No Drawing' then the canvas toolbar is disabled and HCUI should enable the takeoff toolbar but not expand it
    2. When the scale is not set on the selected drawing and it isn't a 'No Drawing' then it should open the scale selector
  */
  onSelectedDrawingChanged = (selectedDrawing) => {
    // ensure we do a full refresh in case anything else incorrectly set refresh to false
    //this.drawingsFacade.clearSelectedDrawing();
    this.drawingsFacade.selectDrawing(selectedDrawing.id);
    this.activeAnnotations = null;
    this.annotationsFacade.loadAnnotationsForDrawing(selectedDrawing.id);

    this.drawingsFacade.loadAllScales();
    this.isScaleSet = !!selectedDrawing.scaleId && selectedDrawing.scaleId !== 'Not Set';
    //If the scale is not set on the drawing you have selected, then open the scale selector dropdown.
    if (!this.isScaleSet){
      setTimeout(() => {
        this.canvasToolbar.openScaleSelector();
      }, 5);
    }

    // this.canvasDrawingChanged.emit({
    //   drawingId: selectedDrawing.id,
    //   isScaleSet: this.isScaleSet,
    //   isDigitalDrawing: selectedDrawing.isDigitalDrawing
    // });
  };

  //Required on the template by the canvas toolbar.
  get isNoDrawing() {
    return !this.activeDrawing?.isDigitalDrawing;
  }

  deleteDrawing(drawing: DrawingListModel) {
    this.activeAnnotations = null; //should call the clear active annotations on the facade instead.
    this.stateService.deleteDrawing(drawing.id);
    this.isDeleteDialogVisible = false;
    this.drawingToDelete = null;
  }

  async onDeleteDrawing(drawing: DrawingListModel) {
    const canDeleteDrawing = await this.stateService.canDeleteDrawing(drawing.id).pipe(take(1)).toPromise();

    if (canDeleteDrawing) {
      this.isDeleteDialogVisible = true;
      this.isRemoveDialogVisible = false;
      this.drawingToDelete = drawing;
    } else {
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

  //canvas toolbar code
  setActiveCommand(command: CanvasCommand) {
    if (!command) {
      return;
    }
    this.activeCommand = command;
    this.annotationsFacade.setActiveCanvasCommand(command);
  }

  onToolSelected(command: CanvasCommand) {
    this.setActiveCommand(command);
  }

  onRotationChangedEvent(event) {
    this.currentRotation = this.activeDrawing.rotation;
    //This doesn;t need to be emitted once canvas is moved.
  }

  //drawing select related
  // NOTE: This will need some more logic, take a look at old takeoff.component.ts function of the same name.
  streamActiveScale() {
    this.stateService.activeDrawingScale$.pipe(takeWhile(() => this.alive)).subscribe((activeScale) => {
      this.isScaleSet = !!activeScale;
      const scaleToSet = this.isScaleSet ? activeScale : getDefaultScale(this.translocoService.translate('graphicalTakeoff.drawingScale.noScaleSet'));
      this.setScaleOnCanvas(scaleToSet);
    });
  }

  setScaleOnCanvas(scale: Scale) {
    this.activeScale = scale;
    const command = this.toolsService.buildSimpleCommand(COMMAND.setDrawingScale, scale, {
      displayName: 'set Scale',
      cssIcon: 'far fa-meh',
      executeImmediately: true,
      blocking: false
    });
    this.setActiveCommand(command);
  }

  //canvas toolbar related
  //Emits when the scale is changed on the canvas-toolbar.
  onScaleChanged = (scaleData) => {
    this.stateService.setScaleOnDrawing(scaleData.newScale, this.activeDrawing);
    this.scaleChanged.emit(scaleData);
    this.isScaleSet = true;
  };

  streamActiveCanvasCommand() {
    this.activeCommand$.pipe(takeWhile(() => this.alive)).subscribe(command => {
      if (command?.executeImmediately) {
        this.activeCommandId = command?.id;
        this.activeCommand = command;
      }
    });
  }


  //Calibration related
  canvasClickHandler = () => {
    if (!this.isCalibrateCanvasClicked) {
      this.isCalibrateCanvasClicked = true;
    } else {
      this.isCalibrationSet = true;
      setTimeout(() => {
        const inputElement = document.getElementById('paneInput');
        inputElement.focus();
      }, 5);
    }
  };

  setCalibrationEnabled() {
    const canvas = document.getElementsByClassName('upper-canvas')[0];
    canvas.classList.add('canvas-calibrate');
    canvas.addEventListener('click', this.canvasClickHandler);
  }

  setCalibrationDisabled() {
    this.isCalibrationSet = false;
    const canvas = document.getElementsByClassName('upper-canvas')[0];
    canvas.removeEventListener('click', this.canvasClickHandler);
    this.isCalibrateCanvasClicked = false;
    canvas.classList.remove('canvas-calibrate');
  }

  onCalibrateClicked = ($event) => {
    this.setCalibrationEnabled();
    this.isCalibratePaneVisible = true;
    this.onCalibrateScaleEvent($event);
  };

  onCalibrateCancel() {
    this.isCalibratePaneVisible = false;
    this.onCancelCalibrateScaleEvent();
    setTimeout(() => {
      this.canvasToolbar.openScaleSelector();
    }, 5);
  }

  onCalibrateInputChanged = (knownLengthValue) => {
    this.knownLength.value = knownLengthValue;
    const command = this.toolsService.buildSimpleCommand(COMMAND.setCalibrateKnownLength, this.knownLength, {
      displayName: 'set Scale',
      cssIcon: 'far fa-meh',
      executeImmediately: true,
      blocking: false,
    });
    this.setActiveCommand(command);
  };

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
      this.afterCalibrationComplete.emit({
        currentScale: this.currentScale,
        calculatedScale: this.calculatedScale,
        activeDrawing: this.activeDrawing
      });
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
      blocking: false,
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
      blocking: false,
    });
    this.setActiveCommand(command);
  }

  // updateAnnotationsAndEstimateItemsForScaleChange(oldScale, newScale, drawingId) {
  //   if (this.activeAnnotations?.objects.length > 0) {
  //     const scaleMultiplier = this.calculateScaleMultiplierRatio(newScale, oldScale);

  //     this.graphicalTakeoffFacade.updateScale(drawingId, scaleMultiplier);
  //   }
  // }
  //---------------------------------------------------------

  clearActiveCommand(commandId) {
    this.activeCommandId = null;
    this.activeCommand = null;
  }

  endRun() {
    this.runEnded.emit();
    // Simply Emit the endRunEvent and let HCUI/LC take care of this.
    // if (this.takeoffMode === TakeoffMode.NewCustomItem) {
    //   this.takeoffBottomPanel.graphicalTakeoffCustomItemsOverview.takeoffAddCustomItem.itemQuantity.onFormSubmit();
    // } else {
    //   this.takeoffAddItemComponent.itemQuantity.onFormSubmit();
    // }
  }

  extractRawShapes(objects, isTakeoffAnnotation, isAnUpdate = false) {
    const rawShapes: Annotation[] = [];
    for (const obj of objects) {
      const parsedObject: Annotation = JSON.parse(obj.rawShape);
      if (isTakeoffAnnotation && !isAnUpdate) {
        parsedObject.takeoffId = this.selectedItemId;
      }
      rawShapes.push(parsedObject);
    }
    //for every click rawShapes returns all the shapes in the group
    return rawShapes;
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
      case CANVAS_CALLBACK.endRunCallBack:
        this.endRun();
        break;
      case CANVAS_CALLBACK.getCurrentRunCallBack:
        if (this.activeCommand) {
          this.activeRun = event.data.currentRun;
          const rawShapes = this.extractRawShapes(this.activeRun, true);
          //Dispatch an action to update the current 'Annotation' object
          this.annotationsFacade.updateCurrentAnnotationGroup(rawShapes);
        }
        break;
      case CANVAS_CALLBACK.deleteAnnotationCallBack:
        if (event.data?.takeoffId) {
          this.takeoffIdToDelete = event.data?.takeoffId
          this.isDeleteTakeoffDialogVisible = true;
        }
        else {
          this.annotationsFacade.deleteAnnotationGroupById(event.data.groupId);
        }

        break;
    }
  }

  onDataChanged(event: any) {
    if (event && event.action !== null) {
      const objects = event?.data?.objects;

      switch (event.action) {
        case 'save':
          // Save and Edit non-takeoff annotations
          // Note highlighter is not implemented. For one thing it probably needs an event fired in mouseup, eg:
          // self.canvas.fire(self.EVENTS.newObjectAdded, circle);
          const isNonTakeoffAnnotation = !this.annotationObjectInfo.isTakeoffType(objects[0]);
          if (isNonTakeoffAnnotation) {
            const annotations: Annotation[] = this.extractRawShapes(objects, false);
            const annotationGroup: AnnotationGroup = {
              id: objects[0].groupId, // can't use estimateLineItemId, this provides consistent value whether insert or update
              drawingId: this.activeDrawing.id,
              estimateId: this.selectedEstimateId,
              measureType: null,
              estimateLineItemId: null,
              annotations: annotations,
            };
            this.annotationsFacade.saveNonTakeoffAnnotations(annotationGroup);
          }
          else {
            const options = event.data.options;
            if (options.runEnded === false && options.isNew === false && event.data.objects.length > 0 && event.data.objects[0].takeoffId) {
              // Avoid canvas refresh when annotationGroups.annotationGroup.annotations is updated. Use a new object, avoids ngOnChanges in canvas.
              const annotationGroupsCopy = _.cloneDeep(this.annotationGroups);
              const annotationGroup = annotationGroupsCopy.find(
                  (group) => group.estimateLineItemId === event.data.objects[0].takeoffId
              );
              const quantity = event.data.groupCount.countedLength === 0
                  ? event.data.groupCount.countedCount
                  : event.data.groupCount.countedLength;

              if (annotationGroup) {
                annotationGroup.annotations = <any>this.extractRawShapes(event.data.objects, true, true);
                this.canvasAnnotationsUpdated.emit({ annotationGroup, quantity });
              }
            }
          }
          break;
      }
    }
  }

  onCanvasInputRequiredEvent(event: CanvasCallback) {
    switch (event?.name) {
      case CANVAS_CALLBACK.createWorkspaceCallback:
        this.createWorkspacePopupComponent.display(event.data);
        break;
    }
  }

  getDefaultKeybindings() {
    const bindings = {};
    bindings[KEY_BINDING_ACTION.pan] = 'p';
    bindings[KEY_BINDING_ACTION.select] = 's';
    bindings[KEY_BINDING_ACTION.count] = 'c';
    bindings[KEY_BINDING_ACTION.length] = 'l';
    bindings[KEY_BINDING_ACTION.polygon] = 'a';
    bindings[KEY_BINDING_ACTION.search] = 'f';
    bindings[KEY_BINDING_ACTION.disconnect] = 'g';
    bindings[KEY_BINDING_ACTION.uncount] = 'Shift';
    bindings[KEY_BINDING_ACTION.adder] = 'Space';
    bindings[KEY_BINDING_ACTION.polar] = 'Control';
    return bindings;
  }

  //Feed these values in from the settings management epic
  getDefaultUserSettings(userId) {
    return {
      userId: userId,
      activeIndustry: 0,
      activeJobid: '',
      activeDrawingid: this.activeDrawing?.id,
      activeLayerId: '',
      activeStyleId: '',
      drawingPosition: '',
      shadowsEnabled: false,
      adderValue: 0,
      showOnDrawing: true,
      keybindings: this.getDefaultKeybindings(),
      snapAngles: this.getSnapAngles(45)
    };
  }

  getSnapAngles(interval) {
    const snapAngles = [];
    for (let i = 0; i <= 360; i += interval) {
      snapAngles.push(i);
    }

    return snapAngles;
  }

  onDeleteTakeoffDialogHidden() {
    this.isDeleteTakeoffDialogVisible = false;
  }

  deleteAnnotations() {
    //Dispatch actions to delete annotations
    this.canvasAnnotationsDeleted.emit(this.takeoffIdToDelete)
  }

  toggleCanvasRefresh(){
    this.annotationsFacade.toggleCanvasRefresh(true);
  }

}
