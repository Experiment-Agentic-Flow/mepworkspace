import { Component, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { map, take } from 'rxjs/operators';
import { ContentListOptions, createContentListOptions } from '@hcworkspace/shared/content/list-management/model';
import { ItemLibraryGridColumnDefinition } from '../grid-config/item-library-grid-column-definition';
import { FEATURE_SCOPE_IDENTIFIER } from '../../feature-scope';

@Component({
  selector: 'mep-item-library-container',
  templateUrl: './item-library-container.component.html',
  styleUrls: ['./item-library-container.component.scss'],
  providers: [ItemLibraryGridColumnDefinition]
})
export class ItemLibraryContainerComponent {
  contentListOptions$: Observable<ContentListOptions>;

  constructor(
    private stateService: StateService,
    private itemLibraryGridColumnDefinition: ItemLibraryGridColumnDefinition
  ) {
    this.contentListOptions$ = this.stateService.region$.pipe(
      take(1),
      map((region) => {
        const options = createContentListOptions({
          scope: FEATURE_SCOPE_IDENTIFIER,
          categories: [FEATURE_SCOPE_IDENTIFIER], //HON-26101 - Remove consumer requirement to specify the scope as a category
          listItemOptions: {
            isCreateItemEnabled: signal(true),
            isAddItemEnabled: signal(false),
            columnOptions: this.itemLibraryGridColumnDefinition.getColumns(),
          }
        });
        return options;
      })
    );
  }
}
