import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedContentProviderModelModule } from './shared-content-provider-model.module';

describe('SharedContentProviderModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentProviderModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentProviderModelModule).toBeDefined();
  });
});
