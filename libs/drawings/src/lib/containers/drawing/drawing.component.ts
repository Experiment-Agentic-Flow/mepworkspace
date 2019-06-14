import { Component, OnInit, ChangeDetectionStrategy, OnDestroy } from '@angular/core';
import { Store } from '@ngrx/store';
import { map, delay } from 'rxjs/operators';
import { Observable, combineLatest, BehaviorSubject } from 'rxjs';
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

  private uploadingDrawings$: BehaviorSubject<number>;

  public showContinueWithoutDrawings$: Observable<boolean>;
  
  get canSelectSystems$(): Observable<boolean> {
    return this.drawingsFacade.allDrawings$.pipe(
      map(drawings => drawings.length > 0));
  }

  get uploadUrl() { return `${this.config.drawingsConvertURI}/convert` }

  fileUploadComplete(event: FileUploadedEvent<{ convertId: string }>) {
    this.drawingsFacade.convertDrawing(event.response.convertId, event.file.name);
    //this.uploadingDrawings$.next(this.uploadingDrawings$.value -1);
  }

  fileUploadError(event: FileUploadErrorEvent) {
    console.log('file error');
    if (event.httpStatus === 401) {
      this.store.dispatch(new ClearToken());
    }
    this.uploadingDrawings$.next(this.uploadingDrawings$.value -1);
  }

  fileUploadAborted() {
    this.uploadingDrawings$.next(this.uploadingDrawings$.value -1);
  }

  fileUploadStarted() {
    this.uploadingDrawings$.next(this.uploadingDrawings$.value +1);
  }
  
  
  ngOnInit() {
    this.loadDrawingsBusy$ = this.drawingsFacade.loaded$.pipe(map(hasloaded => !hasloaded));
    this._drawings$ = combineLatest(this.drawingsFacade.allDrawings$, this.drawingsFacade.convertingDrawings$).pipe(
      map(([all, converting]) => [...all, ...converting])
    );
    this.uploadingDrawings$ = new BehaviorSubject<number>(0);
    this.showContinueWithoutDrawings$ = combineLatest(this._drawings$, this.uploadingDrawings$).pipe(map(([drawings, uploading]) => {
      console.log(`drawings: ${drawings.length}`);
      console.log(`uploading: ${uploading}`);
      if (drawings.length > 0 || uploading > 0) {
        console.log("don't show link");
        return false;
      }
      console.log("show link");
      return true;
    }));
  }
}
