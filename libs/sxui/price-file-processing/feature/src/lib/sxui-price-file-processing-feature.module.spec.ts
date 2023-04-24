import { async, TestBed } from '@angular/core/testing';
import { SxuiPriceFileProcessingFeatureModule } from './sxui-price-file-processing-feature.module';

describe('SxuiPriceFileProcessingFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SxuiPriceFileProcessingFeatureModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(SxuiPriceFileProcessingFeatureModule).toBeDefined();
  });
});
