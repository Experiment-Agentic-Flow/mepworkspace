import { Component } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { map, take } from 'rxjs/operators';
import { ContentListOptions, createContentListOptions } from '@hcworkspace/shared/content/list-management/model';
import { ItemLibraryGridColumnDefinition } from '../grid-config/item-library-grid-column-definition';

@Component({
  selector: 'mep-item-library-container',
  templateUrl: './item-library-container.component.html',
  styleUrls: ['./item-library-container.component.scss'],
})
export class ItemLibraryContainerComponent {
  contentListOptions$: Observable<ContentListOptions>;

  private scope = 'ItemLibrary';

  constructor(
    private stateService: StateService,
    private itemLibraryGridColumnDefinition: ItemLibraryGridColumnDefinition
  ) {
    this.contentListOptions$ = this.stateService.region$.pipe(
      take(1),
      map((region) => {
        const options = createContentListOptions({
          scope: this.scope,
          categories: [this.scope, region],
          isAddItemToListEnabled: false,
          columnOptions: this.itemLibraryGridColumnDefinition.getColumns(),
        });
        return options;
      })
    );
  }
}
