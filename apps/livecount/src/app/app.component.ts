import { Component, Renderer2 } from '@angular/core';
import { Store } from '@ngrx/store';
import { AppState, Storage } from './+state/app.reducer';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent {
  title = 'livecount';

  constructor(
    private readonly renderer: Renderer2,
    private readonly store: Store<AppState>,
  ) { }

  ngOnInit() {
    // sync ngrx store on multiple tabs
    this.renderer.listen('window', 'storage', event => {
      this.store.dispatch(new Storage(event.key));
    });
  }
}
