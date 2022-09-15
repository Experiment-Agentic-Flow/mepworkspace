import { waitForAsync, TestBed } from '@angular/core/testing';
import { TwineuiLabEqDbFeatureModule } from './twineui-labor-equip-database-feature.module';

describe('TwineuiLabEqDbFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TwineuiLabEqDbFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(new TwineuiLabEqDbFeatureModule()).toBeDefined();
  });
});
