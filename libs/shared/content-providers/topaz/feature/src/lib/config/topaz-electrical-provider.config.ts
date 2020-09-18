import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Injectable } from '@angular/core';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import { TranslocoService } from '@ngneat/transloco';
import { TopazSearchProvider } from '../adapters/topaz-search-provider.adapter';
import { filter, take, tap } from 'rxjs/operators';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { Region, Discriminator } from '@hcworkspace/data-models/estimate-models';

@Injectable({ providedIn: 'root' })
export class TopazElectricalProviderConfig extends ContentProviderConfig {
  region: Region;

  constructor(
    searchProvider: TopazSearchProvider,
    private translocoService: TranslocoService,
    private appSettingsFacade: ApplicationSettingsFacade) {
    super();
    this.providerName = 'Topaz Electrical';
    this.searchProvider = searchProvider;

    appSettingsFacade.companySettings$.pipe().subscribe((companySettings) => {
      this.region = companySettings.region;
    });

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

  private getGridColumns() {

    if (this.region === Discriminator.CA) {
      return <any>[
        {
          dataField: 'canCatalogueNumber',
          caption: this.translocoService.translate('topazProvider.catalogueNumber')
        },
        {
          dataField: 'longDescription',
          caption: this.translocoService.translate('topazProvider.description')
        },
        {
          dataField: 'size',
          caption: this.translocoService.translate('topazProvider.size')
        },
        {
          dataField: 'itemType',
          caption: this.translocoService.translate('topazProvider.itemType')
        },
        {
          dataField: 'manufacturerName',
          caption: this.translocoService.translate('topazProvider.manufacturer')
        },
        {
          dataField: 'priceLabor',
          caption: this.translocoService.translate('topazProvider.priceLaborUnit'),
          cellTextAlign: 'right'
        },
        {
          dataField: 'canPrice',
          caption: this.translocoService.translate('topazProvider.price'),
          cellTextAlign: 'right'
        },
        {
          dataField: 'trimbleLabor',
          caption: this.translocoService.translate('topazProvider.laborHours')
        }
      ];
    }

    return <any>[
      {
        dataField: 'usCatalogueNumber',
        caption: this.translocoService.translate('topazProvider.catalogueNumber')
      },
      {
        dataField: 'longDescription',
        caption: this.translocoService.translate('topazProvider.description')
      },
      {
        dataField: 'size',
        caption: this.translocoService.translate('topazProvider.size')
      },
      {
        dataField: 'itemType',
        caption: this.translocoService.translate('topazProvider.itemType')
      },
      {
        dataField: 'manufacturerName',
        caption: this.translocoService.translate('topazProvider.manufacturer')
      },
      {
        dataField: 'priceLabor',
        caption: this.translocoService.translate('topazProvider.priceLaborUnit')
      },
      {
        dataField: 'usPrice',
        caption: this.translocoService.translate('topazProvider.price'),
        cellTextAlign: 'right'
      },
      {
        dataField: 'trimbleLabor',
        caption: this.translocoService.translate('topazProvider.laborHours')
      }
    ];
  }
}
