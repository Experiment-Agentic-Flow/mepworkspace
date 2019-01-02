import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Store } from '@ngrx/store';
import { map, takeWhile, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { Observable, combineLatest, Subscription } from 'rxjs';
import { DrawingsConfig } from '../../config/drawings.config';
import { AuthState, ClearToken } from '@hcworkspace/authenticate';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { FileUploadedEvent, FileUploadErrorEvent } from '../../components/file-upload/file-upload.component';
import { Drawing } from '../../models/drawing-model';

@Component({
  selector: 'mep-drawing',
  templateUrl: './drawing.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush // Without on push we are getting continuous subscriptions kicking off.
})
export class DrawingComponent implements OnInit {
  constructor(private config: DrawingsConfig, private store: Store<{auth: AuthState}>, private drawingsFacade: DrawingsFacade) {
    this.loadDrawingsBusy = store.select(config.getSelectedEstimateId)
      .pipe(
        switchMap(id => drawingsFacade.drawingLoadTimes$.pipe(map(times => times[id] || new Date(0)))),
        withLatestFrom(drawingsFacade.allDrawings$),
        // Busy if no load has happened in the last 5m or 30s if there are no drawings.
        takeWhile(([lastLoadTime, drawings]) => new Date().getTime() - lastLoadTime.getTime() > (drawings.length == 0 ? 30000 : 300000))
      )
      .subscribe();
  }

  loadDrawingsBusy: Subscription;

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

  get uploadUrl() { return `${this.config.drawingsURI}/conversion/convert/upload`}

  fileUploadComplete(event: FileUploadedEvent<{ drawingId: string }>) {
    this.drawingsFacade.convertDrawing(event.response.drawingId, event.file.name);
  }

  fileUploadError(event: FileUploadErrorEvent) {
    if(event.httpStatus === 401) {
      this.store.dispatch(new ClearToken());
    }
  }

  ngOnInit() {
    this._drawings$ = combineLatest(this.drawingsFacade.allDrawings$, this.drawingsFacade.convertingDrawings$).pipe(
          map(combined => {
            return combined.reduce((flatten, arr) => [...flatten, ...arr])
          })
        );
        
    this.drawingsFacade.loadAll();
  }
}
