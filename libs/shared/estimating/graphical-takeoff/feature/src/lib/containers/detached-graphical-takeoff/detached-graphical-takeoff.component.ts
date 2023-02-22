import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CanvasComponent } from '@hcworkspace/shared/canvas-framework/feature';
import { CanvasCallback, CanvasCommand } from '@hcworkspace/shared/canvas-framework/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup, DetachedMessage } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationSerializer } from '@hcworkspace/shared/estimating/annotations/util';
import { NOT_SET_SCALE_ID, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { MultiWindowService } from 'ngx-multi-window';
import { combineLatest, Observable, Subject } from 'rxjs';
import { distinctUntilChanged, filter, map, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { DetachedGraphicalTakeoffStore } from './store/detached-graphical-takeoff.component.store';
import { DrawingViewToolbarComponent } from '../../../../../../annotations/feature/src/lib/components/drawing-view-toolbar/drawing-view-toolbar.component';
import { CanvasCallbackHandler } from '../../services/canvas-callback.handler';

@Component({
  selector: 'mep-drawing-viewer',
  templateUrl: './detached-graphical-takeoff.component.html',
  styleUrls: ['./detached-graphical-takeoff.component.scss'],
})
export class DetachedGraphicalTakeoffComponent implements OnInit, OnDestroy {
  @ViewChild(CanvasComponent) canvasComponent: CanvasComponent;
  @ViewChild(DrawingViewToolbarComponent) drawingViewToolbarComponent: DrawingViewToolbarComponent;
  @Output() cancelCurrentTakeoff: EventEmitter<any> = new EventEmitter<any>();

  activeDrawing: Drawing = null;
  activeAnnotations: { objects: any[] } = null;
  activeCommand: CanvasCommand = null;
  activeCommand$: Observable<CanvasCommand>;
  annotations$: Observable<AnnotationGroup[]>;
  annotationGroups: AnnotationGroup[];
  drawingChanged = false;
  drawings$: Observable<any>;
  drawingAndScale$: Observable<Drawing>;
  private selectedSubJob: SubJob;

  filterAndViewsPanelTitleText: string;
  isFilterAndViewsPanelOpen = false;
  selectedEstimateId = null;
  showViewsPanel = false;
  showDrawingsPanel = false;
  tabs = [
    {
      name: 'tab1',
      selected: true,
    },
  ];
  readonly unsubscribe = new Subject();
  displayCanvasToolbar = false;
  isScaleNotSetOrIso = true;
  activeStyle: any;

  constructor(
    private activatedRoute: ActivatedRoute,
    private annotationSerializer: AnnotationSerializer,
    private canvasCallbackHandler: CanvasCallbackHandler,
    private drawingViewerStore: DetachedGraphicalTakeoffStore,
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

        const scaleType = this.activeDrawing?.scale?.scaleType;
        this.isScaleNotSetOrIso = scaleType != null ? scaleType == ScaleType.NoScale : true;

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
  }

  private resetAnnotations(drawingId: string, refreshCanvas: boolean) {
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

    this.activeAnnotations = { objects };
    this.drawingChanged = false;
  }

  get hasVisibleAnnotations(): boolean {
    return this.activeAnnotations?.objects?.filter((annotation) => annotation.hidden !== true).length > 0;
  }

  defineObservables() {
    this.drawings$ = combineLatest([this.stateService.allDrawings$, this.stateService.drawingsListFilterText$]).pipe(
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
  }

  onToolSelected = (command: CanvasCommand) => this.processCommand(command);

  onSelectedDrawingChanged = (selectedDrawing) => {
    this.drawingViewerStore.updateSelectedDrawing(selectedDrawing.id);
  };

  onViewsSelected(event) {
    this.isFilterAndViewsPanelOpen = event;
    this.filterAndViewsPanelTitleText = this.translocoService.translate('sharedAnnotations.views.views');
    this.showViewsPanel = event;
    this.showDrawingsPanel = false;
  }

  onDrawingsSelected(event) {
    this.isFilterAndViewsPanelOpen = event;
    this.filterAndViewsPanelTitleText = this.translocoService.translate('sharedAnnotations.drawingsPanel.drawings');

    this.showDrawingsPanel = event;
    this.showViewsPanel = false;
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
