import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedStylesModelModule } from './shared-styles-model.module';

describe('SharedStylesModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedStylesModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedStylesModelModule).toBeDefined();
  });
});
