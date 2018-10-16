import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { DrawingsConfig } from '../../config/drawings.config';
import { AuthState } from '@hcworkspace/authenticate';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { Drawing } from '../../+state/drawings.reducer';
import { ConvertDrawing } from '../../+state/drawings.actions';
import { FileUploadedEvent } from '../../components/file-upload/file-upload.component';

@Component({
  selector: 'hcworkspace-drawing',
  templateUrl: './drawing.component.html',
  styleUrls: ['./drawing.component.scss']
})
export class DrawingComponent implements OnInit {
  uploadUrl: string;
  headers$: Observable<{ Authorization: string }>;
  drawings$: Observable<Drawing[]>;

  constructor(config: DrawingsConfig, private store: Store<{auth: AuthState}>, private drawingsFacade: DrawingsFacade) {
    this.uploadUrl = `${config.drawingsURI}/conversion/convert/upload`;
    this.drawings$ = drawingsFacade.allDrawings$;

    this.headers$ = store.select(state => state.auth.accessToken).pipe(
      map(token => ({ Authorization: `Bearer ${token}` }))
    );
  }

  fileUploadComplete(event: FileUploadedEvent<{ drawingId: string }>) {
    this.store.dispatch(new ConvertDrawing(event.response.drawingId, event.file.name));
  }

  ngOnInit() {
    this.drawingsFacade.loadAll();
  }
}
