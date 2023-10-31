import { Injectable } from '@angular/core';
import { AssemblyFavoritesSearchAdapter } from '@hcworkspace/hcui/content-provider/item-library/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { HcuiContentProvidersFeatureModule } from '../../hcui-content-providers-feature.module';
import { FavoritesContentProvider } from './favorites-content-provider';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class AssemblyFavoritesContentProvider extends FavoritesContentProvider {
  constructor(
    assemblyFavoritesSearchAdapter: AssemblyFavoritesSearchAdapter,
    translocoService: TranslocoService
  ) {
    super(assemblyFavoritesSearchAdapter, translocoService);
  }
}
