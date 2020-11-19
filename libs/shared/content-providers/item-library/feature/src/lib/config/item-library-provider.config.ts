import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { ItemLibrarySearchProvider } from '../adapters/item-library-search-provider.adapter';
import { filter, take } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ItemLibraryProviderConfig extends ContentProviderConfig {

  constructor(
    searchProvider: ItemLibrarySearchProvider,
    private translocoService: TranslocoService) {
    super();
    this.providerName = 'Item Library';
    this.providerNameTranslationKey = 'itemLibrary';
    this.searchProvider = searchProvider;

    this.translocoService.events$
      .pipe(
        filter(event => event.type === 'translationLoadSuccess'),
        take(1)
      )
      .subscribe(() => {
        this.components = {
          searchComponent: {},

          filterComponent: {},

          breadcrumbComponent: {},

          resultsComponent: {
            componentConfig: {
              columnDefinitions: this.getGridColumns()
            }
          }
        };
      });
  }

  //Todo
  //Add translations for Item Library provider.
  private getGridColumns() {
    return <any>[
      {
        dataField: 'longDescription',
        caption: this.translocoService.translate('topazProvider.description')
      },
      {
        dataField: 'size',
        caption: this.translocoService.translate('topazProvider.size'),
        allowFiltering: true
      },
      {
        dataField: 'itemType',
        caption: this.translocoService.translate('topazProvider.itemType'),
        allowFiltering: true
      },
      {
        dataField: 'manufacturerName',
        caption: this.translocoService.translate('topazProvider.manufacturer'),
        allowFiltering: true
      },
      {
        dataField: 'pricePerUnit',
        caption: this.translocoService.translate('topazProvider.priceLaborUnit'),
        cellTextAlign: 'right'
      },
      {
        dataField: 'canPrice',
        caption: this.translocoService.translate('topazProvider.price'),
        cellTextAlign: 'right',
        precision: 2
      },
      {
        dataField: 'trimbleLabor',
        caption: this.translocoService.translate('topazProvider.laborHours'),
        precision: 3
      }
    ];
  }
}
