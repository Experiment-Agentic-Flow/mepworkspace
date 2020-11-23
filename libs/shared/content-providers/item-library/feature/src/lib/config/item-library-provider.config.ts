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
    this.searchProvider = searchProvider;

    this.translocoService.events$
      .pipe(
        filter(event => event.type === 'translationLoadSuccess'),
        take(1)
      )
      .subscribe(() => {
        this.providerName = this.translocoService.translate('itemLibraryProvider.providerName');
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
        dataField: 'catalogueNumber',
        caption: this.translocoService.translate('itemLibraryProvider.catalogueNumber')
      },
      {
        dataField: 'itemDescription',
        caption: this.translocoService.translate('itemLibraryProvider.itemDescription')
      },
      {
        dataField: 'material',
        caption: this.translocoService.translate('itemLibraryProvider.material'),
        allowFiltering: true
      },
      {
        dataField: 'itemType',
        caption: this.translocoService.translate('itemLibraryProvider.itemType'),
        allowFiltering: true
      },
      {
        dataField: 'size',
        caption: this.translocoService.translate('itemLibraryProvider.size')
      },
      {
        dataField: 'manufacturer',
        caption: this.translocoService.translate('itemLibraryProvider.manufacturer'),
        allowFiltering: true
      },
      {
        dataField: 'price',
        caption: this.translocoService.translate('itemLibraryProvider.price'),
        cellTextAlign: 'right'
      },
      {
        dataField: 'labor',
        caption: this.translocoService.translate('itemLibraryProvider.labor'),
        cellTextAlign: 'right'
      },
      {
        dataField: 'pricePerUnit',
        caption: this.translocoService.translate('itemLibraryProvider.pricePerUnit')
      },
    ];
  }
}
