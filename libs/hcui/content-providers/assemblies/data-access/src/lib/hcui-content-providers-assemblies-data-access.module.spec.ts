import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiContentProvidersAssembliesDataAccessModule } from './hcui-content-providers-assemblies-data-access.module';

describe('SharedContentProvidersItemLibraryDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiContentProvidersAssembliesDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiContentProvidersAssembliesDataAccessModule).toBeDefined();
  });
});