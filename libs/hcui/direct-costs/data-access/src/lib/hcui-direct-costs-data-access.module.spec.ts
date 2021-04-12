import { TestBed, waitForAsync } from '@angular/core/testing';
import { HcuiDirectCostsDataAccessModule } from './hcui-direct-costs-data-access.module';

describe('HcuiDirectCostsDataAccessModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [HcuiDirectCostsDataAccessModule.forRoot(<any>{})],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(HcuiDirectCostsDataAccessModule).toBeDefined();
  });
});
