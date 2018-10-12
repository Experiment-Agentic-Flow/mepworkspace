import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { DrawingsConfig } from '../../drawings.config';
import { AuthState } from '@hcworkspace/authenticate';

@Component({
  selector: 'hcworkspace-drawing',
  templateUrl: './drawing.component.html',
  styleUrls: ['./drawing.component.scss']
})
export class DrawingComponent implements OnInit {
  uploadUrl: string;
  headers$: Observable<{ Authorization: string }>;

  constructor(config: DrawingsConfig, store: Store<{auth: AuthState}>) {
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
