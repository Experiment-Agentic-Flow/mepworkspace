import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedContentProviderTopazDiscoveryModelModule } from './shared-content-provider-topaz-discovery-model.module';

describe('SharedContentProviderTopazDiscoveryModelModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [SharedContentProviderTopazDiscoveryModelModule],
      }).compileComponents();
    })
  );

  it('should have a module definition', () => {
    expect(SharedContentProviderTopazDiscoveryModelModule).toBeDefined();
  });
});
