import { forkJoin, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { AltItemsSearchConfig } from './alt-items-search.config';
import { Injectable } from '@angular/core';
import { ColumnFactory } from './columns/column.factory';
import { AltItemsAdapterFactory } from '@hcworkspace/sxui/job-analysis/data-access';

@Injectable({ providedIn: 'root' })
export class AltItemsSearchConfigFactory {
  private ALT_ITEMS_PROVIDER_KEY = 'Alt_Items-Provider-key';
  private ALT_ITEMS_PROVIDER_NAME = 'Alt_Items-Provider-name';

  constructor(
    private adapterFactory: AltItemsAdapterFactory,
    private columnFactory: ColumnFactory
  ) {}

  getSearchConfig() {
    const config$ = forkJoin([this.columnFactory.getColumns(), of(this.ALT_ITEMS_PROVIDER_NAME)]).pipe(
      map(([columns, name]) => {
        return new AltItemsSearchConfig(
          this.ALT_ITEMS_PROVIDER_KEY,
          name,
          this.adapterFactory.createAdapter(),
          columns
        );
      })
    );

    return config$;
  }
}
