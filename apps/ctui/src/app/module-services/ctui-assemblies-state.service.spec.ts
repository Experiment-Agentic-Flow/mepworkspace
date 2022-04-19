import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { CtuiAssembliesStateService } from './ctui-assemblies-state.service';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { ContentProviderFactory } from '../services/factories/content-provider.factory'

describe('ContentProvidersStateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        CtuiAssembliesStateService,
        { provide: ContentProviderFactory, useValue: {} }
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(CtuiAssembliesStateService);
    expect(subject).toBeTruthy();
  });
});
