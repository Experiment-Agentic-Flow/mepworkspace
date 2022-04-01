import { Component, OnInit, ViewChild } from '@angular/core';
import { CanvasComponent } from '@hcworkspace/shared/canvas-framework/feature';
import { CanvasCommand, Scale } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../../application-services/state.service';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { BehaviorSubject, combineLatest, Observable, Subject } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';
import { ScalesService } from '../../services/scales.service';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { SubJob } from '@hcworkspace/shared/estimates/model';
import { AnnotationFilterChangeEvent, AnnotationFilterState, AnnotationGroup, AnnotationUser, DEFAULT_LAYER, UNKNOWN_USER } from '@hcworkspace/shared/annotations/model';
import { AnnotationObjectInfo, AnnotationSerializer } from '@hcworkspace/shared/annotations/util';
import { LayerNode } from '@hcworkspace/shared/layers/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { DrawingViewToolbarComponent } from '../../components/drawing-view-toolbar/drawing-view-toolbar.component';
import { DrawingViewerStore } from './store/drawing-viewer.component.store';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'mep-drawing-viewer',
  templateUrl: './drawing-viewer.component.html',
  styleUrls: ['./drawing-viewer.component.scss'],
  providers: [DrawingViewerStore]
})
export class DrawingViewerComponent implements OnInit {
  @ViewChild(CanvasComponent) canvasComponent: CanvasComponent;
  @ViewChild(DrawingViewToolbarComponent) drawingViewToolbarComponent: DrawingViewToolbarComponent;
  tabs = [
    {
      name: 'tab1',
      selected: true,
    },
  ];
  readonly unsubscribe = new Subject();
  activeStyle: any;
  activeDrawing: Drawing = null;
  activeDrawingId: string;
  drawingChanged = false;
  isFilterAndViewsPanelOpen = false;
  private selectedSubJob: SubJob;
  public canvasRefreshEnabled: boolean;
  annotationFilterState: AnnotationFilterState;
  isMergeToastShown = false;
  isSplitToastShown = false;
  public annotationUsers: AnnotationUser[] = [];
  public annotationLayers: LayerNode[] = [];
  layers: LayerNode[];
  activeAnnotations: { objects: any[] } = null;
  drawings$: Observable<any>;
  drawingSearchText: BehaviorSubject<string> = new BehaviorSubject('');
  public selectedScale$: Observable<Scale>;
  drawingAndScale$: Observable<Drawing>;
  drawingSearchText$ = this.drawingSearchText.asObservable();
  activeCommand: CanvasCommand = null;
  public annotationGroups: AnnotationGroup[];
  activeCommand$: Observable<CanvasCommand>;
  filterAndViewsPanelTitleText: string;
  annotationFiltersInUse = false;
  showViews = false;
  showFilters = false;
  annotations$: Observable<AnnotationGroup[]>;
  constructor(
    private stateService: StateService, private annotationsFacade: AnnotationsFacade,
    private scalesService: ScalesService, private estimateFacade: EstimatesFacade,
    private annotationSerializer: AnnotationSerializer,
    private translocoService: TranslocoService,
    private drawingViewerStore: DrawingViewerStore,
    private activeRoute: ActivatedRoute
  ) {
    this.stateService.selectedEstimateId$.pipe(takeUntil(this.unsubscribe)).subscribe((estimateId) => {
      this.drawingViewerStore.loadDrawingsForEstimate(estimateId);
    });
    this.activeCommand$ = this.annotationsFacade.activeCanvasCommand$;
  }

