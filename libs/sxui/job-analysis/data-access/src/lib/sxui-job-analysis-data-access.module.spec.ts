import { async, TestBed } from '@angular/core/testing';
import { SxuiJobAnalysisDataAccessModule } from './sxui-job-analysis-data-access.module';

describe('SxuiJobAnalysisDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SxuiJobAnalysisDataAccessModule],
    }).compileComponents();
  }));

  // TODO: Add real tests here.
  //
  // NB: This particular test does not do anything useful.
  //     It does NOT check for correct instantiation of the module.
  it('should have a module definition', () => {
    expect(SxuiJobAnalysisDataAccessModule).toBeDefined();
  });
});
