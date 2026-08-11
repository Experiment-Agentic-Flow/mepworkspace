import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LiveCountMessageApi } from '@hcworkspace/livecount/message/api';
import { ROUTE_PATHS } from '@hcworkspace/livecount/utilities/routing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Component({ changeDetection: ChangeDetectionStrategy.Eager, template: '' })
export class LiveCountEmbedLoginComponent {
  constructor() {
    const { access_token } = inject(ActivatedRoute).snapshot.queryParams;
    if (!access_token) {
      inject(Router).navigate([ROUTE_PATHS.API_ERROR]);
      return;
    }

    const messageApi = inject(LiveCountMessageApi);
    messageApi.setLoginStabilized(false);
    messageApi.useWebView();

    inject(MepAuthenticateFacade).authorize(access_token);
  }
}
