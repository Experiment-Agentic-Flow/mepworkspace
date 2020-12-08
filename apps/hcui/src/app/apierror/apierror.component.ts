
import { Component } from '@angular/core';
import { AuthFacade } from '@hcworkspace/persist';

@Component({
  selector: 'mep-apierror',
  templateUrl: './apierror.component.html',
  styleUrls: ['./apierror.component.scss']
})
export class ApierrorComponent {
  constructor(private authFacade: AuthFacade) {
  }

  logout() {
    this.authFacade.logout();
  }
}