import { Injectable } from '@angular/core';
import { AssemblyAddItemFavoritesSearchAdaper } from '@hcworkspace/hcui/content-providers/my-content/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from '../../application-services/state.service';
import { HcuiContentProvidersFeatureModule } from '../../hcui-content-providers-feature.module';
import { FavoritesContentProvider } from './favorites-content-provider';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class AssemblyAddItemFavoritesContentProvider extends FavoritesContentProvider {
  constructor(
    assemblyAddItemFavoritesSearchAdaper: AssemblyAddItemFavoritesSearchAdaper,
    translocoService: TranslocoService,
    stateService: StateService
  ) {
    super(assemblyAddItemFavoritesSearchAdaper, translocoService, stateService);
  }
}
