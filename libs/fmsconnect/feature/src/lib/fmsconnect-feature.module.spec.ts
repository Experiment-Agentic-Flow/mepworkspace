import { FmsConnectFeatureModule } from './fmsconnect-feature.module';
import { FmsEnvironmentsConfig } from './config/fms-environments.config';

describe('FmsconnectFeatureModule', () => {
  it('should be defined', () => {
    expect(FmsConnectFeatureModule).toBeDefined();
  });

  it('forRoot should return a ModuleWithProviders referencing FmsConnectFeatureModule', () => {
    const config = { fmsConnectEnvironment: 'stage' } as FmsEnvironmentsConfig;
    const result = FmsConnectFeatureModule.forRoot(config);
    expect(result.ngModule).toBe(FmsConnectFeatureModule);
  });

  it('forRoot should provide the given FmsEnvironmentsConfig', () => {
    const config = { fmsConnectEnvironment: 'prod' } as FmsEnvironmentsConfig;
    const result = FmsConnectFeatureModule.forRoot(config);
    expect(result.providers).toContainEqual({ provide: FmsEnvironmentsConfig, useValue: config });
  });
});
