import { describe, expect, it } from '@jest/globals';
import { WorkPackagesDataAccessConfig } from './config/work-packages.config';
import { FabuiWorkPackagesDataAccessModule } from './fabui-work-packages-data-access.module';

describe('FabuiWorkPackagesDataAccessModule', () => {
  it('should expose forRoot configuration', () => {
    const config = { corsaApiUrl: '/api' } as WorkPackagesDataAccessConfig;
    const result = FabuiWorkPackagesDataAccessModule.forRoot(config);

    expect(result.ngModule).toBe(FabuiWorkPackagesDataAccessModule);
    expect(result.providers).toEqual([{ provide: WorkPackagesDataAccessConfig, useValue: config }]);
  });
});
