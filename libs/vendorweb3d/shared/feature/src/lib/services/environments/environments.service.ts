import { Inject, Injectable } from '@angular/core';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';

@Injectable({
  providedIn: 'root',
})
export class EnvironmentsService {
  constructor(@Inject(ENVIRONMENT_TYPE) private readonly environmentType: string) {}

  isNotProduction(): boolean {
    return this.environmentType !== 'prod';
  }
}
