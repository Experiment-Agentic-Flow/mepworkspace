import { Inject, Injectable } from '@angular/core';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';

@Injectable({
  providedIn: 'root',
})
export class EnvironmentsService {
  constructor(@Inject(ENVIRONMENT_TYPE) private environmentType: string) {}

  isNotProduction(): boolean {
    return this.environmentType !== 'prod';
  }

  // As both the staging (stg) and QA environments use the same build,
  // we need to check which host the user is on to handle redirects accordingly.
  isQA(): boolean {
    return window.location.hostname.includes('qa-vendorweb3d');
  }
}
