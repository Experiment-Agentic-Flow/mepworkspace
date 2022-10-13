import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedEstimatesDataAccessModule } from './shared-estimates-data-access.module';

describe('SharedEstimatesDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedEstimatesDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedEstimatesDataAccessModule).toBeDefined();
    expect(SharedEstimatesDataAccessModule.forRoot(undefined)).toBeDefined();
  });
});
