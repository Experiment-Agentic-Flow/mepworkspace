import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AssetIQPortalRoutes } from '@hcworkspace/asset-iq-portal/settings/asset-iq-portal-routes';

@Component({
  selector: 'mep-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  standalone: false,
})
export class HomeComponent implements OnInit {
  title = 'Asset IQ Portal';

  constructor(
    private router: Router,
    private mepAuthenticationFacade: MepAuthenticateFacade
  ) {}

  ngOnInit() {
    console.log('HomeComponent initialized');
  }

  // 3. Added Logout functionality
  onLogout() {
    this.mepAuthenticationFacade.logout(AssetIQPortalRoutes.Transition);
  }
}
