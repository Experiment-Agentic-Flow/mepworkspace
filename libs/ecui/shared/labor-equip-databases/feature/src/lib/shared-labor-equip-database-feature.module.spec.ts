import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedLabEqDbFeatureModule } from './shared-labor-equip-database-feature.module';

describe('SharedLabEqDbFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedLabEqDbFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(new SharedLabEqDbFeatureModule()).toBeDefined();
  });
});
