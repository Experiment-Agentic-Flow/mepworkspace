import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AdminAssistPortalRoutes } from '@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes';
import { MepAuthenticateFacade, MepCredentialService } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { take } from 'rxjs';

@Component({
  selector: 'mep-transition',
  templateUrl: './transition.component.html',
  styleUrl: './transition.component.scss',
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
    const prevUrl = this.router.getCurrentNavigation()?.previousNavigation?.finalUrl?.toString();

    this.mepAuthenticateFacade.hasIdToken$.pipe(take(1)).subscribe((hasIdToken) => {
      if (!hasIdToken) {
        this.activatedRoute.queryParams.pipe(take(1)).subscribe((queryParams) => {
          const redirectUrl = this.mepCredentialService.redirectUrl;
          const clientIdQ = this.mepCredentialService.clientIdQ;
          const clientId = this.mepCredentialService.consumerKey;
          const productId = this.mepCredentialService.productId;
          const { code, accesstoken, token } = queryParams;
          const accessToken = accesstoken || token;

          switch(true) {
            case accessToken !== undefined: 
              this.mepAuthenticateFacade.authorize(accessToken);
              break;

          case code === undefined && prevUrl === `/${AdminAssistPortalRoutes.login}`:
              const tpaasUrl = this.mepCredentialService.tpaasUrl;
              this.window.location.href = tpaasUrl + redirectUrl + clientIdQ + clientId;
              break;

            case code === undefined:
              this.router.navigate([`/${AdminAssistPortalRoutes.login}`]);
              break;

            default:
              this.mepAuthenticateFacade.login(code, productId);
              break;
          }
        });
      }
    });
  }
}