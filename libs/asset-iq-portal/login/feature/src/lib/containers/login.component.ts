import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { StateService } from '../application-services/state.service';
import { AssetIQPortalRoutes } from '@hcworkspace/asset-iq-portal/settings/asset-iq-portal-routes';
import { combineLatest } from 'rxjs';

@Component({
  selector: 'mep-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class LoginComponent implements OnInit {
  copyrightStartYear = 2018;
  copyrightCurrentYear = new Date().getFullYear();

  constructor(
    private router: Router,
    private stateService: StateService
  ) {}

  ngOnInit() {
    combineLatest([this.stateService.isAuthenticated$, this.stateService.validAuthentication$]).subscribe(
      ([isAuthenticated, validAuthentication]) => {
        if (isAuthenticated && validAuthentication) {
          this.router.navigate(['/', AssetIQPortalRoutes.Home]);
        }
      }
    );
  }

  signInClick() {
    this.router.navigate(['/', AssetIQPortalRoutes.Transition]);
  }
}
