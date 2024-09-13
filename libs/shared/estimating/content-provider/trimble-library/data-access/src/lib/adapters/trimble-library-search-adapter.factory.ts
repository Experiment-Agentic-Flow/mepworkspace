import { inject, Injectable } from '@angular/core';
import { DiscoverySearchAdapter } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { TrimbleContentExplorerHelperService } from '@hcworkspace/shared/estimating/item-library/util';
import { TrimbleLibrarySearchAdapter } from './trimble-library-search-adapter';

@Injectable({ providedIn: 'root' })
export class TrimbleLibrarySearchAdapterFactory {
  private readonly trimbleContentExplorerHelperService = inject(TrimbleContentExplorerHelperService);
  
  constructor() {}

  createTrimbleLibrarySearchAdapter(baseAdapter: DiscoverySearchAdapter) {
    return new TrimbleLibrarySearchAdapter(      
      baseAdapter,
      this.trimbleContentExplorerHelperService
    );
  }
}
