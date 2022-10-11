import { Component, OnDestroy, OnInit } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnDestroy {
  title = 'Projects Desktop';
  private unsubscribe = new Subject();

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade
  ) {}

  logout() {
    this.mepAuthenticateFacade.logout();
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
