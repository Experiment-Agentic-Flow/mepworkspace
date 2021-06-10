import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { ToolsService } from '@hcworkspace/canvas';
import { CanvasCommand, COMMAND } from '@hcworkspace/data-models/estimate-models';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { DrawingsFacade, Scale } from '@hcworkspace/shared/drawings/data-access';
import { DrawingListModel, FileUploadedEvent, FileUploadErrorEvent } from '@hcworkspace/shared/drawings/feature';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, combineLatest, BehaviorSubject } from 'rxjs';
import { distinctUntilChanged, map, take, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { defaultKnownLength } from '../../utils/constants/default-known-length.model';
import { Guid } from 'guid-typescript';
import { CanvasToolbarComponent } from '@hcworkspace/shared/annotations/feature';
@Component({
  selector: 'mep-drawings-canvas-base',
  templateUrl: './drawings-canvas-base.component.html',
  styleUrls: ['./drawings-canvas-base.component.scss']
})
export class DrawingsCanvasBaseComponent implements OnInit, OnDestroy {
  alive = true;
  drawings$: Observable<any>;
  activeDrawing$: Observable<any>;
  drawingToDelete = null;
  scales$: Observable<Scale[]>;
  drawingsAndConversions$: Observable<any>;
  drawingSearchText: BehaviorSubject<string> = new BehaviorSubject("");
  drawingSearchText$ = this.drawingSearchText.asObservable();

  isActiveTakeoff: boolean;
  isActiveTakeoff$: Observable<boolean> = this.annotationsFacade.currentAnnotation$.pipe(
    takeWhile(_ => this.alive),
    map(annotationGroup => annotationGroup?.annotations?.length > 0 || false)
  );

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
  activeDrawing=null;
  currentRotation = 0;
  activeCommand: CanvasCommand = null;
  activeCommand$: Observable<CanvasCommand>;
  isNoDrawing = false;
  activeScale=null;
  // calibration variables 
  isCalibrateCanvasClicked = false;
  isCalibratePaneVisible = false;
  isCalibrationSet = false;
  currentScale = null;
  @Input() calculatedScale:any;
  @ViewChild('canvasToolbar') canvasToolbar: CanvasToolbarComponent;
  @Output() afterCalibrationComplete: EventEmitter<any> = new EventEmitter<any>();
  // --------
  @Output() rotationChangedEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() selectedDrawingChanged: EventEmitter<any> = new EventEmitter<any>();
  @Input() disabledCanvasToolbar: boolean;
  @Output() scaleChanged: EventEmitter<any> = new EventEmitter<any>();
  @Output() calibrateClickedEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() canvasDrawingChanged: EventEmitter<any> = new EventEmitter<any>();
  get headers$(): Observable<{ Authorization: string }> {
    return this.stateService.accessToken$.pipe(map((token) => ({ Authorization: `Bearer ${token}` })));
  }
  get uploadUrl() {
    return `${this.stateService.drawingsConvertURI}/convert`;
  }
  tools: Array<CanvasCommand>;
  constructor(
    public stateService: StateService,
    private annotationsFacade: AnnotationsFacade,
    private toolsService: ToolsService,
    private translocoService: TranslocoService,
     private drawingsFacade:DrawingsFacade

  ) {

    this.scales$ = stateService.allScales$;
    this.activeDrawing$ = this.stateService.selectedDrawing$.pipe(
      takeWhile(() => this.alive),
      distinctUntilChanged());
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
    this.drawingsFacade.selectedDrawing$.pipe(takeWhile(_ => this.alive)).subscribe(selectedDrawing => {
      if (selectedDrawing) {
        this.annotationsFacade.loadAnnotationsForDrawing(selectedDrawing.id);
        this.activeDrawing = selectedDrawing; //triggers canvas load of drawing
        this.drawingsFacade.loadAllScales();
        this.canvasDrawingChanged.emit({ drawingId: selectedDrawing.id, isScaleSet: selectedDrawing.scaleId !== 'Not Set', isDigitalDrawing: selectedDrawing.isDigitalDrawing});
      }

    });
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

  onselectedDrawingChanged = (selectedDrawing) => {
    // ensure we do a full refresh in case anything else incorrectly set refresh to false
    this.annotationsFacade.toggleCanvasRefresh(true);
    this.activeAnnotations = null;
    this.stateService.selectDrawing(selectedDrawing.id);
    this.selectedDrawingChanged.emit(selectedDrawing);
  };

  deleteDrawing(drawing: DrawingListModel) {
    this.activeAnnotations = null;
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
    this.rotationChangedEvent.emit(this.currentRotation)
  }

  //drawing select related
  // NOTE: This will need some more logic, take a look at old takeoff.component.ts function of the same name.
  streamActiveScale() {
    this.stateService.activeDrawingScale$.pipe(takeWhile(() => this.alive)).subscribe((activeScale) => {
      if (!activeScale) {
        const defaultScale = {
          id: 'defaultscale',
          identifier: {},
          name: this.translocoService.translate('graphicalTakeoff.drawingScale.noScaleSet'),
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
        this.isScaleSet = false;
        this.setScale(defaultScale);
      }
      else {
        this.isScaleSet = true;
        this.setScale(activeScale);
      }
    });
  }
  setScale(scale: Scale) {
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
  onScaleChanged = (scaleData) => {
    this.stateService.setScale(scaleData.newScale, this.activeDrawing);
    this.scaleChanged.emit(scaleData)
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
  
    onCalibrateInputChanged = ($event) => {
      this.knownLength.value = $event;
      this.onCalibrateKnownLengthChangedEvent(this.knownLength);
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
  
    onCalibrateKnownLengthChangedEvent(event: any) {
      const command = this.toolsService.buildSimpleCommand(COMMAND.setCalibrateKnownLength, event, {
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
  
}
