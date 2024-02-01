import { Component } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { ContentListOptions } from '@hcworkspace/shared/content/list-management/model';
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
    this.contentListOptions$ = this.stateService.applicationSettings$.pipe(
      takeUntilDestroyed(),
      map((applicationSettings) => {
        const options: ContentListOptions = {
          scope: this.scope,
          categories: [this.scope, applicationSettings.region],
          addListItemOptions: {
            searchConfigs: [],
          },
          isAddListItemButtonHidden: true,
          columnOptions: this.itemLibraryGridColumnDefinition.getColumns(),
        };
        return options;
      })
    );
  }
}
