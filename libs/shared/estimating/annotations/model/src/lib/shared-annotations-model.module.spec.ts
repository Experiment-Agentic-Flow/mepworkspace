import { TestBed } from '@angular/core/testing';
import { SharedAnnotationsModelModule } from './shared-annotations-model.module';

describe('SharedAnnotationsModelModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedAnnotationsModelModule],
    }).compileComponents();
  });

  it('should create', () => {
    expect(SharedAnnotationsModelModule).toBeDefined();
  });
});
