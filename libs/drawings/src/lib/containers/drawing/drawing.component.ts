import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Store } from '@ngrx/store';
import { map, concat, mapTo } from 'rxjs/operators';
import { Observable, zip, merge, combineLatest, of } from 'rxjs';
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
  
  get headers$(): Observable<{ Authorization: string }> { 
    return this.store.select(state => state.auth.accessToken).pipe(map(token => ({ Authorization: `Bearer ${token}` })));
  }

  private _drawings$: Observable<Drawing[]>;
  get drawings$(): Observable<Drawing[]> {
    return this.drawingsFacade.allDrawings$;
    //  return combineLatest(this.drawingsFacade.allDrawings$, this.drawingsFacade.convertingDrawings$).pipe(
    //     map(combined => {
    //       Array.prototype.push(combined[0], combined[1]);
    //       return combined[0];
    //     })
    //   );
  }

  get convertingDrawings$(): Observable<Drawing[]> {
    return this.drawingsFacade.convertingDrawings$;
  }

  get canSelectSystems$(): Observable<boolean> {
    return this.drawingsFacade.allDrawings$.pipe(map(drawings => drawings.length > 0));
  }

  get uploadUrl() { return `${this.config.drawingsURI}/conversion/convert/upload`}

  constructor(private config: DrawingsConfig, private store: Store<{auth: AuthState}>, private drawingsFacade: DrawingsFacade) {

  }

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
            Array.prototype.push(combined[0], combined[1]);
            return combined[0];
          })
        );
    this.drawingsFacade.loadAll();
  }
}
