import { async, TestBed } from '@angular/core/testing';
import { SharedKeyQuantityTypesFeatureModule } from './shared-keyquantitytypes-feature.module';

describe('SharedKeyQuantityTypesFeatureModule', () => {
  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [SharedKeyQuantityTypesFeatureModule]
    }).compileComponents();
  });

  it('should create', () => {
    expect(SharedKeyQuantityTypesFeatureModule).toBeDefined();
  });
});
