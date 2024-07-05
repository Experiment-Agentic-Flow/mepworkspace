import { Component, signal } from '@angular/core';
import { StateService } from '../application-services/state.service';
import { take } from 'rxjs/operators';
import { ContentListOptions, createContentListOptions } from '@hcworkspace/shared/content/list-management/model';
import { ItemLibraryGridColumnDefinition } from '../grid-config/item-library-grid-column-definition';
import { FEATURE_SCOPE_IDENTIFIER } from '../../feature-scope';
import { ItemLibraryToolbarOptions } from '../models/item-library-toolbar-options';
import { ImportItemsFacade } from '@hcworkspace/shared/estimating/item-library/data-access';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { combineLatest } from 'rxjs';
import { flags } from '@hcworkspace/shared/estimating/item-library/flags';

@Component({
  selector: 'mep-item-library-container',
  templateUrl: './item-library-container.component.html',
  styleUrls: ['./item-library-container.component.scss'],
  providers: [ItemLibraryGridColumnDefinition],
})
export class ItemLibraryContainerComponent {
  contentListOptions: ContentListOptions;
  isImportItemsPopupVisible = false;
  activeToolbarItem: ItemLibraryToolbarOptions;

  constructor(
    private stateService: StateService,
    private itemLibraryGridColumnDefinition: ItemLibraryGridColumnDefinition,
    private importItemsFacade: ImportItemsFacade,
    private licenseApi: LicenseApi
  ) {
    
    combineLatest([
      this.licenseApi.getFeatureFlagStatus(flags.TruEst_DEV_MultipleLaborColumns).pipe(take(1)),
      this.stateService.featureMigrateLegacyItems$.pipe(take(1))
    ]).subscribe(([featureMultiLaborColumns, featureMigrateLegacyItems]) => {
      this.contentListOptions = createContentListOptions({
        scope: FEATURE_SCOPE_IDENTIFIER,
        categories: [FEATURE_SCOPE_IDENTIFIER], //HON-26101 - Remove consumer requirement to specify the scope as a category
        isImportEnabled: featureMigrateLegacyItems,
        listItemOptions: {
          isCreateItemEnabled: signal(true),
          isAddItemEnabled: signal(false),
          columnOptions: featureMultiLaborColumns ?
           this.itemLibraryGridColumnDefinition.getMultiLaborColumns() : this.itemLibraryGridColumnDefinition.getColumns(),
        },
      });
    });

    this.stateService.featureTopazUserPricing$.pipe(take(1)).subscribe((featureTopazUserPricing) => {
      this.activeToolbarItem = featureTopazUserPricing
        ? ItemLibraryToolbarOptions.TrimbleLibrary
        : ItemLibraryToolbarOptions.CustomLibrary;
    });
  }

  canDeactivate() {
    return this.contentListOptions.listItemOptions.canComponentDeactivate?.() ?? true;
  }

  openPopup() {
    this.isImportItemsPopupVisible = true;
  }

  closePopup() {
    this.isImportItemsPopupVisible = false;
    this.importItemsFacade.fileImportCancelled();
  }

  onActiveToolbarItemChange(toolbarItem: ItemLibraryToolbarOptions) {
    this.activeToolbarItem = toolbarItem;
  }

  get toolbarOptions() {
    return ItemLibraryToolbarOptions;
  }
}
