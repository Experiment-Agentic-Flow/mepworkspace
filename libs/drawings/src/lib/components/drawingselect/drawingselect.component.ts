import { DrawingsFacade } from './../../+state/drawings.facade';
import { DrawingsConfig } from './../../config/drawings.config';
import { Drawing } from './../../models/drawing-model';
import { Component, OnInit, OnDestroy, Output, EventEmitter, Input } from '@angular/core';
//import { DrawingsFacade, Drawing, DrawingsConfig } from '@hcworkspace/drawings';
import { Observable, combineLatest, of } from 'rxjs';
import { AuthState, ClearToken } from '@hcworkspace/persist';
import { Store } from '@ngrx/store';
import { map, takeWhile, filter, withLatestFrom, switchMap } from 'rxjs/operators';
import { FileUploadedEvent, FileUploadErrorEvent } from '@hcworkspace/drawings';
@Component({
  selector: 'mep-drawingselect',
  templateUrl: './drawingselect.component.html',
  styleUrls: ['./drawingselect.component.scss']
})
export class DrawingselectComponent implements OnInit, OnDestroy {
  selectedDrawing$: Observable<Drawing>;
  drawingSub: any;
  drawingIdSelected: string;
  popupVisible: boolean;
  alive = true;

  selectedId$ = this.drawingsFacade.selectedId$;
  @Output() drawingSelectedEvent = new EventEmitter<any>();

  constructor(private config: DrawingsConfig, private drawingsFacade: DrawingsFacade, private store: Store<{ auth: AuthState }>) {
    this.selectedDrawing$ = drawingsFacade.selectedDrawing$;
  }

  loadDrawingsBusy$: Observable<boolean>;

  get headers$(): Observable<{ Authorization: string }> {
    return this.store.select(state => state.auth.accessToken).pipe(map(token => ({ Authorization: `Bearer ${token}` })));
  }

  private _drawings$: Observable<Drawing[]>;
  get drawings$(): Observable<Drawing[]> {
    return this._drawings$;
  }
  get uploadUrl() { return `${this.config.drawingsConvertURI}/convert` }
  ngOnInit() {

    this.drawingsFacade.convertingDrawings$.pipe(takeWhile(() => this.alive)).subscribe(list => {
      if (list === undefined || list.length === 0 && this.popupVisible) {
        this.popupVisible = false;
      }
    })

    this.loadDrawingsBusy$ = this.drawingsFacade.loaded$.pipe(
    takeWhile(() => this.alive),
    map(hasloaded => !hasloaded));
    this._drawings$ = combineLatest(this.drawingsFacade.allDrawings$, this.drawingsFacade.convertingDrawings$).pipe(
      map(([all, converting]) => [...all, ...converting])
    );

    this.drawingsFacade.selectedDrawing$.pipe(
      takeWhile(() => this.alive),
      withLatestFrom(this.drawingsFacade.allDrawings$)).
      subscribe(([selectedDrawing, allDrawings]) => {
        if (!selectedDrawing && allDrawings && allDrawings.length > 0) {
          this.drawingsFacade.selectDrawing(allDrawings[0].id);
        }
      });
  }


  onUploadNewDrawing(e) {
    this.popupVisible = true;
  }

  onDrawingChanged(event) {
    this.popupVisible = false;
    this.drawingsFacade.selectDrawing(event.id);
    this.onDrawingSelected(event);
  }

  onDrawingSelected(event: any) {
    this.drawingSelectedEvent.emit(event);
  }

  fileUploadComplete(event: FileUploadedEvent<{ convertId: string }>) {
    this.drawingsFacade.convertDrawing(event.response.convertId, event.file.name);
  }

  fileUploadError(event: FileUploadErrorEvent) {
    if (event.httpStatus === 401) {
      this.store.dispatch(new ClearToken());
    }
  }

  ngOnDestroy() {
    if (this.drawingSub) this.drawingSub.unsubscribe();
    this.alive = false;
  }

}
