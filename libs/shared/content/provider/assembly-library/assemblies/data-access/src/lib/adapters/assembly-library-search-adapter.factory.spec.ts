import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { AssemblyLibrarySearchService } from '../services/assembly-library-search.service';
import { AssemblyLibrarySearchAdapterFactory } from './assembly-library-search-adapter.factory';
import { AssemblyLibrarySearchAdapter } from './assembly-library-search.adapter';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { DesignationsSearchAdapter } from './designations-search.adapter';
import { SpecializedAssembliesSearchAdapter } from './specialized-assemblies-search.adapter';
import { signal } from '@angular/core';

describe('AssemblyLibrarySearchAdapterFactory', () => {
  beforeEach(() => {
    const assemblyLibrarySearchServiceStub = MockService(AssemblyLibrarySearchService);
    const toastServiceStub = MockService(MepToastService);
    const estimatesApiStub = MockService(EstimatesApi, {
      selectedEstimateId: signal('123456'),
    });

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        AssemblyLibrarySearchAdapterFactory,
        { provide: AssemblyLibrarySearchService, useFactory: () => assemblyLibrarySearchServiceStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        { provide: EstimatesApi, useFactory: () => estimatesApiStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblyLibrarySearchAdapterFactory);
    expect(subject).toBeDefined();
  });

  it('should provide a search adapter with root folder path for assemblies', () => {
    const subject = TestBed.inject(AssemblyLibrarySearchAdapterFactory);
    const searchServiceNew = TestBed.inject(AssemblyLibrarySearchService);
    const toastService = TestBed.inject(MepToastService);
    const translocoService = TestBed.inject(TranslocoService);

    const adapter = subject.createAdapter();

    expect(adapter).toEqual(new AssemblyLibrarySearchAdapter(searchServiceNew, toastService, translocoService));
  });

  it('should provide a search adapter with root folder path for assemblies with orderBy', () => {
    const subject = TestBed.inject(AssemblyLibrarySearchAdapterFactory);
    const searchServiceNew = TestBed.inject(AssemblyLibrarySearchService);
    const toastService = TestBed.inject(MepToastService);
    const translocoService = TestBed.inject(TranslocoService);
    const orderKey = 'orderKey';
    const adapter = subject.createAdapter(orderKey);

    expect(adapter).toEqual(
      new AssemblyLibrarySearchAdapter(searchServiceNew, toastService, translocoService, orderKey)
    );
  });

  it('should provide a search adapter with root folder path for designations', () => {
    const subject = TestBed.inject(AssemblyLibrarySearchAdapterFactory);
    const searchServiceNew = TestBed.inject(AssemblyLibrarySearchService);
    const toastService = TestBed.inject(MepToastService);
    const translocoService = TestBed.inject(TranslocoService);
    const estimatesApi = TestBed.inject(EstimatesApi);

    const adapter = subject.createDesignationsAdapter();

    expect(adapter).toEqual(
      new DesignationsSearchAdapter(searchServiceNew, toastService, translocoService, estimatesApi)
    );
  });

  it('should provide a search adapter with root folder path for designations with orderBy', () => {
    const subject = TestBed.inject(AssemblyLibrarySearchAdapterFactory);
    const searchServiceNew = TestBed.inject(AssemblyLibrarySearchService);
    const toastService = TestBed.inject(MepToastService);
    const translocoService = TestBed.inject(TranslocoService);
    const estimatesApi = TestBed.inject(EstimatesApi);
    const orderKey = 'orderKey';

    const adapter = subject.createDesignationsAdapter(orderKey);

    expect(adapter).toEqual(
      new DesignationsSearchAdapter(searchServiceNew, toastService, translocoService, estimatesApi, orderKey)
    );
  });

  it('should provide a Trimble adapter for a region', () => {
    const subject = TestBed.inject(AssemblyLibrarySearchAdapterFactory);
    const searchServiceNew = TestBed.inject(AssemblyLibrarySearchService);
    const toastService = TestBed.inject(MepToastService);
    const translocoService = TestBed.inject(TranslocoService);

    const region = 'EMEA';
    const adapter = subject.createTrimbleAssemblyAdapter(region);

    expect(adapter).toEqual(
      new (require('./trimble-assembly-search.adapter').TrimbleAssemblySearchAdapter)(
        searchServiceNew,
        toastService,
        translocoService,
        region
      )
    );
  });

  it('should provide a Trimble adapter for a region with orderBy', () => {
    const subject = TestBed.inject(AssemblyLibrarySearchAdapterFactory);
    const searchServiceNew = TestBed.inject(AssemblyLibrarySearchService);
    const toastService = TestBed.inject(MepToastService);
    const translocoService = TestBed.inject(TranslocoService);

    const region = 'APAC';
    const orderKey = 'orderKey';
    const adapter = subject.createTrimbleAssemblyAdapter(region, orderKey);

    expect(adapter).toEqual(
      new (require('./trimble-assembly-search.adapter').TrimbleAssemblySearchAdapter)(
        searchServiceNew,
        toastService,
        translocoService,
        region,
        orderKey
      )
    );
  });

  it('should provide a search adapter for specialized assemblies', () => {
    const subject = TestBed.inject(AssemblyLibrarySearchAdapterFactory);
    const searchServiceNew = TestBed.inject(AssemblyLibrarySearchService);
    const toastService = TestBed.inject(MepToastService);
    const translocoService = TestBed.inject(TranslocoService);

    const adapter = subject.createSpecializedAssemblyAdapter();

    expect(adapter).toEqual(new SpecializedAssembliesSearchAdapter(searchServiceNew, toastService, translocoService));
  });

  it('should provide a search adapter for specialized assemblies with orderBy', () => {
    const subject = TestBed.inject(AssemblyLibrarySearchAdapterFactory);
    const searchServiceNew = TestBed.inject(AssemblyLibrarySearchService);
    const toastService = TestBed.inject(MepToastService);
    const translocoService = TestBed.inject(TranslocoService);
    const orderKey = 'orderKey';

    const adapter = subject.createSpecializedAssemblyAdapter(orderKey);

    expect(adapter).toEqual(
      new SpecializedAssembliesSearchAdapter(searchServiceNew, toastService, translocoService, orderKey)
    );
  });
});
