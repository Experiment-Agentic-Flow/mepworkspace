import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AdminAssistPortalRoutes } from '@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Component({
  selector: 'mep-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  standalone: false,
})
export class LoginComponent implements OnInit {

  copyrightStartYear = 2018;
  copyrightCurrentYear = new Date().getFullYear();

  constructor(private router: Router, private mepAuthenticationFacade: MepAuthenticateFacade) {}

  ngOnInit() { }

  signInClick() {
    this.mepAuthenticationFacade.isAuthenticated$.subscribe(isAuthenticated => {
      if (isAuthenticated) {
        this.router.navigate(['/', AdminAssistPortalRoutes.Home]);
      } else {
        this.router.navigate(['/', AdminAssistPortalRoutes.Transition]);
      }
    });
  }
}