import { async, TestBed } from '@angular/core/testing';
import { HcuiMcaaDataAccessModule } from './hcui-mcaa-data-access.module';

describe('HcuiMcaaDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiMcaaDataAccessModule.forRoot(<any>{})]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiMcaaDataAccessModule).toBeDefined();
  });
});