  ngOnInit() {
    this.activeRoute.queryParams.subscribe(params => {
      if(params.drawingId) {
        this.activeDrawingId = params.drawingId;
        //load annotations
        this.drawingViewerStore.loadAnnoationsForDrawing(params.drawingId);  
        ///this.drawingViewerStore.selectedDrawing()
      }
    })
    //load Drawings for seleteced estimate
 
    
    this.setDefaultAnnotationFilterState();
    this.startSubscriptions();
    this.defineObservables();
  }
  setDefaultAnnotationFilterState() {
    this.annotationFilterState = new AnnotationFilterState();
    if (this.annotationUsers?.length > 0) {
      this.annotationUsers.forEach((user) => {
        this.annotationFilterState.users[user.id] = true;
      });
    }
    if (this.annotationLayers?.length > 0) {
      this.annotationLayers.forEach((layer) => {
        this.annotationFilterState.layers[layer.id] = true;
      });
    }
    this.annotationFiltersInUse = false;
  }
  startSubscriptions() {
    this.stateService.allLayers$.pipe(takeUntil(this.unsubscribe)).subscribe((layers) => {
      this.layers = layers;
      this.updateAnnotationFilterCategories();
    });
    this.stateService.selectedDrawing$
      .pipe((takeUntil(this.unsubscribe)),
        filter((drawing) => !!drawing)
      )
      .subscribe((drawing) => {
        this.annotationsFacade.toggleCanvasRefresh(true); // seems unecessary, default state should be true
        //this.removeReviewAnnotations(this.selectedSearchId);
        this.canvasRefreshEnabled = this.drawingChanged = (this.activeDrawing?.id !== drawing?.id);
        this.activeDrawing = drawing;
        //this.resetAnnotations(drawing.id);


      });
    combineLatest([
      this.drawingViewerStore.annotations$,
      this.estimateFacade.selectedSubJob$
    ])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([annotationGroups, selectedSubJob]) => {
        console.log(annotationGroups, selectedSubJob, "annotationGroups")
        this.selectedSubJob = selectedSubJob;

        this.annotationGroups = this.selectedSubJob ? annotationGroups.filter(annotationGroup => annotationGroup.subJobId === this.selectedSubJob.id) : annotationGroups;
        this.isMergeToastShown = false;
        this.isSplitToastShown = false;
        this.updateAnnotationFilterCategories();
        if (this.drawingChanged) {
          this.setDefaultAnnotationFilterState();
        }
        this.onAnnotationFilterChange({ state: this.annotationFilterState });
      });

