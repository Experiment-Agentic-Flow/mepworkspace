import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { AssemblyLibrarySearchService } from '../services/assembly-library-search.service';
import { AssemblyLibrarySearchServiceNew } from '../services/assembly-library-search-new.service';
import { AssemblyLibrarySearchAdapterFactory } from './assembly-library-search-adapter.factory';
import { AssemblyLibrarySearchAdapter } from './assembly-library-search.adapter';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { AssembliesApi } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/api';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { of } from 'rxjs';


describe('AssemblyLibrarySearchAdapterFactory', () => {
  let licenseFacade: LicenseFacade;
  let featureFlags = { CT_TrimbleCreatorReplacement: false } as FeatureToggleData;

  beforeEach(() => {
    const assemblyLibrarySearchServiceStub = MockService(AssemblyLibrarySearchService);
    const assemblyLibrarySearchServiceNewStub = MockService(AssemblyLibrarySearchServiceNew);
    const toastServiceStub = MockService(MepToastService);
    licenseFacade = MockService(LicenseFacade, {
      featureFlagData$: of(featureFlags),
    });
    const assembliesApiStub = MockService(AssembliesApi, {
      featureDevTrimbleCreatorReplacement$: of(false),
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
        { provide: AssemblyLibrarySearchServiceNew, useFactory: () => assemblyLibrarySearchServiceNewStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        { provide: LicenseFacade, useValue: licenseFacade }
        { provide: AssembliesApi, useFactory: () => assembliesApiStub },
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
    const searchServiceNew = TestBed.inject(AssemblyLibrarySearchServiceNew);
    const toastService = TestBed.inject(MepToastService);
    const translocoService = TestBed.inject(TranslocoService);
    const assembliesApi = TestBed.inject(AssembliesApi);

    const rootFolderPath = 'Electrical';
    const adapter = subject.createAdapter(rootFolderPath);

    expect(adapter).toEqual(
      new AssemblyLibrarySearchAdapter(searchService, searchServiceNew, toastService, translocoService, rootFolderPath, assembliesApi)
    );
  });
});
