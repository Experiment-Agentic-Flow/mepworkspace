import { Component, OnInit, OnDestroy, Output, EventEmitter, Input } from '@angular/core';
import { Observable, combineLatest, BehaviorSubject } from 'rxjs';
import { map, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

@Component({
  selector: 'mep-drawing-select',
  templateUrl: './drawing-select.component.html',
  styleUrls: ['./drawing-select.component.scss'],
})
export class DrawingSelectComponent implements OnInit, OnDestroy {
  alive = true;
  selectedEstimate: any;
  sortedDrawings$: Observable<any[]>;
  hasPhysicalDrawings$: Observable<boolean>;
  physicalDrawings$: Observable<any[]>;
  selectedId$: Observable<any>;
  showManageDrawings$ = new BehaviorSubject(false);
  featureFlags$: Observable<any>;

  @Input() manageDrawings: boolean;
  @Input() isDisabled: boolean;

  @Output() drawingSelectedEvent = new EventEmitter<any>();

  constructor(private drawingsFacade: DrawingsFacade, private stateService: StateService) {
    this.selectedId$ = combineLatest([
      this.drawingsFacade.selectedId$,
      this.stateService.selectedPhysicalDrawingId$,
      this.drawingsFacade.allDrawings$,
      this.stateService.selectedEstimateId$,
      this.stateService.physicalDrawings$,
    ]).pipe(
      takeWhile(() => this.alive),
      map(([selectedDrawingId, selectedPhysicalDrawingId, allDrawings, estimateId, physicalDrawings]) => {
        if (allDrawings.length > 1) {
          return selectedDrawingId;
        }

        if (selectedPhysicalDrawingId) {
          if (physicalDrawings.find((item) => item.id === selectedPhysicalDrawingId)) {
            return selectedPhysicalDrawingId;
          }
        }

        return estimateId;
      })
    );
  }

  private _drawings$: Observable<Drawing[]>;
  get drawings$(): Observable<Drawing[]> {
    return this._drawings$;
  }

  ngOnInit() {
    this.hasPhysicalDrawings$ = this.stateService.physicalDrawings$.pipe(
      map((physicalDrawings) => {
        return physicalDrawings && physicalDrawings.length > 0;
      })
    );

    this.physicalDrawings$ = combineLatest([
      this.stateService.physicalDrawings$,
      this.stateService.selectedPhysicalDrawingId$,
      this.stateService.selectedEstimateId$,
    ]).pipe(
      map(([[...physicalDrawings], selectedPhysicalDrawingId, estimateId]) => {
        if (physicalDrawings && physicalDrawings.length > 0) {
          const noDrawingItemIndex = physicalDrawings.findIndex((item) => item.id === estimateId);

          if (noDrawingItemIndex < 0) {
            // Add the no drawing which will be the estimate id, but don't save in the physical drawing list
            physicalDrawings.push({
              id: estimateId,
              name: 'No drawing',
            });
          } else {
            physicalDrawings.push(physicalDrawings.splice(noDrawingItemIndex, 1)[0]);
          }

          if (!selectedPhysicalDrawingId) {
            this.stateService.selectPhysicalDrawing(physicalDrawings[0].id);
          }
        } else {
          physicalDrawings = [];
        }
        return physicalDrawings;
      })
    );

    this.sortedDrawings$ = combineLatest([this.drawingsFacade.selectedDrawing$, this.drawingsFacade.allDrawings$]).pipe(
      map(([selectedDrawing, allDrawings]) => {
        if (allDrawings && allDrawings.length > 0) {
          allDrawings = allDrawings.sort((a, b) => (a.order > b.order ? 1 : a.order < b.order ? -1 : 0));
          if (!selectedDrawing) {
            this.drawingsFacade.selectDrawing(allDrawings[0].id);
          }
        } else {
          allDrawings = [];
        }

        return allDrawings;
      })
    );

    this._drawings$ = combineLatest([this.drawingsFacade.allDrawings$, this.drawingsFacade.convertingDrawings$]).pipe(
      map(([all, converting]) => [...all, ...(converting as Drawing[])])
    );

    this.featureFlags$ = this.stateService.featureFlags$;

    this.stateService.selectedEstimate$
      .pipe(takeWhile(() => this.alive))
      .subscribe((estimate) => (this.selectedEstimate = estimate));
  }

  onManageDrawings() {
    this.showManageDrawings$.next(true);
  }

  savePhysicalDrawings(physicalDrawings) {
    const updatedEstimate = { ...this.selectedEstimate, physicalDrawings: physicalDrawings };
    this.stateService.saveEstimate(updatedEstimate);
  }

  closePhysicalDrawings() {
    this.showManageDrawings$.next(false);
  }

  onPhysicalDrawingChanged(event) {
    if (event) {
      this.stateService.selectPhysicalDrawing(event.id);
      this.onDrawingSelected(event);
    }
  }

  onDrawingChanged(event) {
    if (event) {
      this.drawingsFacade.selectDrawing(event.id);
      this.onDrawingSelected(event);
    }
  }

  onDrawingSelected(event: any) {
    this.drawingSelectedEvent.emit(event);
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
