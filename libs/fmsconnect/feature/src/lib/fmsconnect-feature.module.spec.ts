import { TestBed, waitForAsync } from '@angular/core/testing';
import { FmsConnectFeatureModule } from './fmsconnect-feature.module';

describe('FmsconnectFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [FmsConnectFeatureModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(FmsConnectFeatureModule).toBeDefined();
  });
});
