import { Component, Renderer2, OnInit } from '@angular/core';
import { Store, State } from '@ngrx/store';
import { Storage, AppState } from './reducers/app.reducer';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  hideMenu = false;
  constructor(
    private readonly renderer: Renderer2,
    private readonly store: Store<AppState>,
  ) {}


  ngOnInit() {
    this.renderer.listen('window', 'storage', event => {
      this.store.dispatch(new Storage(event.key));
    });
  }

  onCurrentRouteChanged(route){
    console.log(route);
    this.hideMenu = route === '/takeoff' ? true : false;
  }

}
