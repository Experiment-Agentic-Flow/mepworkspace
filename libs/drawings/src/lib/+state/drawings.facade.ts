import { Injectable, OnDestroy } from '@angular/core';
import { Store } from '@ngrx/store';
import { drawingsQuery } from './drawings.selectors';
import { LoadDrawings, ConvertDrawing, SelectDrawing, ClearSelectedDrawing, EditDrawingName, LoadDrawingScales, SelectDrawingScale, SetCalibratedDrawingScale, EditDrawingScale, DeleteDrawing, EditDrawingOrder, SaveCalibratedDrawingScale, EditDrawingRotation } from './drawings.actions';
import { switchMap, map, takeWhile } from 'rxjs/operators';
import { Scale } from '../models/scale-model';
import { StateService } from '../application-services/state.service';
import { Observable, combineLatest } from 'rxjs';

@Injectable()
export class DrawingsFacade implements OnDestroy {

  selectedEstimateId = null;
  alive = true;
  hideSystems$: Observable<boolean>;
  takeoffLink$: Observable<string>;

  constructor(private store: Store<any>, private stateService: StateService) {
    this.stateService.selectedEstimateId$
      .pipe(
        takeWhile(() => this.alive)
      )
      .subscribe(estimateId => {
        this.selectedEstimateId = estimateId;
      });
    this.hideSystems$ = this.stateService.hideSystems$;

    this.takeoffLink$ = combineLatest([this.stateService.selectedEstimate$, this.allDrawings$]).pipe(
      map(([estimate, drawings]) => {
        const showTicksheet = (estimate && estimate.physicalDrawings && estimate.physicalDrawings.length > 0) || drawings.filter(x => x.isDigitalDrawing).length === 0;
        return  showTicksheet ? '/ticksheet' : '/takeoff';
      })
    );
  }

  loaded$ = this.store.select(drawingsQuery.getDrawingsLoaded);

  selectedDrawing$ = this.store.select(drawingsQuery.getSelectedDrawings);

  isDigitalDrawing$ = this.store.select(drawingsQuery.getIsDigitalDrawing);

  activeDrawingScale$ = this.store.select(drawingsQuery.getActiveDrawingScale);

  selectedId$ = this.store.select(drawingsQuery.getSelectedId);

  scalesLoaded$ = this.store.select(drawingsQuery.getScalesLoaded);

  allDrawingScales$ = this.store.select(drawingsQuery.getAllDrawingScales);

  selectedScaleId$ = this.store.select(drawingsQuery.getSelectedScaleId);

  selectedScale$ = this.store.select(drawingsQuery.getSelectedDrawingScale);

  suggestedScale$ = this.store.select(drawingsQuery.getSuggestedScale);

  allDrawings$ = this.stateService.selectedEstimateId$.pipe(
    switchMap(estimateId => this.store.select(drawingsQuery.getAllDrawings).pipe(
      map(drawings => {
        // Local state may contain drawings for a previously selected estimate and won't be replaced until
        // drawings for the current estimate are returned from the server.
        // Filtering to the current estimate so we never see drawings for that previously selected estimate.
        // TODO look into better ways to clear state after cascading actions that may affect a different stores state
        return drawings.filter(drawing => drawing.estimateId === estimateId);
      })
    ))
  );

  allScales$ = this.store.select(drawingsQuery.getAllScales);

  convertingDrawings$ = this.stateService.selectedEstimateId$.pipe(
    switchMap(estimateId => this.store.select(drawingsQuery.getConvertingDrawings).pipe(
      map(conversions => {
        if (conversions)
          return conversions.filter(drawing => drawing.estimateId === estimateId);
        else
          return [];
      })
    ))
  );


  loadAll() {
    this.store.dispatch(new LoadDrawings());
  }

  loadAllScales() {
    this.store.dispatch(new LoadDrawingScales());
  }

  convertDrawing(convertId: string, filename: string) {
    this.store.dispatch(new ConvertDrawing(convertId, filename, this.selectedEstimateId))
  }

  selectDrawing(drawingId: string) {
    this.store.dispatch(new SelectDrawing(drawingId));
  }

  clearSelectedDrawing() {
    this.store.dispatch(new ClearSelectedDrawing());
  }

  deleteDrawing(drawingId: string) {
    this.store.dispatch(new DeleteDrawing(drawingId));
  }

  editDrawingName(drawingId: string, newName: string, oldName: string) {
    this.store.dispatch(new EditDrawingName(drawingId, newName, oldName));
  }

  editDrawingOrder(drawingId: string, newOrder: number, oldOrder: number) {
    this.store.dispatch(new EditDrawingOrder(drawingId, newOrder, oldOrder));
  }

  editDrawingRotation(drawingId: string, newRotation: any, oldRotation: any) {
    this.store.dispatch(new EditDrawingRotation(drawingId, newRotation, oldRotation));
  }

  editDrawingScale(drawingId: string, newScale: any, oldScale: any) {
    this.store.dispatch(new EditDrawingScale(drawingId, newScale, oldScale));
  }

  selectDrawingScale(scaleId: string) {
    this.store.dispatch(new SelectDrawingScale(scaleId));
  }

  setCalibratedDrawingScale(calibratedScale: Scale) {
    this.store.dispatch(new SetCalibratedDrawingScale(calibratedScale));
  }

  saveCalibratedDrawingScale(calibratedScale: Scale) {
    this.store.dispatch(new SaveCalibratedDrawingScale(calibratedScale));
  }

  ngOnDestroy(): void {
    this.alive = false;
  }
}

