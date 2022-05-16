import { waitForAsync, TestBed } from '@angular/core/testing';
import { TwineuiUnitsFeatureModule } from './twineui-units-feature.module';

describe('TwineuiUnitsFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TwineuiUnitsFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(new TwineuiUnitsFeatureModule()).toBeDefined();
  });
});
