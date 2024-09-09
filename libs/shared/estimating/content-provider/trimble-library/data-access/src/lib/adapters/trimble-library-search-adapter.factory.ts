import { inject, Injectable } from '@angular/core';
import { DiscoverySearchAdapter } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/item-library/api';
import { TrimbleContentExplorerHelperService } from '@hcworkspace/shared/estimating/item-library/util';
import { TrimbleLibrarySearchAdapter } from './trimble-library-search-adapter';

@Injectable({ providedIn: 'root' })
export class TrimbleLibrarySearchAdapterFactory {
  private readonly trimbleContentExplorerHelperService = inject(TrimbleContentExplorerHelperService);
  private readonly trimbleContentExplorerApi = inject(TrimbleContentExplorerApi);

  constructor() {}

  createTrimbleLibrarySearchAdapter(baseAdapter: DiscoverySearchAdapter) {
    return new TrimbleLibrarySearchAdapter(
      this.trimbleContentExplorerApi,
      baseAdapter,
      this.trimbleContentExplorerHelperService
    );
  }
}
