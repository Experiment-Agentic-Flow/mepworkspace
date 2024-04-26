import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { AssemblyLibrarySearchService } from '../services/assembly-library-search.service';
import { AssemblyLibrarySearchAdapterFactory } from './assembly-library-search-adapter.factory';
import { AssemblyLibrarySearchAdapter } from './assembly-library-search.adapter';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { of } from 'rxjs';

describe('AssemblyLibrarySearchAdapterFactory', () => {
  let licenseFacade: LicenseFacade;
  let featureFlags = { CT_TrimbleCreatorReplacement: false } as FeatureToggleData;

  beforeEach(() => {
    const assemblyLibrarySearchServiceStub = MockService(AssemblyLibrarySearchService);
    const toastServiceStub = MockService(MepToastService);
    licenseFacade = MockService(LicenseFacade, {
      featureFlagData$: of(featureFlags),
    });

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
      ],
      providers: [
        AssemblyLibrarySearchAdapterFactory,
        { provide: AssemblyLibrarySearchService, useFactory: () => assemblyLibrarySearchServiceStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        { provide: LicenseFacade, useValue: licenseFacade }
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblyLibrarySearchAdapterFactory);
    expect(subject).toBeDefined();
  });

  it('should provide a search adapter with root folder path', () => {
    const subject = TestBed.inject(AssemblyLibrarySearchAdapterFactory);
    const searchService = TestBed.inject(AssemblyLibrarySearchService);
    const toastService = TestBed.inject(MepToastService);
    const translocoService = TestBed.inject(TranslocoService);

    const rootFolderPath = 'Electrical';
    const adapter = subject.createAdapter(rootFolderPath);

    expect(adapter).toEqual(
      new AssemblyLibrarySearchAdapter(searchService, toastService, translocoService, rootFolderPath)
    );
  });
});
