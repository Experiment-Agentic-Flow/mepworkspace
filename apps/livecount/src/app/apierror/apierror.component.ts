
import { Component } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Component({
  selector: 'mep-apierror',
  templateUrl: './apierror.component.html',
  styleUrls: ['./apierror.component.scss'],
  standalone: false
})
export class ApierrorComponent {
  $canLogout = this.mepAuthenticateFacade.hasIdToken$;

  constructor(private mepAuthenticateFacade: MepAuthenticateFacade) {
  }

  logout() {
    this.mepAuthenticateFacade.logout();
  }
}
