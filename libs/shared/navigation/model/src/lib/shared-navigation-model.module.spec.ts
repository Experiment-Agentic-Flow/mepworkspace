import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedNavigationModelModule } from './shared-navigation-model.module';

describe('SharedNavigationModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedNavigationModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedNavigationModelModule).toBeDefined();
  });
});
