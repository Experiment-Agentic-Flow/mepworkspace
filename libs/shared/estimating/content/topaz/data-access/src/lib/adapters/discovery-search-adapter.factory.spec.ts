import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { DiscoverySearchService } from '../services/discovery-search.service';
import { DiscoverySearchAdapterFactory } from './discovery-search-adapter.factory';
import { DiscoverySearchAdapter } from './discovery-search.adapter';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

describe('DiscoverySearchAdapter', () => {
  beforeEach(() => {
    const discoverySearchServiceStub = MockService(DiscoverySearchService);
    const toastServiceStub = MockService(MepToastService);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DiscoverySearchAdapterFactory,
        { provide: DiscoverySearchService, useFactory: () => discoverySearchServiceStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(DiscoverySearchAdapterFactory);
    expect(subject).toBeDefined();
  });

  it('should provide a new search adapter instance', () => {
    const subject = TestBed.inject(DiscoverySearchAdapterFactory);

    const adapterA = subject.createAdapter([]);
    const adapterB = subject.createAdapter([]);

    expect(adapterA).not.toBe(adapterB);
  });

  it('should provide a search adapter with the specified content filters', () => {
    const subject = TestBed.inject(DiscoverySearchAdapterFactory);
    const searchService = TestBed.inject(DiscoverySearchService);
    const toastService = TestBed.inject(MepToastService);

    const filters = [{ property: 'filter-key', values: ['filter-value'] }];
    const adapter = subject.createAdapter(filters);

    expect(adapter).toEqual(
      new DiscoverySearchAdapter(searchService, toastService, filters, [], LaborUnits.TrimbleLabor)
    );
  });

  it('should provide a search adapter with the specified result filters', () => {
    const subject = TestBed.inject(DiscoverySearchAdapterFactory);
    const searchService = TestBed.inject(DiscoverySearchService);
    const toastService = TestBed.inject(MepToastService);

    const filters = [{ filterProperty: 'filter-key', filterHeading: 'filter-heading' }];
    const adapter = subject.createAdapter([], filters);

    expect(adapter).toEqual(
      new DiscoverySearchAdapter(searchService, toastService, [], filters, LaborUnits.TrimbleLabor)
    );
  });

  it('should provide a search adapter with the category search enabled by default', () => {
    const subject = TestBed.inject(DiscoverySearchAdapterFactory);
    const adapter = subject.createAdapter([]);

    expect(adapter.filterCategoriesSupported).toBeTruthy();
  });

  Object.values(LaborUnits).forEach((laborUnit) => {
    it('should create adapter with specified labor unit', () => {
      const subject = TestBed.inject(DiscoverySearchAdapterFactory);
      const searchService = TestBed.inject(DiscoverySearchService);
      const toastService = TestBed.inject(MepToastService);

      const filters = [{ filterProperty: 'filter-key', filterHeading: 'filter-heading' }];
      const adapter = subject.createAdapter([], filters, laborUnit);

      expect(adapter).toEqual(new DiscoverySearchAdapter(searchService, toastService, [], filters, laborUnit));
    });
  });
});
