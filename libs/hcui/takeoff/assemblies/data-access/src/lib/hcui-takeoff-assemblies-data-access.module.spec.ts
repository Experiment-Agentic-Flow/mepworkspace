import { TestBed, waitForAsync } from '@angular/core/testing';
import { HcuiTakeoffAssembliesDataAccessModule } from './hcui-takeoff-assemblies-data-access.module';

describe('HcuiTakeoffAssembliesDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiTakeoffAssembliesDataAccessModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiTakeoffAssembliesDataAccessModule).toBeDefined();
    expect(
      HcuiTakeoffAssembliesDataAccessModule.forRoot({
        estimateLineItemURI: 'http://localhost:49792/estimateLineItemURI',
        estimateLineItemURIV2: 'http://localhost:49792/estimateLineItemURIV2',
      })
    ).toBeDefined();
  });
});
