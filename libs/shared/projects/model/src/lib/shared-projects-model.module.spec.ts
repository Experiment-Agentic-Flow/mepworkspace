import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedProjectsModelModule } from './shared-projects-model.module';

describe('SharedProjectsModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedProjectsModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedProjectsModelModule).toBeDefined();
  });
});
