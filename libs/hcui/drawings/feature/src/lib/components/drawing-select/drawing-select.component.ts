import { Component, OnInit, OnDestroy, Output, EventEmitter, Input } from '@angular/core';
import { Observable, combineLatest, BehaviorSubject } from 'rxjs';
import { map, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { DrawingsFacade, Drawing, DrawingsDataAccessConfig } from '@hcworkspace/shared/drawings/data-access';
import { FileUploadedEvent, FileUploadErrorEvent } from '@hcworkspace/shared/drawings/feature';

@Component({
  selector: 'mep-drawing-select',
  templateUrl: './drawing-select.component.html',
  styleUrls: ['./drawing-select.component.scss']
})
export class DrawingSelectComponent implements OnInit, OnDestroy {
  drawingIdSelected: string;
  popupVisible: boolean;
  alive = true;
  selectedEstimate: any;
  sortedDrawings$: Observable<any[]>;
  hasPhysicalDrawings$: Observable<boolean>;
  physicalDrawings$: Observable<any[]>;
  sortedDigitalDrawings$: Observable<Drawing[]>;
  selectedId$: Observable<any>;
  loadDrawingsBusy$: Observable<boolean>;
  showManageDrawings$ = new BehaviorSubject(false);
  featureFlags$: Observable<any>;
  showUploadDrawing$: Observable<boolean>;
  featureScheduleItems = false;
  isNewEstimatesFeatureEnabled = false;

  @Input() manageDrawings: boolean;
  @Input() isDisabled: boolean;
  @Input() showUploadDrawing;

  @Output() drawingSelectedEvent = new EventEmitter<any>();

  constructor(private config: DrawingsDataAccessConfig, private drawingsFacade: DrawingsFacade, private stateService: StateService) {

    this.selectedId$ = combineLatest([
      this.drawingsFacade.selectedId$, this.stateService.selectedPhysicalDrawingId$, this.drawingsFacade.allDrawings$, this.stateService.selectedEstimateId$, this.stateService.physicalDrawings$
    ]).pipe(
      takeWhile(() => this.alive),
      map(([selectedDrawingId, selectedPhysicalDrawingId, allDrawings, estimateId, physicalDrawings]) => {
        if (allDrawings.length > 1) {
          return selectedDrawingId;
        }

        if (selectedPhysicalDrawingId) {
          if (physicalDrawings.find(item => item.id === selectedPhysicalDrawingId)) {
            return selectedPhysicalDrawingId;
          }
        }

        return estimateId;
      }));
  }

  get headers$(): Observable<{ Authorization: string }> {
    return this.stateService.accessToken$.pipe(map(token => ({ Authorization: `Bearer ${token}` })));
  }

  private _drawings$: Observable<Drawing[]>;
  get drawings$(): Observable<Drawing[]> {
    return this._drawings$;
  }

  private userId: string;

  get uploadUrl() { return `${this.config.drawingsConvertURI}/convert` }

  ngOnInit() {
    this.hasPhysicalDrawings$ = this.stateService.physicalDrawings$.pipe(
      map((physicalDrawings) => {
        return physicalDrawings && physicalDrawings.length > 0;
      }));

    this.stateService.userId$
    .pipe(
      takeWhile(() => this.alive))
    .subscribe(userId => this.userId = userId);

    this.physicalDrawings$ = combineLatest([
      this.stateService.physicalDrawings$, this.stateService.selectedPhysicalDrawingId$, this.stateService.selectedEstimateId$]).pipe(
      map(([[...physicalDrawings], selectedPhysicalDrawingId, estimateId]) => {
        if (physicalDrawings && physicalDrawings.length > 0) {
          const noDrawingItemIndex = physicalDrawings.findIndex(item => item.id === estimateId);

          if (noDrawingItemIndex < 0) {
            // Add the no drawing which will be the estimate id, but don't save in the physical drawing list
            physicalDrawings.push({
              id: estimateId,
              name: "No drawing"
            });
          }
          else {
            physicalDrawings.push(physicalDrawings.splice(noDrawingItemIndex, 1)[0]);
          }

          if (!selectedPhysicalDrawingId) {
            this.stateService.selectPhysicalDrawing(physicalDrawings[0].id);
          }
        }
        else {
          physicalDrawings = [];
        }
        return physicalDrawings;
      }));

      this.sortedDrawings$ = combineLatest([this.drawingsFacade.selectedDrawing$, this.drawingsFacade.allDrawings$]).pipe(
      map(([selectedDrawing, allDrawings]) => {
        if (allDrawings && allDrawings.length > 0) {
          allDrawings = allDrawings.sort((a, b) => a.order > b.order ? 1 : a.order < b.order ? -1 : 0);
          if (!selectedDrawing) { this.drawingsFacade.selectDrawing(allDrawings[0].id); }
        }
        else { allDrawings = []; }

        return allDrawings;
      }));

      this.sortedDigitalDrawings$ = this.sortedDrawings$.pipe(map((drawings) => drawings.filter(drawing => drawing.isDigitalDrawing)));

    this.drawingsFacade.convertingDrawings$.pipe(
      takeWhile(() => this.alive)).subscribe(list => {
        if (!list || list.length === 0 && this.popupVisible) {
          this.popupVisible = false;
        }
      });

    this.loadDrawingsBusy$ = this.drawingsFacade.loaded$.pipe(
      takeWhile(() => this.alive),
      map(hasloaded => !hasloaded)
    );

    this._drawings$ = combineLatest([this.drawingsFacade.allDrawings$, this.drawingsFacade.convertingDrawings$]).pipe(
      map(([all, converting]) => [...all, ...converting])
    );

    this.featureFlags$ = this.stateService.featureFlags$;

    this.showUploadDrawing$ = this.drawingsFacade.allDrawings$.pipe(
      map(drawings => this.showUploadDrawing && drawings.some(d => d.isDigitalDrawing)));

    this.stateService.selectedEstimate$
      .pipe(
        takeWhile(() => this.alive))
      .subscribe((estimate) => this.selectedEstimate = estimate);

      this.stateService.featureScheduleItems$
        .pipe(takeWhile(() => this.alive))
        .subscribe(result => (this.featureScheduleItems = result));

      this.stateService.featureNewEstimates$
        .pipe(takeWhile(() => this.alive))
        .subscribe(result => (this.isNewEstimatesFeatureEnabled = result));
  }

  onUploadNewDrawing() {
    this.popupVisible = true;
  }

  onManageDrawings() {
    this.showManageDrawings$.next(true);
  }

  savePhysicalDrawings(physicalDrawings) {
    const updatedEstimate = { ...this.selectedEstimate, physicalDrawings: physicalDrawings };
    this.stateService.saveEstimate(updatedEstimate, this.featureScheduleItems, this.isNewEstimatesFeatureEnabled);
  }

  closePhysicalDrawings() {
    this.showManageDrawings$.next(false);
  }

  onPhysicalDrawingChanged(event) {
    if (event) {
      this.popupVisible = false;
      this.stateService.selectPhysicalDrawing(event.id);
      this.onDrawingSelected(event);
    }
  }

  onDrawingChanged(event) {
    if (event) {
      this.popupVisible = false;
      this.drawingsFacade.selectDrawing(event.id);
      this.onDrawingSelected(event);
    }
  }

  onDrawingSelected(event: any) {
    this.drawingSelectedEvent.emit(event);
  }

  fileUploadComplete(event: FileUploadedEvent<{ convertId: string }>) {
    this.drawingsFacade.convertDrawing(event.response.convertId, event.file.name, this.selectedEstimate.id, this.userId);
  }

  fileUploadError(event: FileUploadErrorEvent) {
    if (event.httpStatus === 401) {
      this.stateService.clearSession();
    }
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
