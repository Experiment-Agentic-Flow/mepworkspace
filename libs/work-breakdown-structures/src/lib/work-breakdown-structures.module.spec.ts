import { async, TestBed } from '@angular/core/testing';
import { WorkBreakdownStructuresModule } from './work-breakdown-structures.module';

describe('WorkBreakdownStructuresModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [WorkBreakdownStructuresModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(WorkBreakdownStructuresModule).toBeDefined();
  });
});
