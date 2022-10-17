import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedScalesModelModule } from './shared-scales-model.module';

describe('SharedScalesModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedScalesModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedScalesModelModule).toBeDefined();
  });
});
