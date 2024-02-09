import { TestBed } from '@angular/core/testing';
import { QuantityTakeoffDataAccessModule } from './quantity-takeoff-data-access.module';

describe('QuantityTakeoffDataAccessModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuantityTakeoffDataAccessModule],
    }).compileComponents();
  });

  it('should create', () => {
    expect(QuantityTakeoffDataAccessModule).toBeDefined();
    expect(
      QuantityTakeoffDataAccessModule.forRoot({ quantityTakeoffURI: 'http://quantityTakeoff/service' })
    ).toBeDefined();
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
