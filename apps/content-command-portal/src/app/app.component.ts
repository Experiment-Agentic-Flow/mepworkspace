import { Component } from '@angular/core';
import { Subject } from 'rxjs';

@Component({
  selector: 'hcworkspace-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent {
  title = 'content-command-portal';
  private readonly unsubscribe = new Subject();

  constructor(){}

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
