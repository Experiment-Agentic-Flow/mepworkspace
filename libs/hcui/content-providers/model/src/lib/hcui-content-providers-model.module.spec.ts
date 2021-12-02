import { TestBed, waitForAsync } from '@angular/core/testing';
import { HcuiContentProvidersModelModule } from './hcui-content-providers-model.module';

describe('HcuiContentProvidersModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiContentProvidersModelModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiContentProvidersModelModule).toBeDefined();
  });
});
