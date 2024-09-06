import { TestBed } from '@angular/core/testing';
import { DiscoverySearchAdapter } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/item-library/api';
import { TrimbleContentExplorerHelperService } from '@hcworkspace/shared/estimating/item-library/util';
import { MockService } from 'ng-mocks';
import { TrimbleLibrarySearchAdapter } from './trimble-library-search-adapter';
import { TrimbleLibrarySearchAdapterFactory } from './trimble-library-search-adapter.factory';

describe('TrimbleLibrarySearchAdapterFactory', () => {
  let factory: TrimbleLibrarySearchAdapterFactory;
  let trimbleContentExplorerApi: TrimbleContentExplorerApi;
  let trimbleContentExplorerHelperService: TrimbleContentExplorerHelperService;

  beforeEach(() => {
    trimbleContentExplorerApi = MockService(TrimbleContentExplorerApi);
    trimbleContentExplorerHelperService = MockService(TrimbleContentExplorerHelperService);

    TestBed.configureTestingModule({
      providers: [
        TrimbleLibrarySearchAdapterFactory,
        { provide: TrimbleContentExplorerApi, useValue: trimbleContentExplorerApi },
        { provide: TrimbleContentExplorerHelperService, useValue: trimbleContentExplorerHelperService },
      ],
    });

    factory = TestBed.inject(TrimbleLibrarySearchAdapterFactory);
  });

  it('should create a TrimbleLibrarySearchAdapter', () => {
    const baseAdapter: DiscoverySearchAdapter = {} as DiscoverySearchAdapter;

    const adapter = factory.createTrimbleLibrarySearchAdapter(baseAdapter);
    expect(adapter).toBeInstanceOf(TrimbleLibrarySearchAdapter);
  });
});
