import { TestBed, waitForAsync } from '@angular/core/testing';
import { HcuiItemManagerModelModule } from './hcui-item-manager-model.module';

describe('HcuiItemManagerModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiItemManagerModelModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiItemManagerModelModule).toBeDefined();
  });
});
