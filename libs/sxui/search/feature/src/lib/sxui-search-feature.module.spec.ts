import { TestBed, waitForAsync } from '@angular/core/testing';
import { SxuiSearchFeatureModule } from './sxui-search-feature.module';

describe('SxuiSearchModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SxuiSearchFeatureModule],
      }).compileComponents();
    })
  );

  it('should have a module definition', () => {
    expect(SxuiSearchFeatureModule).toBeDefined();
  });
});
