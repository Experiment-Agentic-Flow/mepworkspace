import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { WebStorageDataAccessConfig } from './config/web-storage.config';

export function provideWebStorage(config: WebStorageDataAccessConfig): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: WebStorageDataAccessConfig, useValue: config },
  ]);
}
