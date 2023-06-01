import { forkJoin, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { EditComponentSearchConfig } from './edit-component-search.config';
import { Injectable } from '@angular/core';
import { ColumnFactory } from './columns/column.factory';
import { ContentToolsFacade, EditComponentAdapterFactory } from '@hcworkspace/construction-content-portal/content-tools/data-access';

@Injectable({ providedIn: 'root' })
export class EditComponentSearchConfigFactory {
  private EDIT_COMPONENT_PROVIDER_KEY = 'Edit-component-Provider-key';
  private EDIT_COMPONENT_PROVIDER_NAME = 'Edit-component-Provider-name';

  constructor(private adapterFactory: EditComponentAdapterFactory, private columnFactory: ColumnFactory , private contentToolsFacade: ContentToolsFacade) {}

  getSearchConfig() {
    const config$ = forkJoin([this.columnFactory.getColumns(), of(this.EDIT_COMPONENT_PROVIDER_NAME)]).pipe(
      map(([columns, name]) => {
        return new EditComponentSearchConfig(
          this.EDIT_COMPONENT_PROVIDER_KEY,
          name,
          this.adapterFactory.createAdapter(),
          columns,
          this.contentToolsFacade
        );
      })
    );

    return config$;
  }
}
