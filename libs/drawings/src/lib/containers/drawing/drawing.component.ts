import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { DxButtonComponent } from 'devextreme-angular';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { DrawingsConfig } from '../../config/drawings.config';
import { AuthState, ClearToken } from '@hcworkspace/authenticate';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { Drawing } from '../../+state/drawings.reducer';
import { FileUploadedEvent, FileUploadErrorEvent } from '../../components/file-upload/file-upload.component';
import { NameEditedEvent } from '../../components/drawing-list-item/drawing-list-item.component';

@Component({
  selector: 'mep-drawing',
  templateUrl: './drawing.component.html'
})
export class DrawingComponent implements OnInit {
  
  get headers$(): Observable<{ Authorization: string }> { 
    return this.store.select(state => state.auth.accessToken)
                      .pipe(map(token => ({ Authorization: `Bearer ${token}` })));
  }
  
  get drawings$(): Observable<Drawing[]> { 
    return this.drawingsFacade.allDrawings$; 
  }

  get canSelectSystems$(): Observable<boolean> { 
    return this.drawingsFacade.allDrawings$.pipe(map(drawings => drawings && drawings.length > 0)); 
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
    this.drawingsFacade.loadAll();
  }

  nameEdited(event: NameEditedEvent) {
    this.drawingsFacade.editDrawingName(event.drawingId, event.newName, event.oldName)
  }
}
