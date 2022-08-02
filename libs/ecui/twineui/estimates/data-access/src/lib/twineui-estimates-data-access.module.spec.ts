import { waitForAsync, TestBed } from '@angular/core/testing';
import { TwineuiEstimatesDataAccessModule } from './twineui-estimates-data-access.module';

describe('TwineuiEstimatesDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TwineuiEstimatesDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TwineuiEstimatesDataAccessModule).toBeDefined();
    expect(TwineuiEstimatesDataAccessModule.forRoot(undefined)).toBeDefined();
  });
});
