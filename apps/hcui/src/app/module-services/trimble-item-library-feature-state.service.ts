import { Injectable } from "@angular/core";
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { StateService } from "@hcworkspace/shared/estimating/trimble-item-library/feature";
import { Observable } from "rxjs";
import { TrimbleItemLibraryContentProviderFactory } from '../services/factories/trimble-item-library-content-provider.factory';

@Injectable({ providedIn: 'root' })
export class TrimbleItemLibraryStateService extends StateService {
  contentProviders$: Observable<ContentProvider[]>;

  constructor(
    private contentProviderFactory: TrimbleItemLibraryContentProviderFactory,
  ) {
    super();
    this.contentProviders$ = this.contentProviderFactory.contentProviders$;
  }
}
