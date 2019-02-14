import { async, TestBed } from '@angular/core/testing';
import { SummaryModule } from './summary.module';
import { SummaryConfig } from './config/summary.config';

describe('SummaryModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      providers: [{provide: SummaryConfig, useValue: {}}],
      imports: [SummaryModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SummaryModule).toBeDefined();
  });
});
