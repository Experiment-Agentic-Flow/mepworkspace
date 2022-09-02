import { TestBed, waitForAsync } from '@angular/core/testing';
import { SxuiOrdersFeatureModule } from './sxui-orders-feature.module';

describe('SxuiOrdersFeatureModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SxuiOrdersFeatureModule],
      }).compileComponents();
    })
  );

  it('should have a module definition', () => {
    expect(SxuiOrdersFeatureModule).toBeDefined();
  });
});
