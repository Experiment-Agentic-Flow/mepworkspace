import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { AssemblyLibrarySearchServiceNew } from '../services/assembly-library-search-new.service';
import { AssemblyLibrarySearchAdapterFactory } from './assembly-library-search-adapter.factory';
import { AssemblyLibrarySearchAdapter } from './assembly-library-search.adapter';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';

describe('AssemblyLibrarySearchAdapterFactory', () => {
  beforeEach(() => {
    const assemblyLibrarySearchServiceNewStub = MockService(AssemblyLibrarySearchServiceNew);
    const toastServiceStub = MockService(MepToastService);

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
        { provide: AssemblyLibrarySearchServiceNew, useFactory: () => assemblyLibrarySearchServiceNewStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblyLibrarySearchAdapterFactory);
    expect(subject).toBeDefined();
  });

  it('should provide a search adapter with root folder path', () => {
    const subject = TestBed.inject(AssemblyLibrarySearchAdapterFactory);
    const searchServiceNew = TestBed.inject(AssemblyLibrarySearchServiceNew);
    const toastService = TestBed.inject(MepToastService);
    const translocoService = TestBed.inject(TranslocoService);

    const adapter = subject.createAdapter();

    expect(adapter).toEqual(
      new AssemblyLibrarySearchAdapter(searchServiceNew, toastService, translocoService)
    );
  });
});
