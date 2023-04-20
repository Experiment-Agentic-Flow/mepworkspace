import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedHvacStandardsModelModule } from './shared-hvac-standards-model.module';

describe('SharedHvacStandardsModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedHvacStandardsModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedHvacStandardsModelModule).toBeDefined();
  });
});
