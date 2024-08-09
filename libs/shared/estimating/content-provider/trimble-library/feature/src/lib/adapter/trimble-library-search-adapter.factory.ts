import { Injectable } from '@angular/core';
import { DiscoverySearchAdapter } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { TrimbleLibrarySearchAdapter } from '@hcworkspace/shared/estimating/content-provider/trimble-library/feature';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/item-library/api';

@Injectable({ providedIn: 'root' })
export class TrimbleLibrarySearchAdapterFactory {
  constructor(private trimbleContentExplorerApi: TrimbleContentExplorerApi) {}

  createTrimbleLibrarySearchAdapter(baseAdapter: DiscoverySearchAdapter) {
    return new TrimbleLibrarySearchAdapter(this.trimbleContentExplorerApi, baseAdapter);
  }
}
