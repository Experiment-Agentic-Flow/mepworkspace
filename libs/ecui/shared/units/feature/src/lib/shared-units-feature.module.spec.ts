import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedUnitsFeatureModule } from './shared-units-feature.module';

describe('SharedUnitsFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedUnitsFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(new SharedUnitsFeatureModule()).toBeDefined();
  });
});
