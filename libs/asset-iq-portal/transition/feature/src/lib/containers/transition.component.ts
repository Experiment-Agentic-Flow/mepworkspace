import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MepAuthenticateFacade, MepCredentialService } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AssetIQPortalRoutes } from '@hcworkspace/asset-iq-portal/settings/asset-iq-portal-routes';
import { take } from 'rxjs';

@Component({
  selector: 'mep-transition',
  templateUrl: './transition.component.html',
  styleUrls: ['./transition.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TransitionComponent {
  public window = window;

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private mepCredentialService: MepCredentialService
  ) {
    const prevUrl = this.router.currentNavigation()?.previousNavigation?.finalUrl?.toString();

    this.mepAuthenticateFacade.token$.subscribe((token) => {
      if (token) {
        this.mepAuthenticateFacade.validAuthentication$.pipe(take(1)).subscribe((validAuthentication) => {
          //If token expired, re-authenticate
          if (!validAuthentication) {
            //Refresh the token
            this.mepAuthenticateFacade.authenticatedLogin();
            this.mepAuthenticateFacade.tokenRefreshSuccess$.pipe(take(1)).subscribe(() => {
              this.router.navigate([`/${AssetIQPortalRoutes.Home}`]);
            });
          } else {
            this.router.navigate([`/${AssetIQPortalRoutes.Home}`]);
          }
        });
      } else {
        this.activatedRoute.queryParams.pipe(take(1)).subscribe((queryParams) => {
          const redirectUrl = this.mepCredentialService.redirectUrl;
          const clientIdQ = this.mepCredentialService.clientIdQ;
          const clientId = this.mepCredentialService.consumerKey;
          const productId = this.mepCredentialService.productId;
          const isAutomation = new URL(this.window.location.href).searchParams.get('automation');
          const { code } = queryParams;

          switch (true) {
            case code === undefined && prevUrl !== undefined:
              const tpaasUrl = isAutomation
                ? this.mepCredentialService.tpaasUrl?.replace('?', '?identity_provider=trimble_automation&')
                : this.mepCredentialService.tpaasUrl;

              this.window.location.href = tpaasUrl + redirectUrl + clientIdQ + clientId;
              break;

            case code === undefined && prevUrl === undefined:
              this.router.navigate([`/${AssetIQPortalRoutes.Login}`]);
              break;

            default:
              this.mepAuthenticateFacade.login(code, productId);
              this.router.navigate([`/${AssetIQPortalRoutes.Home}`]);
              break;
          }
        });
      }
    });
  }
}
