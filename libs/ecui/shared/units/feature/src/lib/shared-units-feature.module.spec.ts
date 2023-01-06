import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedUnitsFeatureModule } from './shared-units-feature.module';

describe('SharedUnitsFeatureModule', () => {
  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [SharedUnitsFeatureModule]
    }).compileComponents();
  });

  it('should create', () => {
    expect(new SharedUnitsFeatureModule()).toBeDefined();
  });
});
