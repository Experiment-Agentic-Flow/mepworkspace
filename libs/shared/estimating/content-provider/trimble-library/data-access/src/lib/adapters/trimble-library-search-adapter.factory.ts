import { inject, Injectable } from '@angular/core';
import { DiscoverySearchAdapter } from '@hcworkspace/shared/estimating/content/topaz/data-access';
import { TrimbleLibrarySearchAdapter } from './trimble-library-search-adapter';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/content/item-library/api';

@Injectable({ providedIn: 'root' })
export class TrimbleLibrarySearchAdapterFactory {
  private readonly trimbleContentExplorerApi = inject(TrimbleContentExplorerApi);

  constructor() {}

  createTrimbleLibrarySearchAdapter(baseAdapter: DiscoverySearchAdapter) {
    return new TrimbleLibrarySearchAdapter(
      baseAdapter,
      this.trimbleContentExplorerApi
    );
  }
}
