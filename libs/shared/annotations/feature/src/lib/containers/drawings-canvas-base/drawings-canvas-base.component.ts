import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { ToolsService } from '@hcworkspace/canvas';
import { CanvasCommand, COMMAND } from '@hcworkspace/data-models/estimate-models';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { DrawingsFacade, Scale } from '@hcworkspace/shared/drawings/data-access';
import { DrawingListModel, FileUploadedEvent, FileUploadErrorEvent } from '@hcworkspace/shared/drawings/feature';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, combineLatest, BehaviorSubject } from 'rxjs';
import { distinctUntilChanged, filter, map, take, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { TakeoffToolbarComponent } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { EstimateLineItem, EstimateLineItemCreationConfig,TakeoffMode} from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-drawings-canvas-base',
  templateUrl: './drawings-canvas-base.component.html',
  styleUrls: ['./drawings-canvas-base.component.scss']
})
export class DrawingsCanvasBaseComponent implements OnInit, OnDestroy {
  @ViewChild('takeofftoolbar') toolbar: TakeoffToolbarComponent;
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
  isAddTakeoffBusy = false;
  activeCommandId:string;
  knownLength = {
    value: 0,
    uom: {
      id: '57868145abcf3357ba547073',
      name: 'Feet',
      abbreviation: 'ft',
      isMetric: false,
    },
  };
  activeDrawing=null;
  estimateLineItem: EstimateLineItem;
  formCancelled = false;
  formSubmitted = false;
  activeBottomPanel: string;
  currentRotation = 0;
  activeCommand: CanvasCommand = null;
  activeCommand$: Observable<CanvasCommand>;
  isNoDrawing = false;
  activeScale=null;
  @Output() rotationChangedEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() selectedDrawingChanged: EventEmitter<any> = new EventEmitter<any>();
  @Input() disabledCanvasToolbar: boolean;
  @Output() toolSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() scaleChanged: EventEmitter<any> = new EventEmitter<any>();
  @Output() calibrateClickedEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() onCanvasDrawingChanged: EventEmitter<any> = new EventEmitter<any>();
  TRIMBLE_BLUE_COLOR = '#084A91';
  isBottomPanelOpen = false;
  get headers$(): Observable<{ Authorization: string }> {
    return this.stateService.accessToken$.pipe(map((token) => ({ Authorization: `Bearer ${token}` })));
  }
  get uploadUrl() {
    return `${this.stateService.drawingsConvertURI}/convert`;
  }
  tools: Array<CanvasCommand>;
  takeoffMode: TakeoffMode = TakeoffMode.ContentSearch;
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
      this.activeCommand$ = this.stateService.activeCommand$;
  }
 

  ngOnInit(): void {
    this.scales$.pipe(take(1)).subscribe((data) => {
      this.isMetric = data[0]?.drawingUoM.isMetric;
      this.knownLength.uom = data[0]?.drawingUoM;
    });
    this.streamSelectedDrawing();
    this.streamActiveCanvasCommand();
    this.streamActiveScale();
    this.drawingsFacade.selectedDrawing$.pipe(takeWhile(_ => this.alive)).subscribe(selectedDrawing => {
      if (selectedDrawing) {
        this.annotationsFacade.loadAnnotationsForDrawing(selectedDrawing.id);
        this.activeDrawing = selectedDrawing; //triggers canvas load of drawing
        this.drawingsFacade.loadAllScales();
        this.onCanvasDrawingChanged.emit({ drawingId: selectedDrawing.id, isScaleSet: selectedDrawing.scaleId !== 'Not Set', isDigitalDrawing: selectedDrawing.isDigitalDrawing});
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
    //this.annotationsFacade.toggleCanvasRefresh(true);
    this.activeAnnotations = null;
    //this.stateService.selectDrawing(selectedDrawing.id);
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
  //canvastoolbar code
  setActiveCommand(command: CanvasCommand) {
    if (!command) {
      return;
    }

    if (command.executeImmediately) { 
      this.activeCommand = command;
    } else {
      this.stateService.addCanvasCommand(command);
    }
  }

  onToolSelected(command: CanvasCommand) {
    
    this.setActiveCommand(command);
    this.toolSelected.emit(command);
  }
  closeActiveBottomPanel() {
    this.isBottomPanelOpen = false;
    this.toolbar?.resetActiveElement();
    this.toggleManageWbsSlider(false);
  }
 

 

  private streamSelectedDrawing() {
    this.stateService.selectedDrawing$.pipe(takeWhile(() => this.alive)).subscribe((selectedDrawing) => {
      if (selectedDrawing) {
        this.stateService.loadAnnotationsForDrawing(selectedDrawing.id);
        this.activeDrawing = selectedDrawing; //triggers canvas load of drawing
        this.isNoDrawing = this.activeDrawing.isDigitalDrawing === false;
        this.stateService.loadAllScales();

        // Manage bottom panel for uploaded drawings
        if (!this.isNoDrawing && selectedDrawing.scaleId && selectedDrawing.scaleId == "Not Set") {
          this.closeActiveBottomPanel();
          this.activeBottomPanel = null;
        }
      }
    });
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

  calculateScaleMultiplierRatio = (newScale: Scale, oldScale: Scale) => this.getScaleMultiplier(newScale) / this.getScaleMultiplier(oldScale);
  getScaleMultiplier(scale: Scale) {
    if (!scale) {
      return null;
    }
    const scaleMultiplier = scale.drawingLength / scale.screenLength / 96;
    return scale.drawingUoM?.isMetric ? scaleMultiplier * 2.54 : scaleMultiplier;
  }

  
 
  streamActiveCanvasCommand() {
    this.activeCommand$.pipe(takeWhile(() => this.alive)).subscribe(command => {
      if (command?.executeImmediately) {
        this.activeCommandId = command?.id;
        this.activeCommand = command;
      }
    });
  }

  toggleManageWbsSlider(isOpened: boolean) {
    this.stateService.toggleManageWbsSlider(isOpened);
  }
}
