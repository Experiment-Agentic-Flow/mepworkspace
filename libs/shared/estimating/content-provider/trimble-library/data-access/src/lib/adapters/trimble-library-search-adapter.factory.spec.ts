import { TestBed } from '@angular/core/testing';
import { DiscoverySearchAdapter } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/item-library/api';
import { MockService } from 'ng-mocks';
import { TrimbleLibrarySearchAdapter } from './trimble-library-search-adapter';
import { TrimbleLibrarySearchAdapterFactory } from './trimble-library-search-adapter.factory';

describe('TrimbleLibrarySearchAdapterFactory', () => {
  let factory: TrimbleLibrarySearchAdapterFactory;
  let trimbleContentExplorerApi: TrimbleContentExplorerApi;

  beforeEach(() => {
    trimbleContentExplorerApi = MockService(TrimbleContentExplorerApi);

    TestBed.configureTestingModule({
      providers: [
        TrimbleLibrarySearchAdapterFactory,
        { provide: TrimbleContentExplorerApi, useValue: trimbleContentExplorerApi },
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
