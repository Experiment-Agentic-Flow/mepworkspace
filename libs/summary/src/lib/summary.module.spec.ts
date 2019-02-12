import { async, TestBed } from '@angular/core/testing';
import { SummaryModule } from './summary.module';

describe('SummaryModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SummaryModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SummaryModule).toBeDefined();
  });
});
