import { async, TestBed } from '@angular/core/testing';
import { HcuiCoreModule } from './hcui-core.module';

describe('HcuiCoreModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiCoreModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiCoreModule).toBeDefined();
  });
});
