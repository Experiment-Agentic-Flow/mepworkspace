import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiWbsOrchestrationDataAccessModule } from './hcui-wbs-orchestration-data-access.module';

describe('HcuiWbsOrchestrationDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiWbsOrchestrationDataAccessModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiWbsOrchestrationDataAccessModule).toBeDefined();
  });
});
