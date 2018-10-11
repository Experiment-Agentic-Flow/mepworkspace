import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { AppState } from '@hcworkspace/authenticate';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { DrawingsConfig } from '../../drawings.config';

@Component({
  selector: 'hcworkspace-drawing',
  templateUrl: './drawing.component.html',
  styleUrls: ['./drawing.component.scss']
})
export class DrawingComponent implements OnInit {
  uploadUrl: string;
  headers$: Observable<{ Authorization: string }>;

  constructor(config: DrawingsConfig, store: Store<AppState>) {
    this.uploadUrl = `${config.conversionUrl}/convert/upload`;

    this.headers$ = store.select(state => state.auth.accessToken).pipe(
      map(token => ({ Authorization: `Bearer ${token}` }))
    );
  }

  fileUploadComplete(response) {
    console.log(response);  
  }

  ngOnInit() {
  }
}
