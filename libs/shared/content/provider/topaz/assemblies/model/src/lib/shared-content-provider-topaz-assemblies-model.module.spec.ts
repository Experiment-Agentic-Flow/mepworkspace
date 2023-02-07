import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedContentProviderTopazAssembliesModelModule } from './shared-content-provider-topaz-assemblies-model.module';

describe('SharedContentProviderTopazAssembliesModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentProviderTopazAssembliesModelModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(SharedContentProviderTopazAssembliesModelModule).toBeDefined();
  });
});
