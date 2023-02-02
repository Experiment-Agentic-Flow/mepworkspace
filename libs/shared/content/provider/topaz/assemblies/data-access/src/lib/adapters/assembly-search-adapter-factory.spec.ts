import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import { AssemblySearchService } from '../services/assembly-search.service';
import { AssemblySearchAdapterFactory } from './assembly-search-adapter-factory';
import { AssemblySearchAdapter } from './assembly-search.adapter';

describe('AssemblySearchAdapterFactory', () => {
  beforeEach(() => {
    const assemblySearchServiceStub = MockService(AssemblySearchService);
    const toastServiceStub = MockService(MepToastService);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AssemblySearchAdapterFactory,
        { provide: AssemblySearchService, useFactory: () => assemblySearchServiceStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblySearchAdapterFactory);
    expect(subject).toBeDefined();
  });

  it('should provide a new search adapter instance', () => {
    const subject = TestBed.inject(AssemblySearchAdapterFactory);

    const adapterA = subject.createAdapter([]);
    const adapterB = subject.createAdapter([]);

    expect(adapterA).not.toBe(adapterB);
  });

  it('should provide a search adapter with the specified content filters', () => {
    const subject = TestBed.inject(AssemblySearchAdapterFactory);
    const searchService = TestBed.inject(AssemblySearchService);
    const toastService = TestBed.inject(MepToastService);

    const filters = [{ property: 'filter-key', values: ['filter-value'] }];
    const adapter = subject.createAdapter(filters);

    expect(adapter).toEqual(new AssemblySearchAdapter(searchService, toastService, filters));
  });

  it('should provide a search adapter with the category search enabled by default', () => {
    const subject = TestBed.inject(AssemblySearchAdapterFactory);
    const adapter = subject.createAdapter([]);

    expect(adapter.filterCategoriesSupported).toBeTrue();
  });

  it('should provide a search adapter with the category search disabled when specified', () => {
    const subject = TestBed.inject(AssemblySearchAdapterFactory);
    const adapter = subject.createAdapter([], false);

    expect(adapter.filterCategoriesSupported).toBeFalse();
  });
});
