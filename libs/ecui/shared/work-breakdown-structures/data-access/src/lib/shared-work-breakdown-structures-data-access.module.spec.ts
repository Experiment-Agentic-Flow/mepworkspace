import { async, TestBed } from '@angular/core/testing';
import { SharedWorkBreakdownStructuresDataAccessModule } from './shared-work-breakdown-structures-data-access.module';

describe('SharedWorkBreakdownStructuresDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedWorkBreakdownStructuresDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedWorkBreakdownStructuresDataAccessModule).toBeDefined();
    SharedWorkBreakdownStructuresDataAccessModule.forRoot({wbsURI: 'wbsURI'});
  });
});
