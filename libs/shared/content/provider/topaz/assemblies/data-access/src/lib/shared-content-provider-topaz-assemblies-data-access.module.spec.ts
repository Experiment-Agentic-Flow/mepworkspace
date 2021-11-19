import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedContentProviderTopazAssembliesDataAccessModule } from './shared-content-provider-topaz-assemblies-data-access.module';

describe('SharedContentProviderTopazAssembliesDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentProviderTopazAssembliesDataAccessModule.forRoot(<any>{})]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentProviderTopazAssembliesDataAccessModule).toBeDefined();
  });
});

