import { Component, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnDestroy {
  title = 'Projects Desktop';
  private readonly unsubscribe = new Subject();

  constructor(){}

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
