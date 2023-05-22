import { forkJoin, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { EditComponentSearchConfig } from './edit-component-search.config';
import { Injectable } from '@angular/core';
import { ColumnFactory } from './columns/column.factory';
import { EditComponentAdapterFactory } from '@hcworkspace/construction-content-portal/content-tools/data-access';

@Injectable({ providedIn: 'root' })
export class EditComponentSearchConfigFactory {
  private ALT_ITEMS_PROVIDER_KEY = 'Alt_Items-Provider-key';
  private ALT_ITEMS_PROVIDER_NAME = 'Alt_Items-Provider-name';

  constructor(private adapterFactory: EditComponentAdapterFactory, private columnFactory: ColumnFactory) {}

  getSearchConfig() {
    const config$ = forkJoin([this.columnFactory.getColumns(), of(this.ALT_ITEMS_PROVIDER_NAME)]).pipe(
      map(([columns, name]) => {
        return new EditComponentSearchConfig(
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
