import { Component, signal } from '@angular/core';
import { StateService } from '../application-services/state.service';
import { take } from 'rxjs/operators';
import { ContentListOptions, createContentListOptions } from '@hcworkspace/shared/content/list-management/model';
import { ItemLibraryGridColumnDefinition } from '../grid-config/item-library-grid-column-definition';
import { FEATURE_SCOPE_IDENTIFIER } from '../../feature-scope';
import { of } from 'rxjs';

@Component({
  selector: 'mep-item-library-container',
  templateUrl: './item-library-container.component.html',
  styleUrls: ['./item-library-container.component.scss'],
  providers: [ItemLibraryGridColumnDefinition],
})
export class ItemLibraryContainerComponent {
  contentListOptions: ContentListOptions;

  constructor(
    private stateService: StateService,
    private itemLibraryGridColumnDefinition: ItemLibraryGridColumnDefinition,
  ) {
    this.stateService.region$.pipe(take(1)).subscribe((region) => {
      this.contentListOptions = createContentListOptions({
        scope: FEATURE_SCOPE_IDENTIFIER,
        categories: [FEATURE_SCOPE_IDENTIFIER], //HON-26101 - Remove consumer requirement to specify the scope as a category
        listItemOptions: {
          isCreateItemEnabled: signal(true),
          isAddItemEnabled: signal(false),
          columnOptions: this.itemLibraryGridColumnDefinition.getColumns(),
        },
      });
    });
  }

  canDeactivate() {
    return this.contentListOptions.listItemOptions.canComponentDeactivate?.() ?? true;
  }
}
