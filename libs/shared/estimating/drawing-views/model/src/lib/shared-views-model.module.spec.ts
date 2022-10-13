import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedViewsModelModule } from './shared-views-model.module';

describe('SharedViewsModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedViewsModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedViewsModelModule).toBeDefined();
  });
});
