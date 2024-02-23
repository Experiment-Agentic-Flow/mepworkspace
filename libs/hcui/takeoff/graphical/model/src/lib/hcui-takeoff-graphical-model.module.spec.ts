import { TestBed } from '@angular/core/testing';
import { HcuiTakeoffGraphicalModelModule } from './hcui-takeoff-graphical-model.module';

describe('HcuiTakeoffGraphicalModelModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HcuiTakeoffGraphicalModelModule],
    }).compileComponents();
  });

  it('should create', () => {
    expect(HcuiTakeoffGraphicalModelModule).toBeDefined();
  });
});
