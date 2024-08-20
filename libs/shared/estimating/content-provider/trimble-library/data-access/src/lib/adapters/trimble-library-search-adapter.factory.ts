import { Injectable } from '@angular/core';
import { DiscoverySearchAdapter } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/item-library/api';
import { TrimbleLibrarySearchAdapter } from './trimble-library-search-adapter';

@Injectable({ providedIn: 'root' })
export class TrimbleLibrarySearchAdapterFactory {
  constructor(private trimbleContentExplorerApi: TrimbleContentExplorerApi) {}

  createTrimbleLibrarySearchAdapter(baseAdapter: DiscoverySearchAdapter) {
    return new TrimbleLibrarySearchAdapter(this.trimbleContentExplorerApi, baseAdapter);
  }
}
