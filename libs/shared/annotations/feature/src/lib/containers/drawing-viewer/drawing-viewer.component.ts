import { Component, OnInit, ViewChild } from '@angular/core';
import { CanvasComponent } from '@hcworkspace/shared/canvas-framework/feature';
import { StateService } from '../../application-services/state.service';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { BehaviorSubject, combineLatest, Observable, Subject } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { SubJob } from '@hcworkspace/shared/estimates/model';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { AnnotationSerializer } from '@hcworkspace/shared/annotations/util';
import { DrawingViewToolbarComponent } from '../../components/drawing-view-toolbar/drawing-view-toolbar.component';
import { DrawingViewerStore } from './store/drawing-viewer.component.store';
import { ActivatedRoute } from '@angular/router';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { CanvasCommand } from '@hcworkspace/shared/canvas-framework/model';
import { Message, MultiWindowService } from 'ngx-multi-window';

@Component({
  selector: 'mep-drawing-viewer',
  templateUrl: './drawing-viewer.component.html',
  styleUrls: ['./drawing-viewer.component.scss'],
  providers: [DrawingViewerStore]
})
export class DrawingViewerComponent implements OnInit {
  @ViewChild(CanvasComponent) canvasComponent: CanvasComponent;
  @ViewChild(DrawingViewToolbarComponent) drawingViewToolbarComponent: DrawingViewToolbarComponent;

  activeDrawing: Drawing = null;
  activeAnnotations: { objects: any[] } = null;
  activeCommand: CanvasCommand = null;
  activeCommand$: Observable<CanvasCommand>;
  annotations$: Observable<AnnotationGroup[]>;
  annotationGroups: AnnotationGroup[];
  canvasRefreshEnabled: boolean;
  currentRotation = 0;
  drawingChanged = false;
  drawings$: Observable<any>;
  drawingSearchText: BehaviorSubject<string> = new BehaviorSubject('');
  drawingAndScale$: Observable<Drawing>;
  drawingSearchText$ = this.drawingSearchText.asObservable();
  private selectedSubJob: SubJob;
  tabs = [
    {
      name: 'tab1',
      selected: true,
    },
  ];
  readonly unsubscribe = new Subject();

  constructor(
    private stateService: StateService,
    private annotationsFacade: AnnotationsFacade,
    private estimateFacade: EstimatesFacade,
    private annotationSerializer: AnnotationSerializer,
    public drawingViewerStore: DrawingViewerStore,
    public activeRoute: ActivatedRoute,
    public  multiWindowService: MultiWindowService,
  ) {
    this.activeCommand$ = this.annotationsFacade.activeCanvasCommand$;
  }

  ngOnInit() {
    this.startSubscriptions();
    this.defineObservables();
  }

  startSubscriptions() {
    this.stateService.selectedEstimateId$.pipe(takeUntil(this.unsubscribe)).subscribe((estimateId) => {
      this.drawingViewerStore.loadDrawingsForEstimate(estimateId);
    });
    this.activeRoute.queryParams.subscribe(params => {
      if (params.drawingId) {
        this.drawingViewerStore.updateSelectedDrawing(params.drawingId);
      }
    });
    this.drawingViewerStore.getSelectedDrawing()
      .pipe((takeUntil(this.unsubscribe)),
        filter((drawing) => !!drawing)
      )
      .subscribe((drawing) => {
        this.annotationsFacade.toggleCanvasRefresh(true); // seems unecessary, default state should be true
        this.canvasRefreshEnabled = this.drawingChanged = (this.activeDrawing?.id !== drawing?.id);
        this.activeDrawing = drawing;
        this.activeAnnotations = null;
        this.drawingViewerStore.selectedDrawingId$.pipe(takeUntil(this.unsubscribe)).subscribe((drawingId) => {
          this.drawingViewerStore.loadAnnotationsForDrawing(drawingId);
          this.retrieveNotification(drawingId);
        });
      });
    combineLatest([
      this.drawingViewerStore.annotations$,
      this.estimateFacade.selectedSubJob$
    ])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([annotationGroups, selectedSubJob]) => {
        this.selectedSubJob = selectedSubJob;
        this.annotationGroups = this.selectedSubJob ? annotationGroups.filter(annotationGroup => annotationGroup.subJobId === this.selectedSubJob.id) : annotationGroups;
        this.loadAnnotations();
      });

    this.annotationsFacade.isCanvasRefreshEnabled$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((isCanvasRefreshEnabled) =>
        this.canvasRefreshEnabled = isCanvasRefreshEnabled
      );
  }
  retrieveNotification(drawingId) {
    this.multiWindowService.onMessage().subscribe((message) => {
      if (message.data.drawingId === drawingId) {
        this.drawingViewerStore.loadAnnotationsForDrawing(drawingId);
      }
    });  
  }
  loadAnnotations() {
    const objects = this.annotationGroups
      .map((group) => this.annotationSerializer.ungroup(group))
      .reduce((prev, current) => [...prev, ...current], []); // this would be Array.flat, but it's only supported on es2019
    // Change detection in canvas component will "batch" these together (canvasRefreshEnabled and activeAnnotations)
    // However, if we have loaded annotations when loading or changing drawing, the refresh value needs to be true
    this.canvasRefreshEnabled = this.drawingChanged;
    this.activeAnnotations = { objects };
    this.drawingChanged = false;
  }

  get hasVisibleAnnotations(): boolean {
    return this.activeAnnotations?.objects?.filter((annotation) => annotation.hidden !== true).length > 0;
  }

  defineObservables() {
    this.drawings$ = combineLatest([
      this.drawingViewerStore.drawingsList$,
      this.drawingSearchText$,
    ]).pipe(
      map(([allDrawings, searchText]) => {
        let sortedFiltered = [];
        if (allDrawings && allDrawings.length > 0) {
          if (searchText === '') {
            sortedFiltered = allDrawings;
          } else {
            sortedFiltered = allDrawings.filter((drawing) =>
              drawing.name.toLowerCase().includes(searchText.toLowerCase())
            );
          }
          sortedFiltered = sortedFiltered.sort((a, b) => (a.order > b.order ? 1 : a.order < b.order ? -1 : 0));
          // Now manually reorder "No Drawing" to the head/top of the list
          const ndIndex = sortedFiltered.findIndex((drawing) => drawing.order === 1000000);
          if (ndIndex > -1) {
            sortedFiltered.unshift(sortedFiltered[ndIndex]);
            sortedFiltered.splice(ndIndex + 1, 1);
          }
        }
        return sortedFiltered;
      })
    );

    this.drawingAndScale$ = combineLatest([this.drawings$, this.stateService.allScales$]).pipe(
      map(([drawings, oldScales]) => {
        return drawings.map((drawing) => {
          if (!drawing.scale && drawing.scaleId !== 'Not Set') {
            const oldScale = oldScales.find((x) => x.id === drawing.scaleId);
            return { ...drawing, scale: oldScale };
          }
          return drawing;
        });
      })
    );
  }

  processCommand(command: CanvasCommand) {
    if (!command) {
      return;
    }
    this.canvasComponent.processCommand(command);
  }

  onRotationChangedEvent(event) {
    this.activeDrawing.rotation = event;
    this.currentRotation = this.activeDrawing.rotation;
  }
  onToolSelected = (command: CanvasCommand) => this.processCommand(command);

  onDrawingSearchChanged(searchText: string) {
    this.drawingSearchText.next(searchText);
  }

  
  onSelectedDrawingChanged = (selectedDrawing) => {
    this.drawingViewerStore.updateSelectedDrawing(selectedDrawing.id);
  };

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
