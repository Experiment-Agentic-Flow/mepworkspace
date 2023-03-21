import { TestBed, waitForAsync } from '@angular/core/testing';
import { FmsconnectFeatureModule } from './fmsconnect-feature.module';

describe('FmsconnectFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [FmsconnectFeatureModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(FmsconnectFeatureModule).toBeDefined();
  });
});
