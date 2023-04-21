import { Component, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import jwt_decode from 'jwt-decode';
import { Observable, Subject } from 'rxjs';
@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'viconext';
  notificationHubStatus$: Observable<string>;
  _jwt_decode = jwt_decode;

  private readonly unsubscribe$ = new Subject<void>();
  constructor(
  ) {
  }

  ngOnInit() {

  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
