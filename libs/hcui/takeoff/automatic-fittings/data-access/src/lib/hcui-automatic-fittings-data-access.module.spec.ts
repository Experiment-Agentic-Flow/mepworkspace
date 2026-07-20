import { TestBed } from '@angular/core/testing';
import { HcuiAutomaticFittingsDataAccessModule } from './hcui-automatic-fittings-data-access.module';

describe('HcuiAutomaticFittingsDataAccessModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HcuiAutomaticFittingsDataAccessModule],
    }).compileComponents();
  });

  it('should create', () => {
    expect(HcuiAutomaticFittingsDataAccessModule).toBeDefined();
  });
});
