import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedEstimatingContentTopazDataAccessModule } from './shared-estimating-content-topaz-data-access.module';

describe('SharedEstimatingContentTopazDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedEstimatingContentTopazDataAccessModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedEstimatingContentTopazDataAccessModule).toBeDefined();
  });
});