    this.annotationsFacade.isCanvasRefreshEnabled$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((isCanvasRefreshEnabled) =>
        this.canvasRefreshEnabled = isCanvasRefreshEnabled
      );
    this.stateService.selectedOrDefaultStyle$.pipe(takeUntil(this.unsubscribe)).subscribe((style) => {
      this.activeStyle = style;
    });

  }
  updateAnnotationFilterCategories() {
    if (this.annotationGroups) {
      const foundUsers: AnnotationUser[] = [];
      const foundLayers: LayerNode[] = [];
      const newStateUsers = {};
      const newStateLayers = {};
      this.annotationGroups.forEach((group) => {
        if (group.annotations.some((annotation) => annotation.hidden !== true)) {
          // if unknown user, i18n value for name will be set in filter panel component
          const tempUser = group.user ?? { id: UNKNOWN_USER, name: '' };
          const seenUser = foundUsers.some((user) => user.id === tempUser.id);
          if (!seenUser) {
            foundUsers.push(tempUser);
            newStateUsers[tempUser.id] = true;
          }

          const tempLayer = group?.annotations?.[0]?.layerId ?? DEFAULT_LAYER;
          const seenLayer = foundLayers.some((layer) => layer?.id === tempLayer);
          if (!seenLayer && tempLayer && this.layers) {
            foundLayers.push(this.layers.find((l) => l?.id === tempLayer));
            newStateLayers[tempLayer] = true;
          }
        }
      });
      this.annotationFilterState.users = { ...newStateUsers, ...this.annotationFilterState.users };
      this.annotationUsers = foundUsers;

      this.annotationFilterState.layers = { ...newStateLayers, ...this.annotationFilterState.layers };
      this.annotationLayers = foundLayers;
    }
  }
  doAnnotationFiltering(filterChangeEvent: AnnotationFilterChangeEvent): AnnotationGroup[] {
    const filteredGroups = this.annotationGroups.filter((group) => {
      let shouldInclude = true;

      //Users
      // Check if this annotation group user matches a selected user or selected 'Unknown' user in the list of filter state users
      const matchesSelectedUser = !!group.user && !!filterChangeEvent.state.users[group.user.id];
      const matchesUnknownUser = !group.user && !!filterChangeEvent.state.users[UNKNOWN_USER];

      if (!matchesSelectedUser && !matchesUnknownUser) {
        shouldInclude = false;
      }

      //Layers
      const matchesSelectedLayer =
        !!group.annotations[0].layerId && !!filterChangeEvent.state.layers[group.annotations[0].layerId];
      const matchesDefaultLayer = !group.annotations[0].layerId && !!filterChangeEvent.state.layers[DEFAULT_LAYER];

      if (!matchesSelectedLayer && !matchesDefaultLayer) {
        shouldInclude = false;
      }

      // Annotation Type
      const matchesNonTakeoff =
        (this.isNonTakeoff(group) || this.isWorkspace(group)) && !!filterChangeEvent.state.showNonTakeoff;
      const matchesLinkedTakeoff = this.isLinked(group) && !!filterChangeEvent.state.showLinked;
      const matchesUnlinkedTakeoff = this.isUnlinked(group) && !!filterChangeEvent.state.showUnlinked;

      if (!matchesNonTakeoff && !matchesLinkedTakeoff && !matchesUnlinkedTakeoff) {
        shouldInclude = false;
      }

      return shouldInclude;
    });

    return filteredGroups;
  }
  private isLinked(group: AnnotationGroup) {
    return group.annotations?.some(
      (annotation) => AnnotationObjectInfo.prototype.isTakeoffType(annotation) && !!annotation.takeoffId
    );
  }

  private isUnlinked(group: AnnotationGroup) {
    return group.annotations?.some(
      (annotation) => AnnotationObjectInfo.prototype.isTakeoffType(annotation) && !annotation.takeoffId
    );
  }

  private isNonTakeoff(group: AnnotationGroup) {
    return group.annotations?.some(
      (annotation) =>
        !AnnotationObjectInfo.isWorkspace(annotation) && !AnnotationObjectInfo.prototype.isTakeoffType(annotation)
    );
  }
  onFilterSelected(event) {
    this.isFilterAndViewsPanelOpen = event;
    this.filterAndViewsPanelTitleText = this.translocoService.translate('sharedAnnotations.filters.annotationFilters');
    console.log("filterAndViewsPanelTitleText", this.filterAndViewsPanelTitleText)
    this.showViews = false;
    this.showFilters = true;

  }

  onViewsSelected(event) {
    this.isFilterAndViewsPanelOpen = event;
    this.filterAndViewsPanelTitleText = this.translocoService.translate('sharedAnnotations.views.views');
    this.showViews = true;
    this.showFilters = false;
  }

  onFilterAndViewsPanelClose() {
    this.isFilterAndViewsPanelOpen = false;
    this.drawingViewToolbarComponent.deselectFiltersAndViews();
  }
  private isWorkspace(group: AnnotationGroup) {
    return group.annotations?.some((annotation) => AnnotationObjectInfo.isWorkspace(annotation));
  }
  onAnnotationFilterChange(changeEvent: AnnotationFilterChangeEvent) {
    //this.cancelMerge();
    const filteredAnnotationGroups = this.doAnnotationFiltering(changeEvent);

    const objects = filteredAnnotationGroups
      .map((group) => this.annotationSerializer.ungroup(group))
      .reduce((prev, current) => [...prev, ...current], []); // this would be Array.flat, but it's only supported on es2019

    // Change detection in canvas component will "batch" these together (canvasRefreshEnabled and activeAnnotations)
    // However, if we have loaded annotations when loading or changing drawing, the refresh value needs to be true
    this.canvasRefreshEnabled = this.drawingChanged;
    this.activeAnnotations = { objects };
    this.drawingChanged = false;
    this.annotationFiltersInUse = this.checkFiltersInUse();
  }
  checkFiltersInUse() {
    const state = this.annotationFilterState;
    const usersFiltered = Object.values(state.users).some((val) => !val);
    const layersFiltered = Object.values(state.layers).some((val) => !val);
    const othersFiltered = Object.values(state).some((val) => typeof val === 'boolean' && !val);
    if (this.hasVisibleAnnotations) {
      return usersFiltered || layersFiltered || othersFiltered;
    }
    return false;
  }
  get hasVisibleAnnotations(): boolean {
    return this.activeAnnotations?.objects?.filter((annotation) => annotation.hidden !== true).length > 0;;
  }
 
  defineObservables() {
    // List of drawings for the ng select dropdown
    this.drawings$ = combineLatest([
      this.stateService.selectedDrawing$,
      this.drawingViewerStore.drawingsList$,
      this.drawingSearchText$,
    ]).pipe(
      map(([selectedDrawing, allDrawings, searchText]) => {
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

    this.selectedScale$ = this.scalesService.selectedScale$;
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
  //canvas toolbar code
  processCommand(command: CanvasCommand) {
    if (!command) {
      return;
    }
    this.canvasComponent.processCommand(command);
  }

  onToolSelected(command: CanvasCommand) {
    if (command.tool) {
      // set active style again because it could have been changed by add to run previously
      command.tool.style = this.activeStyle;
    }
    this.processCommand(command);
  }


  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
