import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedAnnotationsModelModule } from './shared-annotations-model.module';

describe('SharedAnnotationsModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedAnnotationsModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedAnnotationsModelModule).toBeDefined();
  });
});
