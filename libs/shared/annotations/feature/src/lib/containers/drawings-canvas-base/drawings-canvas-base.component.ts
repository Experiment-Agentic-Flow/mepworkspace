import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { Scale } from '@hcworkspace/shared/drawings/data-access';
import { DrawingListModel, FileUploadedEvent, FileUploadErrorEvent } from '@hcworkspace/shared/drawings/feature';
import { Observable, combineLatest, BehaviorSubject } from 'rxjs';
import { distinctUntilChanged, map, take, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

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

  get headers$(): Observable<{ Authorization: string }> {
    return this.stateService.accessToken$.pipe(map((token) => ({ Authorization: `Bearer ${token}` })));
  }
  get uploadUrl() {
    return `${this.stateService.drawingsConvertURI}/convert`;
  }

  isDeleteDialogVisible = false;
  isRemoveDialogVisible = false;

  tabs = [
    {
      name: 'tab1',
      selected: true,
    },
  ];

  @Output() selectedDrawingChanged: EventEmitter<any> = new EventEmitter<any>();
  
  constructor(
    public stateService: StateService,
    private annotationsFacade: AnnotationsFacade,

  ) {
    this.scales$ = stateService.allScales$;
    this.activeDrawing$ = this.stateService.selectedDrawing$.pipe(
      takeWhile(() => this.alive),
      distinctUntilChanged());
  }
  ngOnDestroy(): void {
    this.alive = false;
  }

  ngOnInit(): void {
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
}
