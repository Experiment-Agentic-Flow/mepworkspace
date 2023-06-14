import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { AssemblyLibrarySearchService } from '../services/assembly-library-search.service';
import { AssemblyLibrarySearchAdapterFactory } from './assembly-library-search-adapter.factory';
import { AssemblyLibrarySearchAdapter } from './assembly-library-search.adapter';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';

describe('AssemblyLibrarySearchAdapterFactory', () => {
  beforeEach(() => {
    const assemblyLibrarySearchServiceStub = MockService(AssemblyLibrarySearchService);
    const toastServiceStub = MockService(MepToastService);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, TranslocoTestingModule],
      providers: [
        AssemblyLibrarySearchAdapterFactory,
        { provide: AssemblyLibrarySearchService, useFactory: () => assemblyLibrarySearchServiceStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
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
      new AssemblyLibrarySearchAdapter(searchService, toastService, translocoService, rootFolderPath, false)
    );
  });

  it('should provide a search adapter with category search enabled', () => {
    const subject = TestBed.inject(AssemblyLibrarySearchAdapterFactory);
    const searchService = TestBed.inject(AssemblyLibrarySearchService);
    const toastService = TestBed.inject(MepToastService);
    const translocoService = TestBed.inject(TranslocoService);

    const rootFolderPath = 'Electrical';
    const adapter = subject.createAdapter(rootFolderPath, true);

    expect(adapter).toEqual(
      new AssemblyLibrarySearchAdapter(searchService, toastService, translocoService, rootFolderPath, true)
    );
  });
});
