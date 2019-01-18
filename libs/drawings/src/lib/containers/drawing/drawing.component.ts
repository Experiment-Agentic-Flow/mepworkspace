import { Component, OnInit, ChangeDetectionStrategy, OnDestroy } from '@angular/core';
import { Store } from '@ngrx/store';
import { map, takeWhile, withLatestFrom, tap } from 'rxjs/operators';
import { Observable, combineLatest } from 'rxjs';
import { DrawingsConfig } from '../../config/drawings.config';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { FileUploadedEvent, FileUploadErrorEvent } from '../../components/file-upload/file-upload.component';
import { Drawing } from '../../models/drawing-model';
import { ClearToken, AuthState } from '@hcworkspace/persist';

@Component({
  selector: 'mep-drawing',
  templateUrl: './drawing.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DrawingComponent implements OnInit, OnDestroy {
  alive = true;
  
  constructor(private config: DrawingsConfig, private store: Store<{auth: AuthState}>, private drawingsFacade: DrawingsFacade) {
    this.loadDrawingsBusy$ = drawingsFacade.loaded$.pipe(map(hasloaded => !hasloaded));
  }


  loadDrawingsBusy$: Observable<boolean>;

  get headers$(): Observable<{ Authorization: string }> { 
    return this.store.select(state => state.auth.accessToken).pipe(map(token => ({ Authorization: `Bearer ${token}` })));
  }

  private _drawings$: Observable<Drawing[]>;
  get drawings$(): Observable<Drawing[]> {
    return this._drawings$;
  }

  get canSelectSystems$(): Observable<boolean> {
    return this.drawingsFacade.allDrawings$.pipe(map(drawings => drawings.length > 0));
  }

  get uploadUrl() { return `${this.config.drawingsURI}/conversion/convert/upload` }

  fileUploadComplete(event: FileUploadedEvent<{ drawingId: string }>) {
    this.drawingsFacade.convertDrawing(event.response.drawingId, event.file.name);
  }

  fileUploadError(event: FileUploadErrorEvent) {
    if (event.httpStatus === 401) {
      this.store.dispatch(new ClearToken());
    }
  }

  ngOnInit() {

    this.drawingsFacade.loadAll();

    this._drawings$ = combineLatest(this.drawingsFacade.allDrawings$, this.drawingsFacade.convertingDrawings$).pipe(
      map(combined => {
        return combined.reduce((flatten, arr) => [...flatten, ...arr])
      })
    );

    this.drawingsFacade.loaded$.pipe(takeWhile(() => this.alive)).subscribe((isLoaded) => {
     if (!isLoaded) {
        this.drawingsFacade.loadAll();
     }
   });
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
