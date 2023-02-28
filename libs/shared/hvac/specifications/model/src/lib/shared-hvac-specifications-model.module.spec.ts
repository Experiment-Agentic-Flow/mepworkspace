import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedHvacSpecificationsModelModule } from './shared-hvac-specifications-model.module';

describe('SharedHvacSpecificationsModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedHvacSpecificationsModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedHvacSpecificationsModelModule).toBeDefined();
  });
});
