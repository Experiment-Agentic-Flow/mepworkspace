import { waitForAsync, TestBed } from '@angular/core/testing';
import { ViconextQtyTakeoffDataAccessModule } from './viconext-qty-takeoff-data-access.module';

describe('ViconextQtyTakeoffDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [ViconextQtyTakeoffDataAccessModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ViconextQtyTakeoffDataAccessModule).toBeDefined();
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
