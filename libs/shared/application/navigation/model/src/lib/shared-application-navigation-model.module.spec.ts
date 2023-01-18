import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedApplicationNavigationModelModule } from './shared-application-navigation-model.module';

describe('SharedApplicationNavigationModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedApplicationNavigationModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedApplicationNavigationModelModule).toBeDefined();
  });
});
