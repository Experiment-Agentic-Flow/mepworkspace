import { async, TestBed } from '@angular/core/testing';
import { SxuiPriceFileProcessingModelModule } from './sxui-price-file-processing-model.module';

describe('SxuiPriceFileProcessingModelModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SxuiPriceFileProcessingModelModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(SxuiPriceFileProcessingModelModule).toBeDefined();
  });
});
