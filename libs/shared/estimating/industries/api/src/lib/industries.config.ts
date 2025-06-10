import { Inject, Injectable, InjectionToken, Optional } from '@angular/core';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';

interface IndustriesConfig {
  readonly industries?: Industry[];
}

const INDUSTRIES_CONFIG = new InjectionToken<IndustriesConfig>('INDUSTRIES_CONFIG');

export function provideIndustriesConfig(configFactory: () => IndustriesConfig) {
  return { provide: INDUSTRIES_CONFIG, useFactory: configFactory };
}

@Injectable({
  providedIn: 'root',
})
export class IndustriesConfigService {
  constructor(@Optional() @Inject(INDUSTRIES_CONFIG) private config: IndustriesConfig) {}

  readonly industries = this.config?.industries;
}
