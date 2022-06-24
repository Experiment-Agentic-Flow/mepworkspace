import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedContentProviderAssemblyLibraryAssembliesDataAccessModule } from './shared-content-provider-assembly-library-assemblies-data-access.module';

describe('SharedContentProviderAssemblyLibraryAssembliesDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentProviderAssemblyLibraryAssembliesDataAccessModule.forRoot(<any>{})]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentProviderAssemblyLibraryAssembliesDataAccessModule).toBeDefined();
  });
});

