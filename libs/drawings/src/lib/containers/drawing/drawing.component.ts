import { Component, OnInit, ChangeDetectionStrategy, OnDestroy } from '@angular/core';
import { Store } from '@ngrx/store';
import { map, first, take, single } from 'rxjs/operators';
import { Observable, combineLatest } from 'rxjs';
import { DrawingsConfig } from '../../config/drawings.config';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { FileUploadedEvent, FileUploadErrorEvent } from '../../components/file-upload/file-upload.component';
import { Drawing } from '../../models/drawing-model';
import { ClearToken, AuthState } from '@hcworkspace/persist';

@Component({
  selector: 'mep-drawing',
  templateUrl: './drawing.component.html',
  styleUrls: ['./drawing.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DrawingComponent implements OnInit {
  
  constructor(private config: DrawingsConfig, private store: Store<{auth: AuthState}>, private drawingsFacade: DrawingsFacade) {
    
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
    return this.drawingsFacade.allDrawings$.pipe(
      map(drawings => drawings.length > 0));
  }

  get uploadUrl() { return `${this.config.drawingsConvertURI}/convert` }

  fileUploadComplete(event: FileUploadedEvent<{ convertId: string }>) {
    this.drawingsFacade.convertDrawing(event.response.convertId, event.file.name);
  }

  fileUploadError(event: FileUploadErrorEvent) {
    if (event.httpStatus === 401) {
      this.store.dispatch(new ClearToken());
    }
  }

  ngOnInit() {
    this.loadDrawingsBusy$ = this.drawingsFacade.loaded$.pipe(map(hasloaded => !hasloaded));
    this._drawings$ = combineLatest(this.drawingsFacade.allDrawings$, this.drawingsFacade.convertingDrawings$).pipe(
      map(([all, converting]) => [...all, ...converting])
    );
  }
}
