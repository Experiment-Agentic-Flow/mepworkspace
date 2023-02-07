import { Injectable } from '@angular/core';
import { AssemblyFavoritesSearchAdaper } from '@hcworkspace/hcui/content-provider/item-library/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from '../../application-services/state.service';
import { HcuiContentProvidersFeatureModule } from '../../hcui-content-providers-feature.module';
import { FavoritesContentProvider } from './favorites-content-provider';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class AssemblyFavoritesContentProvider extends FavoritesContentProvider {
  constructor(
    assemblyFavoritesSearchAdaper: AssemblyFavoritesSearchAdaper,
    translocoService: TranslocoService,
    stateService: StateService
  ) {
    super(assemblyFavoritesSearchAdaper, translocoService, stateService);
  }
}
