import { Inject, Injectable } from '@angular/core';
import { PLATFORM_ENV } from '@hcworkspace/vendorweb3d/shared/env-token';

@Injectable({
  providedIn: 'root',
})
export class EnvironmentsService {
  constructor(@Inject(PLATFORM_ENV) private platformEnv: string) {}

  isNotProduction(): boolean {
    return this.platformEnv !== 'prod';
  }
}
