import { Component, OnInit } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AdminAssistPortalRoutes } from '@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes';

@Component({
  selector: 'mep-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  standalone: false,
})
export class HomeComponent implements OnInit {

  constructor(private mepAuthenticationFacade: MepAuthenticateFacade) {}

  ngOnInit() { }

  onSignOutClick() {
    this.mepAuthenticationFacade.logout(AdminAssistPortalRoutes.Transition);
    localStorage.removeItem('isInternalUser');
  }
}