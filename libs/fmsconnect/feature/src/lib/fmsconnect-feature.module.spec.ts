import { TestBed, waitForAsync } from '@angular/core/testing';
import { FmsConnectFeatureModule } from './fmsconnect-feature.module';
import { FmsEnvironmentsConfig } from './config/fms-environments.config';

describe('FmsconnectFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    const fmsEnvironmentConfig: FmsEnvironmentsConfig = {
      fmsConnectEnvironment: 'stage',
    };
    TestBed.configureTestingModule({
      imports: [FmsConnectFeatureModule.forRoot(fmsEnvironmentConfig)],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(FmsConnectFeatureModule).toBeDefined();
  });
});
