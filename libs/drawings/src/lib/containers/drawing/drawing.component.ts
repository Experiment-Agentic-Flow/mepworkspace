import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { DrawingsConfig } from '../../config/drawings.config';
import { AuthState, ClearToken } from '@hcworkspace/authenticate';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { Drawing } from '../../+state/drawings.reducer';
import { FileUploadedEvent, FileUploadErrorEvent } from '../../components/file-upload/file-upload.component';


@Component({
  selector: 'mep-drawing',
  templateUrl: './drawing.component.html',
  styleUrls: ['./drawing.component.scss']
})
export class DrawingComponent implements OnInit {
  uploadUrl: string;
  headers$: Observable<{ Authorization: string }>;
  drawings$: Observable<Drawing[]>;
  systemsButtonDisabled$: Observable<boolean>;

  constructor(config: DrawingsConfig, private store: Store<{auth: AuthState}>, private drawingsFacade: DrawingsFacade) {
    this.uploadUrl = `${config.drawingsURI}/conversion/convert/upload`;
    this.drawings$ = drawingsFacade.allDrawings$;
    this.systemsButtonDisabled$ = drawingsFacade.allDrawings$.pipe(map(x => x.length === 0));
    
    this.headers$ = store.select(state => state.auth.accessToken).pipe(
      map(token => ({ Authorization: `Bearer ${token}` }))
    );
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
    this.drawingsFacade.loadAll();
  }
}
