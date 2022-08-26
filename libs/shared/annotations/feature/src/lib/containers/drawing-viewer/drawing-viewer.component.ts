import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { AnnotationGroup, DetachedMessage } from '@hcworkspace/shared/annotations/model';
import { AnnotationSerializer } from '@hcworkspace/shared/annotations/util';
import { CanvasComponent } from '@hcworkspace/shared/canvas-framework/feature';
import { CanvasCallback, CanvasCommand } from '@hcworkspace/shared/canvas-framework/model';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { NOT_SET_SCALE_ID } from '@hcworkspace/shared/scales/model';
import { SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { CanvasCallbackHandler } from '../../services/canvas-callback.handler';
import { MultiWindowService } from 'ngx-multi-window';
import { BehaviorSubject, combineLatest, Observable, Subject } from 'rxjs';
import { distinctUntilChanged, filter, map, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { DrawingViewToolbarComponent } from '../../components/drawing-view-toolbar/drawing-view-toolbar.component';
import { DrawingViewerStore } from './store/drawing-viewer.component.store';

@Component({
  selector: 'mep-drawing-viewer',
  templateUrl: './drawing-viewer.component.html',
  styleUrls: ['./drawing-viewer.component.scss'],
  providers: [DrawingViewerStore],
})
export class DrawingViewerComponent implements OnInit, OnDestroy {
  @ViewChild(CanvasComponent) canvasComponent: CanvasComponent;
  @ViewChild(DrawingViewToolbarComponent) drawingViewToolbarComponent: DrawingViewToolbarComponent;
  @Output() cancelCurrentTakeoff: EventEmitter<any> = new EventEmitter<any>();

  activeDrawing: Drawing = null;
  activeAnnotations: { objects: any[] } = null;
  activeCommand: CanvasCommand = null;
  activeCommand$: Observable<CanvasCommand>;
  annotations$: Observable<AnnotationGroup[]>;
  annotationGroups: AnnotationGroup[];
  canvasRefreshEnabled = false;
  currentRotation = 0;
  drawingChanged = false;
  drawings$: Observable<any>;
  drawingSearchText: BehaviorSubject<string> = new BehaviorSubject('');
  drawingAndScale$: Observable<Drawing>;
  drawingSearchText$ = this.drawingSearchText.asObservable();
  private selectedSubJob: SubJob;

  filterAndViewsPanelTitleText: string;
  isFilterAndViewsPanelOpen = false;
  selectedEstimateId = null;
  showViews = false;
  tabs = [
    {
      name: 'tab1',
      selected: true,
    },
  ];
  readonly unsubscribe = new Subject();
  displayCanvasToolbar = false;
  activeStyle: any;

  constructor(
    private activatedRoute: ActivatedRoute,
    private annotationSerializer: AnnotationSerializer,
    private canvasCallbackHandler: CanvasCallbackHandler,
    private drawingViewerStore: DrawingViewerStore,
    private multiWindowService: MultiWindowService,
    private annotationsFacade: AnnotationsFacade,
    private stateService: StateService,
    private toastService: ToastService,
    private translocoService: TranslocoService
  ) {
    this.activeCommand$ = this.annotationsFacade.activeCanvasCommand$;
  }

  ngOnInit() {
    this.startSubscriptions();
    this.defineObservables();
  }

  startSubscriptions() {
    this.stateService.selectedOrDefaultStyle$.pipe(takeUntil(this.unsubscribe)).subscribe((activeStyle) => {
      this.activeStyle = activeStyle;
    });

    this.stateService.enableDetachedWindowSelect$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((enableDetachedWindowSelect) => {
        this.displayCanvasToolbar = enableDetachedWindowSelect;
      });

    this.stateService.selectedEstimateId$.pipe(takeUntil(this.unsubscribe)).subscribe((estimateId) => {
      this.selectedEstimateId = estimateId;
    });

    this.activatedRoute.queryParams.subscribe((params) => {
      if (params.drawingId) {
        this.drawingViewerStore.updateSelectedDrawing(params.drawingId);
      }
    });

    this.drawingViewerStore.selectedDrawing$
      .pipe(
        takeUntil(this.unsubscribe),
        filter((drawing) => !!drawing)
      )
      .subscribe((drawing) => {
        this.drawingChanged = this.activeDrawing?.id !== drawing.id;
        this.activeDrawing = drawing;

        if (this.drawingChanged) {
          this.resetAnnotations(drawing.id, this.drawingChanged);
        }
      });

    combineLatest([this.annotationsFacade.annotationGroups$, this.stateService.selectedSubJob$])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([annotationGroups, selectedSubJob]) => {
        this.selectedSubJob = selectedSubJob;
        this.annotationGroups = this.selectedSubJob
          ? annotationGroups.filter((annotationGroup) => annotationGroup.subJobId === this.selectedSubJob.id)
          : annotationGroups;
        this.loadAnnotations();
      });

    (this.multiWindowService.onMessage() as Observable<DetachedMessage>)
      .pipe(distinctUntilChanged())
      .subscribe((detachedMessage) => {
        switch (detachedMessage.event) {
          case 'annotationsUpdated': {
            const activeDrawingId = this.activeDrawing?.id;
            const drawingId = detachedMessage.data.drawingId;

            if (drawingId === activeDrawingId) {
              this.resetAnnotations(drawingId, this.drawingChanged);
            }
            break;
          }
        }
      });

    this.annotationsFacade.isCanvasRefreshEnabled$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((isCanvasRefreshEnabled) => (this.canvasRefreshEnabled = isCanvasRefreshEnabled));
  }

  private resetAnnotations(drawingId: string, refreshCanvas: boolean) {
    this.annotationsFacade.toggleCanvasRefresh(refreshCanvas);
    if (refreshCanvas) {
      // This is required to differentiate from the empty objects state and cause a canvas refresh on drawing change
      this.activeAnnotations = null;
    }

    this.annotationsFacade.loadAnnotationsForDrawing(drawingId);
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
    this.drawings$ = combineLatest([this.stateService.allDrawings$, this.drawingSearchText$]).pipe(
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
          if (!drawing.scale && drawing.scaleId !== NOT_SET_SCALE_ID) {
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

    if (command.tool) {
      command.tool.style = this.activeStyle;
    }

    this.canvasComponent.processCommand(command);
  }

  onNotifyUser(e: CanvasCallback) {
    this.canvasCallbackHandler.handleNotifyCallback(e, {
      cannotDeleteMultiDrawingLinkCallback: () => {
        this.showToastMultiRunDeleteWarning();
      },
    });
  }

  private showToastMultiRunDeleteWarning() {
    this.toastService.warning(this.translocoService.translate('sharedAnnotations.multiPageRun.toast.deleteWarning'));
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

  onViewsSelected(event) {
    this.isFilterAndViewsPanelOpen = event;
    this.filterAndViewsPanelTitleText = this.translocoService.translate('sharedAnnotations.views.views');
    this.showViews = true;
  }

  onCancelCurrentTakeoff(id) {
    this.drawingViewerStore.updateSelectedDrawing(id);
    this.cancelCurrentTakeoff.emit();
  }

  onFilterAndViewsPanelClosed() {
    this.isFilterAndViewsPanelOpen = false;
    this.drawingViewToolbarComponent.deselectFiltersAndViews();
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  onDataChanged(event: any) {
    this.canvasCallbackHandler.handleDataCallback(event, {}, this.activeDrawing.id);
  }
}
