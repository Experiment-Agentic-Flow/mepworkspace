import { async, TestBed } from '@angular/core/testing';
import { TwineuiWorkBreakdownStructuresDataAccessModule } from './twineui-work-breakdown-structures-data-access.module';

describe('TwineuiWorkBreakdownStructuresDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TwineuiWorkBreakdownStructuresDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TwineuiWorkBreakdownStructuresDataAccessModule).toBeDefined();
    TwineuiWorkBreakdownStructuresDataAccessModule.forRoot({wbsURI: 'wbsURI'});
  });
});
