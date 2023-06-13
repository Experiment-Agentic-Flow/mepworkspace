import { waitForAsync, TestBed } from '@angular/core/testing';
import { ViconextQuantityTakeoffDataAccessModule } from './viconext-quantity-takeoff-data-access.module';

describe('ViconextQuantityTakeoffDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [ViconextQuantityTakeoffDataAccessModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ViconextQuantityTakeoffDataAccessModule).toBeDefined();
    expect(ViconextQuantityTakeoffDataAccessModule.forRoot({quantityTakeoffURI:"http://quantityTakeoff/service"})).toBeDefined();
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
