import { TestBed, waitForAsync } from '@angular/core/testing';
import { SharedEstimatingContentProviderWorkbenchAssembliesModelModule } from './shared-estimating-content-provider-workbench-assemblies-model.module';

describe('SharedEstimatingContentProviderWorkbenchAssembliesModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedEstimatingContentProviderWorkbenchAssembliesModelModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(SharedEstimatingContentProviderWorkbenchAssembliesModelModule).toBeDefined();
  });
});
