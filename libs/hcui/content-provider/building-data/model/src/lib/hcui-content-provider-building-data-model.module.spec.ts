import { TestBed, waitForAsync } from '@angular/core/testing';
import { HcuiContentProviderBuildingDataModelModule } from './hcui-content-provider-building-data-model.module';

describe('HcuiContentProviderBuildingDataModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiContentProviderBuildingDataModelModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(HcuiContentProviderBuildingDataModelModule).toBeDefined();
  });
});
